const MAILERLITE_BASE = 'https://connect.mailerlite.com/api/subscribers';
const GROUP_ID = '193726813583705357';
const VERSION = 'respira_cloudflare_rc4_staging_rc2_20260902';
const CONSENT_VERSION = 'respira_marketing_schooloflove_satsang_rc1_20260901';
const CONSENT_SCOPE = 'ensenanzas_school_of_love_y_satsang';
const MAX_BODY = 16 * 1024;
const TURNSTILE_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const EVERGREEN_LANDING = 'respira_cloudflare_practica_live_rc1_20260906';
const EVERGREEN_DELIVERY = 'respira_delivery_rc1_20260830';
const EVERGREEN_CONSENT_VERSION = 'respira_marketing_practica_v2_20261204';
const EVERGREEN_SCOPE = 'practica_y_correos_school_of_love_v2';

const json = (body, status = 200) => new Response(JSON.stringify(body), {
  status,
  headers: {
    'content-type': 'application/json; charset=utf-8',
    'cache-control': 'no-store',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'no-referrer',
  },
});

function id(value) {
  const supplied = String(value || '').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64);
  if (supplied) return supplied;
  try { return crypto.randomUUID(); } catch (_) { return `req-${Date.now().toString(36)}`; }
}

function validEmail(value) {
  const email = String(value || '').trim().toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : null;
}

function text(value, max = 120) {
  const v = String(value ?? '').trim().replace(/\s+/g, ' ');
  return v.slice(0, max);
}

function firstParty(request, env) {
  const allowed = String(env.RESPIRA_ALLOWED_ORIGINS || 'https://respira.schooloflove.cl')
    .split(',').map((v) => v.trim()).filter(Boolean);
  const origin = request.headers.get('origin');
  return Boolean(origin && allowed.includes(origin));
}

async function bodyOf(request) {
  if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json')) throw new Error('content_type');
  const length = Number(request.headers.get('content-length') || 0);
  if (length > MAX_BODY) throw new Error('too_large');
  const raw = await request.text();
  if ((typeof TextEncoder !== 'undefined' ? new TextEncoder().encode(raw).byteLength : raw.length) > MAX_BODY) throw new Error('too_large');
  const parsed = JSON.parse(raw);
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('json');
  return parsed;
}

function input(body) {
  const email = validEmail(body.email);
  const name = text(body.name ?? body.first_name, 80);
  if (body.marketing !== undefined && typeof body.marketing !== 'boolean') return null;
  const marketing = body.marketing === true;
  const honeypot = body.website ?? body.company ?? body.honeypot;
  if (!email || name.length < 2 || (honeypot != null && String(honeypot).trim())) return null;
  const attribution = body.attribution && typeof body.attribution === 'object' && !Array.isArray(body.attribution) ? body.attribution : {};
  const versions = body.versions && typeof body.versions === 'object' && !Array.isArray(body.versions) ? body.versions : {};
  for (const value of Object.values(attribution)) if (value != null && (typeof value !== 'string' || String(value).length > 128)) return null;
  for (const value of Object.values(versions)) if (value != null && (typeof value !== 'string' || String(value).length > 128)) return null;
  return { email, name, marketing, attribution, versions };
}

function attributionValue(attribution, name, alias) {
  return attribution[name] ?? attribution[alias];
}

async function safeJson(response) { try { return await response.json(); } catch (_) { return null; } }
function headers(token) { return { accept: 'application/json', 'content-type': 'application/json', authorization: `Bearer ${token}` }; }
function groups(data) { return Array.isArray(data?.groups) ? data.groups.map((g) => String(g?.id || '')).filter(Boolean) : []; }
function field(data, key) { return String(data?.fields?.[key] ?? '').trim(); }

async function rateLimit(request, env, email) {
  const binding = env.RESPIRA_RATE_LIMITER;
  if (!binding) return false;
  // The binding key must not expose the submitted address to provider logs.
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`respira:${email}`));
  const key = `respira:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  if (typeof binding.limit === 'function') {
    const result = await binding.limit({ key });
    return result?.success !== false;
  }
  if (typeof binding.check === 'function') return (await binding.check(key)) !== false;
  if (typeof binding.consume === 'function') return (await binding.consume(key)) !== false;
  return false;
}

async function turnstile(request, env, token) {
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_EXPECTED_HOSTNAME || !env.TURNSTILE_EXPECTED_ACTION || !token) return false;
  const form = new URLSearchParams({ secret: String(env.TURNSTILE_SECRET), response: String(token) });
  const ip = request.headers.get('cf-connecting-ip');
  if (ip) form.set('remoteip', ip);
  const response = await fetch(TURNSTILE_URL, { method: 'POST', body: form });
  const result = await safeJson(response);
  return Boolean(
    response.ok
    && result?.success === true
    && result?.hostname === String(env.TURNSTILE_EXPECTED_HOSTNAME)
    && result?.action === String(env.TURNSTILE_EXPECTED_ACTION)
  );
}

async function claimIdempotency(env, email, requestId) {
  const binding = env.RESPIRA_IDEMPOTENCY;
  if (!binding || typeof binding.reserve !== 'function' || typeof binding.release !== 'function' || typeof binding.complete !== 'function') return { ok: false };
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(`respira:${email}:${requestId}`));
  const key = `respira:${Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('')}`;
  // This contract requires an atomic adapter (for example, a Durable Object
  // service). Plain KV get/set is eventually consistent and is rejected.
  const result = await binding.reserve(key, { expirationTtl: 86400 });
  const claimed = result === true || result?.claimed === true || result?.reserved === true;
  return { ok: true, claimed, duplicate: !claimed, key, binding };
}

async function releaseIdempotency(claim) {
  if (!claim?.claimed) return;
  try { await claim.binding.release(claim.key); } catch (_) { /* release gate is audited by E2E */ }
}

async function completeIdempotency(claim) {
  if (!claim?.claimed) return false;
  try {
    await claim.binding.complete(claim.key, { expirationTtl: 86400 });
    return true;
  } catch (_) { return false; }
}

async function subscriber(email, token) {
  const response = await fetch(`${MAILERLITE_BASE}/${encodeURIComponent(email)}`, { headers: headers(token) });
  if (response.status === 404) return { found: false };
  const data = await safeJson(response);
  if (!response.ok || !data?.data) return { found: null, status: response.status };
  return { found: true, data: data.data };
}

async function stagingOptInAllowed(email, env, request) {
  const hostname = new URL(request.url).hostname;
  const stagingHost = String(env.RESPIRA_STAGING_HOSTNAME || 'respira-staging.schooloflove.cl');
  if (hostname !== stagingHost) return true;
  const configured = String(env.RESPIRA_STAGING_OPTIN_EMAIL_SHA256 || '').split(',').map((v) => v.trim().toLowerCase()).filter(Boolean);
  if (!configured.length) return false;
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(email));
  const hash = Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
  return configured.includes(hash);
}

async function gatewayOptIn(lead, env, requestId) {
  const gateway = env.RESPIRA_MAILERLITE_GATEWAY;
  if (!gateway || typeof gateway.fetch !== 'function') return { ok: false, status: 503 };
  let claim;
  try { claim = await claimIdempotency(env, lead.email, requestId); } catch (_) { claim = { ok: false }; }
  if (!claim.ok) return { ok: false, status: 503 };
  if (claim.duplicate) return { ok: false, status: 503 };
  const response = await gateway.fetch('https://respira-lead-proxy.internal/respira-v3', {
    method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
    body: JSON.stringify({
      flow: 'respira-v3',
      email: lead.email,
      name: lead.name,
      consent: true,
      attribution: lead.attribution,
      versions: { landing: VERSION, consent: CONSENT_VERSION },
    }),
  });
  const result = await safeJson(response);
  if (!response.ok || result?.ok !== true) { await releaseIdempotency(claim); return { ok: false, status: response.status === 429 ? 503 : 502 }; }
  if (!(await completeIdempotency(claim))) return { ok: false, status: 503 };
  return { ok: true, marketing: true };
}

async function optIn(lead, env, requestId) {
  if (!env.MAILERLITE_API_TOKEN) return gatewayOptIn(lead, env, requestId);
  const before = await subscriber(lead.email, env.MAILERLITE_API_TOKEN);
  if (before.found === null) return { ok: false, status: before.status === 429 ? 503 : 502 };
  if (before.found && ['unsubscribed', 'suppressed', 'bounced', 'junk'].includes(String(before.data.status || '').toLowerCase())) {
    return { ok: true, marketing: false, suppressed: true };
  }
  const existingGroups = before.found ? groups(before.data) : [];
  if (existingGroups.includes(GROUP_ID)) return { ok: true, marketing: true, existing: true };
  let claim;
  try { claim = await claimIdempotency(env, lead.email, requestId); } catch (_) { claim = { ok: false }; }
  if (!claim.ok) return { ok: false, status: 503 };
  if (claim.duplicate) {
    // Never infer success from a lock. Read MailerLite back and only acknowledge
    // marketing if the clean group is actually present and active.
    const afterDuplicate = await subscriber(lead.email, env.MAILERLITE_API_TOKEN);
    const duplicateGroups = afterDuplicate.found ? groups(afterDuplicate.data) : [];
    if (afterDuplicate.found && duplicateGroups.includes(GROUP_ID) && String(afterDuplicate.data.status) === 'active') {
      return { ok: true, marketing: true, existing: true };
    }
    return { ok: false, status: 503 };
  }
  const now = new Date().toISOString();
  const fields = {
    name: lead.name,
    embudo_tipo: 'respira',
    fuente: text(attributionValue(lead.attribution, 'source', 'utm_source') || 'respira', 64).toLowerCase(),
    utm_source: text(attributionValue(lead.attribution, 'source', 'utm_source') || 'respira', 64).toLowerCase(),
    utm_medium: text(attributionValue(lead.attribution, 'medium', 'utm_medium') || 'owned', 64).toLowerCase(),
    utm_campaign: text(attributionValue(lead.attribution, 'campaign', 'utm_campaign') || 'respira', 64).toLowerCase(),
    utm_content: text(attributionValue(lead.attribution, 'content_id', 'utm_content') || lead.attribution.content || 'respira_form', 64).toLowerCase(),
    landing_version: VERSION,
    estado_recorrido: 'marketing_optin',
    respira_marketing_scope: CONSENT_SCOPE,
    respira_consent_version: CONSENT_VERSION,
    respira_consent_at: now,
  };
  if (!before.found || !field(before.data, 'origen')) fields.origen = 'respira-cloudflare';
  if (!before.found || !field(before.data, 'fecha_entrada_respira')) fields.fecha_entrada_respira = now.slice(0, 10);
  const payload = { email: lead.email, fields, groups: [GROUP_ID] };
  const response = await fetch(MAILERLITE_BASE, { method: 'POST', headers: headers(env.MAILERLITE_API_TOKEN), body: JSON.stringify(payload) });
  const result = await safeJson(response);
  if (!response.ok || !result?.data?.id) {
    await releaseIdempotency(claim);
    return { ok: false, status: response.status === 429 ? 503 : 502 };
  }
  const after = await subscriber(lead.email, env.MAILERLITE_API_TOKEN);
  const afterGroups = after.found ? groups(after.data) : [];
  const preserved = existingGroups.every((g) => afterGroups.includes(g));
  if (!after.found || !afterGroups.includes(GROUP_ID) || !preserved || String(after.data.status) !== 'active') {
    await releaseIdempotency(claim);
    return { ok: false, status: 502 };
  }
  const idempotencyComplete = await completeIdempotency(claim);
  return { ok: true, marketing: true, idempotency_complete: idempotencyComplete };
}

export async function onRequestPost({ request, env = {} }) {
  let requestId = id();
  let body;
  try { body = await bodyOf(request); } catch (error) { return json({ ok: false, error: 'invalid_request', request_id: requestId }, error.message === 'too_large' ? 413 : 400); }
  const lead = input(body);
  if (!lead) return json({ ok: false, error: 'invalid_request', request_id: requestId }, 400);
  requestId = id(body.request_id);
  // Preview is deliberately side-effect free, and never requires or uses secrets.
  if (String(env.RESPIRA_RELEASE).toLowerCase() !== 'true') return json({ ok: true, simulated: true, delivery: true, request_id: requestId });
  if (!firstParty(request, env)) return json({ ok: false, error: 'forbidden', request_id: requestId }, 403);
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_EXPECTED_HOSTNAME || !env.TURNSTILE_EXPECTED_ACTION || !env.RESPIRA_RATE_LIMITER) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  if (lead.marketing && (!env.RESPIRA_IDEMPOTENCY || (!env.MAILERLITE_API_TOKEN && !env.RESPIRA_MAILERLITE_GATEWAY))) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  let allowed;
  try { allowed = await rateLimit(request, env, lead.email); } catch (_) { allowed = false; }
  if (!allowed) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  try {
  if (!(await turnstile(request, env, body.turnstile_token || body.turnstileToken))) return json({ ok: false, error: 'forbidden', request_id: requestId }, 403);
  } catch (_) { return json({ ok: false, error: 'forbidden', request_id: requestId }, 403); }
  if (!lead.marketing) return json({ ok: true, delivery: true, request_id: requestId });
  try {
    if (!(await stagingOptInAllowed(lead.email, env, request))) return json({ ok: true, delivery: true, marketing: false, request_id: requestId });
  } catch (_) { return json({ ok: true, delivery: true, marketing: false, marketing_error: 'unavailable', request_id: requestId }); }
  try {
    const result = await optIn(lead, env, requestId);
    if (result.ok) return json({ ok: true, delivery: true, marketing: result.marketing === true, request_id: requestId });
    // The requested practice remains deliverable even when marketing capture
    // fails closed. The response never claims a subscription without readback.
    return json({ ok: true, delivery: true, marketing: false, marketing_error: 'unavailable', request_id: requestId });
  } catch (_) {
    return json({ ok: true, delivery: true, marketing: false, marketing_error: 'unavailable', request_id: requestId });
  }
}

export async function onRequest(context) {
  if (context.request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405);
  return onRequestPost(context);
}

// Evergreen is intentionally a separate release switch and gateway contract.
// It shares only the validation/delivery gates above; legacy consent behavior
// and fields remain untouched.
export async function onRequestEvergreen({ request, env = {} }) {
  let requestId = id();
  let body;
  try { body = await bodyOf(request); } catch (error) { return json({ ok: false, error: 'invalid_request', request_id: requestId }, error.message === 'too_large' ? 413 : 400); }
  const lead = input(body);
  if (!lead) return json({ ok: false, error: 'invalid_request', request_id: requestId }, 400);
  requestId = id(body.request_id);
  if (String(env.RESPIRA_EVERGREEN_RELEASE).toLowerCase() !== 'true') return json({ ok: true, simulated: true, delivery: true, request_id: requestId });
  if (lead.marketing && (!env.RESPIRA_EVERGREEN_GROUP_ID || String(env.RESPIRA_EVERGREEN_GROUP_ID) === GROUP_ID)) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  if (!firstParty(request, env)) return json({ ok: false, error: 'forbidden', request_id: requestId }, 403);
  if (!env.TURNSTILE_SECRET || !env.TURNSTILE_EXPECTED_HOSTNAME || !env.TURNSTILE_EXPECTED_ACTION || !env.RESPIRA_RATE_LIMITER) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  if (lead.marketing && (!env.RESPIRA_IDEMPOTENCY || !env.RESPIRA_MAILERLITE_GATEWAY)) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  let allowed;
  try { allowed = await rateLimit(request, env, lead.email); } catch (_) { allowed = false; }
  if (!allowed) return json({ ok: false, error: 'unavailable', request_id: requestId }, 503);
  try { if (!(await turnstile(request, env, body.turnstile_token || body.turnstileToken))) return json({ ok: false, error: 'forbidden', request_id: requestId }, 403); }
  catch (_) { return json({ ok: false, error: 'forbidden', request_id: requestId }, 403); }
  if (!lead.marketing) return json({ ok: true, delivery: true, delivery_version: EVERGREEN_DELIVERY, request_id: requestId });
  let claim;
  try { claim = await claimIdempotency(env, lead.email, requestId); } catch (_) { claim = { ok: false }; }
  if (!claim.ok || claim.duplicate) return json({ ok: true, delivery: true, delivery_version: EVERGREEN_DELIVERY, marketing: false, marketing_error: 'unavailable', request_id: requestId });
  try {
    const gateway = env.RESPIRA_MAILERLITE_GATEWAY;
    const response = await gateway.fetch('https://respira-lead-proxy.internal/respira-v4', {
      method: 'POST', headers: { 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ flow: 'respira-v4', email: lead.email, name: lead.name, consent: true, attribution: lead.attribution,
        versions: { landing: EVERGREEN_LANDING, delivery: EVERGREEN_DELIVERY, consent: EVERGREEN_CONSENT_VERSION, scope: EVERGREEN_SCOPE } }),
    });
    const result = await safeJson(response);
    if (response.ok && result?.ok === true && await completeIdempotency(claim)) return json({ ok: true, delivery: true, delivery_version: EVERGREEN_DELIVERY, marketing: true, request_id: requestId });
  } catch (_) { /* delivery remains available; capture fails closed */ }
  await releaseIdempotency(claim);
  return json({ ok: true, delivery: true, delivery_version: EVERGREEN_DELIVERY, marketing: false, marketing_error: 'unavailable', request_id: requestId });
}

export default { onRequest, onRequestPost };

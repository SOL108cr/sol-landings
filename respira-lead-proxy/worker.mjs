/**
 * Respira Lead Proxy
 *
 * Worker dedicado para Respira. Conserva contratos internos versionados por
 * Service Binding y expone una única entrada Wix autenticada por secreto.
 */

const MAILERLITE_BASE = 'https://connect.mailerlite.com/api/subscribers';
const RESPIRA_GROUP_ID = '193726813583705357';
const CONSENT_SCOPE = 'ensenanzas_school_of_love_y_satsang';
const INTERNAL_HOST = 'respira-lead-proxy.internal';
const INTERNAL_V2_PATH = '/respira-v2';
const INTERNAL_V3_PATH = '/respira-v3';
const INTERNAL_V4_PATH = '/respira-v4';
const WIX_HOST = 'respira-lead-proxy.theaugmentedleader.workers.dev';
const WIX_PATH = '/wix-respira-rc4';

const CONTRACT_V2 = Object.freeze({
  flow: 'respira-v2',
  version: 'respira-wix-rc4',
  consentVersion: 'respira-wix-rc4-2026-08-31',
  origin: 'respira-wix',
  sourceFallback: 'wix',
  mediumFallback: 'owned',
  campaignFallback: 'respira_rc4',
  contentFallback: 'respira_form',
  fixedCampaign: true,
  requireVersions: false,
});

const CONTRACT_V3 = Object.freeze({
  flow: 'respira-v3',
  version: 'respira_cloudflare_rc4_staging_rc2_20260902',
  consentVersion: 'respira_marketing_schooloflove_satsang_rc1_20260901',
  origin: 'respira-cloudflare',
  sourceFallback: 'direct',
  mediumFallback: 'none',
  campaignFallback: 'respira_rc4',
  contentFallback: 'landing_direct',
  fixedCampaign: false,
  requireVersions: true,
});
const CONTRACT_V4 = Object.freeze({
  flow: 'respira-v4', version: 'respira_cloudflare_practica_live_rc1_20260906', deliveryVersion: 'respira_delivery_rc1_20260830',
  consentVersion: 'respira_marketing_practica_v2_20261204', scope: 'practica_y_correos_school_of_love_v2',
  origin: 'respira-cloudflare-evergreen', sourceFallback: 'direct', mediumFallback: 'owned', campaignFallback: 'respira_evergreen', contentFallback: 'respira_form', fixedCampaign: false, requireVersions: true,
});

function responseJson(data, status) {
  return new Response(JSON.stringify(data), {
    status: status || 200,
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
  });
}

function requestId(value) {
  const supplied = String(value || '').replace(/[^a-zA-Z0-9-]/g, '').slice(0, 64);
  if (supplied) return supplied;
  try { return crypto.randomUUID(); } catch (e) { return 'req-' + Date.now().toString(36); }
}

function clean(value, fallback) {
  const normalized = String(value || fallback || '').trim().toLowerCase().slice(0, 64).replace(/[^a-z0-9_.-]/g, '');
  return normalized || String(fallback || 'unknown');
}

function contactName(value) {
  const normalized = String(value ?? '')
    .trim()
    .replace(/^@+/, '')
    .trim()
    .replace(/\s+/g, ' ')
    .slice(0, 80);
  return normalized || 'Contacto Respira';
}

function mailerHeaders(token) {
  return {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
    'Authorization': `Bearer ${token}`,
  };
}

function timeoutSignal() {
  return typeof AbortSignal !== 'undefined' && AbortSignal.timeout ? AbortSignal.timeout(8000) : undefined;
}

function safeEqual(left, right) {
  const a = String(left || '');
  const b = String(right || '');
  if (!a || !b || a.length !== b.length) return false;
  let mismatch = 0;
  for (let index = 0; index < a.length; index += 1) mismatch |= a.charCodeAt(index) ^ b.charCodeAt(index);
  return mismatch === 0;
}

async function safeJson(response) {
  try { return await response.json(); } catch (e) { return null; }
}

async function readBody(request, maxBytes) {
  if (!(request.headers.get('content-type') || '').toLowerCase().includes('application/json')) throw new Error('content_type');
  const declared = Number(request.headers.get('content-length') || 0);
  if (declared > maxBytes) throw new Error('too_large');
  const text = await request.text();
  if (text.length > maxBytes) throw new Error('too_large');
  return JSON.parse(text);
}

function groupIds(subscriber) {
  const groups = subscriber && subscriber.groups;
  if (!Array.isArray(groups)) return [];
  return groups.map((group) => String(group && group.id || '')).filter(Boolean);
}

function fieldValue(subscriber, key) {
  const value = subscriber && subscriber.fields && subscriber.fields[key];
  return value == null ? '' : String(value).trim();
}

async function fetchSubscriber(email, token) {
  const response = await fetch(`${MAILERLITE_BASE}/${encodeURIComponent(email)}`, {
    method: 'GET',
    headers: mailerHeaders(token),
    signal: timeoutSignal(),
  });
  if (response.status === 404) return { found: false, response, data: null };
  const body = await safeJson(response);
  if (!response.ok || !body || !body.data) return { found: null, response, data: null };
  return { found: true, response, data: body.data };
}

async function handleRespira(request, env, body, contract) {
  const id = requestId(body && body.request_id);
  if (!env.MAILERLITE_API_TOKEN) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'config' }));
    return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503);
  }

  const email = String(body.email || '').trim().toLowerCase();
  const name = contactName(body.name);
  if (!contract || body.flow !== contract.flow) return responseJson({ ok: false, error: 'contract', request_id: id }, 400);
  if (body.consent !== true && body.consent !== 'true') return responseJson({ ok: false, error: 'consent', request_id: id }, 400);
  if (name.length < 2) return responseJson({ ok: false, error: 'name', request_id: id }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return responseJson({ ok: false, error: 'email', request_id: id }, 400);

  if (contract.requireVersions) {
    const versions = body.versions && typeof body.versions === 'object' && !Array.isArray(body.versions) ? body.versions : {};
    if (versions.landing !== contract.version || versions.consent !== contract.consentVersion || (contract.flow === 'respira-v4' && (versions.delivery !== contract.deliveryVersion || versions.scope !== contract.scope))) {
      return responseJson({ ok: false, error: 'contract', request_id: id }, 400);
    }
  }

  const evergreen = contract.flow === 'respira-v4';
  const groupId = evergreen ? String(env.RESPIRA_EVERGREEN_GROUP_ID || '') : RESPIRA_GROUP_ID;
  if (evergreen && (!groupId || groupId === RESPIRA_GROUP_ID)) return responseJson({ ok: false, error: 'config', request_id: id }, 503);

  const attr = body.attribution && typeof body.attribution === 'object' ? body.attribution : {};
  const now = new Date().toISOString();
  const today = now.slice(0, 10);
  let before;
  try { before = await fetchSubscriber(email, env.MAILERLITE_API_TOKEN); }
  catch (e) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'lookup_unavailable' }));
    return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503);
  }
  if (before.found === null) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'lookup_rejected', status: before.response.status }));
    return responseJson({ ok: false, error: 'upstream', request_id: id }, before.response.status === 429 ? 503 : 502);
  }
  if (before.found && before.data.status !== 'active') {
    console.warn(JSON.stringify({ event: 'respira_proxy_blocked', request_id: id, stage: 'non_active_subscriber' }));
    return responseJson({ ok: false, error: 'consent_state', request_id: id }, 409);
  }

  const groupsBefore = before.found ? groupIds(before.data) : [];
  const existingOrigin = before.found ? fieldValue(before.data, 'origen') : '';
  const existingEntryDate = before.found ? fieldValue(before.data, 'fecha_entrada_respira') : '';
  const source = clean(attr.source, contract.sourceFallback);
  const medium = clean(attr.medium, contract.mediumFallback);
  const campaign = contract.fixedCampaign
    ? contract.campaignFallback
    : clean(attr.campaign ?? attr.utm_campaign, contract.campaignFallback);
  const content = contract.flow === 'respira-v2'
    ? clean(attr.content, contract.contentFallback)
    : clean(attr.content_id ?? attr.utm_content ?? attr.content, contract.contentFallback);
  const existingGroup = groupsBefore.includes(groupId);
  if (evergreen && existingGroup) {
    const consentMatches = fieldValue(before.data, 'respira_evergreen_consent_version') === contract.consentVersion
      && fieldValue(before.data, 'respira_evergreen_consent_scope') === contract.scope;
    return consentMatches
      ? responseJson({ ok: true, request_id: id, existing: true }, 200)
      : responseJson({ ok: false, error: 'consent_state', request_id: id }, 409);
  }
  const fields = {
    ...(evergreen ? {
      respira_evergreen_stage: 'opted_in', respira_evergreen_utm_source: source, respira_evergreen_utm_medium: medium,
      respira_evergreen_utm_campaign: campaign, respira_evergreen_utm_content: content, respira_evergreen_landing_version: contract.version,
      respira_evergreen_entered_at: now, respira_evergreen_consent_scope: contract.scope,
      respira_evergreen_consent_version: contract.consentVersion, respira_evergreen_optin_at: now,
    } : {
      name, embudo_tipo: 'respira', fuente: source, utm_source: source, utm_medium: medium, utm_campaign: campaign, utm_content: content,
      landing_version: contract.version, estado_recorrido: 'marketing_optin', respira_marketing_scope: CONSENT_SCOPE,
      respira_consent_version: contract.consentVersion, respira_consent_at: now,
    }),
  };
  if (!evergreen) {
    if (!existingOrigin) fields.origen = contract.origin;
    if (!existingEntryDate) fields.fecha_entrada_respira = today;
  }
  if (evergreen && !before.found) fields.name = name;

  let upsertResponse;
  try {
    upsertResponse = await fetch(MAILERLITE_BASE, {
      method: 'POST',
      headers: mailerHeaders(env.MAILERLITE_API_TOKEN),
      body: JSON.stringify({ email, fields, groups: [groupId] }),
      signal: timeoutSignal(),
    });
  } catch (e) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'upsert_unavailable' }));
    return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503);
  }
  const upsertBody = await safeJson(upsertResponse);
  if (!upsertResponse.ok || !upsertBody || !upsertBody.data || !upsertBody.data.id) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'upsert_rejected', status: upsertResponse.status }));
    return responseJson({ ok: false, error: 'upstream', request_id: id }, upsertResponse.status === 429 ? 503 : 502);
  }

  let after;
  try { after = await fetchSubscriber(email, env.MAILERLITE_API_TOKEN); }
  catch (e) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'verify_unavailable' }));
    return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503);
  }
  const groupsAfter = after.found === true ? new Set(groupIds(after.data)) : new Set();
  const priorGroupsPreserved = groupsBefore.every((groupId) => groupsAfter.has(groupId));
  const v3AttributionVerified = contract.flow !== 'respira-v3' || (
    fieldValue(after.data, 'utm_source') === source
    && fieldValue(after.data, 'utm_medium') === medium
    && fieldValue(after.data, 'utm_content') === content
  );
  const verified = after.found === true
    && after.data.status === 'active'
    && groupsAfter.has(groupId)
    && priorGroupsPreserved
    && (evergreen ? fieldValue(after.data, 'respira_evergreen_stage') === 'opted_in'
      && fieldValue(after.data, 'respira_evergreen_utm_source') === source && fieldValue(after.data, 'respira_evergreen_utm_medium') === medium
      && fieldValue(after.data, 'respira_evergreen_utm_campaign') === campaign && fieldValue(after.data, 'respira_evergreen_utm_content') === content
      && fieldValue(after.data, 'respira_evergreen_landing_version') === contract.version && fieldValue(after.data, 'respira_evergreen_entered_at') === now
      && fieldValue(after.data, 'respira_evergreen_consent_scope') === contract.scope && fieldValue(after.data, 'respira_evergreen_consent_version') === contract.consentVersion && fieldValue(after.data, 'respira_evergreen_optin_at') === now
      : fieldValue(after.data, 'embudo_tipo') === 'respira' && fieldValue(after.data, 'fuente') === source && fieldValue(after.data, 'utm_campaign') === campaign && v3AttributionVerified && fieldValue(after.data, 'landing_version') === contract.version && fieldValue(after.data, 'estado_recorrido') === 'marketing_optin' && fieldValue(after.data, 'respira_marketing_scope') === CONSENT_SCOPE && fieldValue(after.data, 'respira_consent_version') === contract.consentVersion && fieldValue(after.data, 'respira_consent_at') === now)
    && (evergreen || (fieldValue(after.data, 'origen') === (existingOrigin || contract.origin) && fieldValue(after.data, 'fecha_entrada_respira') === (existingEntryDate || today)));
  if (!verified) {
    console.error(JSON.stringify({ event: 'respira_proxy_fail', request_id: id, stage: 'verification_failed' }));
    return responseJson({ ok: false, error: 'verification', request_id: id }, 502);
  }

  console.log(JSON.stringify({ event: 'respira_proxy_success', request_id: id, existing: before.found, version: contract.version }));
  return responseJson({ ok: true, request_id: id }, 200);
}

// DT · Clase abierta v2 (4-dic-2026). Grupo fijo por variable; no reactiva bajas ni fuerza estado.
const INTERNAL_DT_PATH = '/dt-clase-v1';
async function handleDtClase(env, body) {
  const id = requestId(body && body.request_id);
  const groupId = String(env.DT_CLASE_GROUP_ID || '');
  if (!env.MAILERLITE_API_TOKEN || !groupId) return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503);
  if (body.flow !== 'dt-clase-v1' || (body.consent !== true && body.consent !== 'true')) return responseJson({ ok: false, error: 'contract', request_id: id }, 400);
  const email = String(body.email || '').trim().toLowerCase();
  const name = contactName(body.name);
  if (name.length < 2) return responseJson({ ok: false, error: 'name', request_id: id }, 400);
  if (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return responseJson({ ok: false, error: 'email', request_id: id }, 400);
  let before;
  try { before = await fetchSubscriber(email, env.MAILERLITE_API_TOKEN); }
  catch (e) { return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503); }
  if (before.found === null) return responseJson({ ok: false, error: 'upstream', request_id: id }, 502);
  if (before.found && before.data.status !== 'active') return responseJson({ ok: false, error: 'consent_state', request_id: id }, 409);
  if (before.found && groupIds(before.data).includes(groupId)) return responseJson({ ok: true, existing: true, request_id: id }, 200);
  const payload = { email, groups: [groupId] };
  if (!before.found) payload.fields = { name };
  let res;
  try { res = await fetch(MAILERLITE_BASE, { method: 'POST', headers: mailerHeaders(env.MAILERLITE_API_TOKEN), body: JSON.stringify(payload), signal: timeoutSignal() }); }
  catch (e) { return responseJson({ ok: false, error: 'unavailable', request_id: id }, 503); }
  const out = await safeJson(res);
  if (!res.ok || !out || !out.data || !out.data.id) return responseJson({ ok: false, error: 'upstream', request_id: id }, 502);
  console.log(JSON.stringify({ event: 'dt_clase_success', request_id: id, existing: before.found }));
  return responseJson({ ok: true, request_id: id }, 200);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const internalV2Request = url.hostname === INTERNAL_HOST && url.pathname === INTERNAL_V2_PATH;
    const internalV3Request = url.hostname === INTERNAL_HOST && url.pathname === INTERNAL_V3_PATH;
    const internalV4Request = url.hostname === INTERNAL_HOST && url.pathname === INTERNAL_V4_PATH;
    const wixRequest = url.hostname === WIX_HOST && url.pathname === WIX_PATH;
    const internalDtRequest = url.hostname === INTERNAL_HOST && url.pathname === INTERNAL_DT_PATH;
    if (!internalV2Request && !internalV3Request && !internalV4Request && !wixRequest && !internalDtRequest) return responseJson({ error: 'Not found' }, 404);
    if (request.method !== 'POST') return responseJson({ error: 'Method not allowed' }, 405);

    let body;
    try { body = await readBody(request, 16384); }
    catch (e) { return responseJson({ error: 'Invalid request' }, e.message === 'too_large' ? 413 : 400); }
    if (internalDtRequest) return handleDtClase(env, body);
    const presentedKey = request.headers.get('x-sol-ingress-key') || (body && body.ingress_key);
    if (wixRequest && !safeEqual(presentedKey, env.WIX_INGRESS_SECRET)) {
      return responseJson({ error: 'Unauthorized' }, 401);
    }

    return handleRespira(request, env, body, internalV4Request ? CONTRACT_V4 : (internalV3Request ? CONTRACT_V3 : CONTRACT_V2));
  },
};

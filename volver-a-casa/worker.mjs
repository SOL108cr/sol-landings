// volver-a-casa · Clase abierta de Divine Touch · v2 (4-dic-2026)
// La clase se pide con nombre y correo; el alta va al proxy (grupo DT · Clase abierta · v2).
import INDEX from './pages/index.html';
import PRIVACIDAD from './pages/privacidad.html';
import CLASE from './pages/clase.html';
import FORMACION from './pages/formacion.html';
import TRES from './pages/tres-respiraciones.html';

const ORIGIN = 'https://volveracasa.schooloflove.cl';
const html = (body, extra = {}) => new Response(body, { headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', ...extra } });
const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store' } });
const NOINDEX = { 'x-robots-tag': 'noindex, nofollow, noarchive' };

async function clase(request, env) {
  if (request.headers.get('origin') !== ORIGIN) return json({ ok: false, error: 'forbidden' }, 403);
  let body;
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'invalid' }, 400); }
  if (body && String(body.website || '').trim()) return json({ ok: true, mail: false });
  const email = String(body.email || '').trim().toLowerCase().slice(0, 254);
  const name = String(body.name || '').trim().replace(/\s+/g, ' ').slice(0, 80);
  if (name.length < 2 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return json({ ok: false, error: 'invalid' }, 400);
  if (!env.LEAD_PROXY) return json({ ok: true, mail: false });
  try {
    const r = await env.LEAD_PROXY.fetch('https://respira-lead-proxy.internal/dt-clase-v1', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ flow: 'dt-clase-v1', consent: true, email, name }),
    });
    const d = await r.json().catch(() => ({}));
    return json({ ok: true, mail: r.ok && d && d.ok === true });
  } catch (e) {
    return json({ ok: true, mail: false });
  }
}

async function meta13Event(request) {
  let body = {};
  try { body = await request.json(); } catch (e) { return json({ ok: false, error: 'invalid_json' }, 400); }
  const allowed = new Set(['page', 'ready', 'play', '25', '50', '75', '95']);
  const eventName = String(body.event || '').trim();
  const session = String(body.session || '').trim();
  if (!allowed.has(eventName)) return json({ ok: false, error: 'invalid_event' }, 400);
  if (!/^[a-zA-Z0-9-]{8,80}$/.test(session)) return json({ ok: false, error: 'invalid_session' }, 400);
  console.log(JSON.stringify({ type: 'meta13_event', event: eventName, session }));
  return json({ ok: true, accepted: true, event: eventName });
}

export default {
  async fetch(request, env) {
    const p = new URL(request.url).pathname.replace(/\/+$/, '') || '/';
    if (p === '/api/clase' && request.method === 'POST') return clase(request, env);
    if (p === '/api/meta13-event' && request.method === 'POST') return meta13Event(request);
    if (p === '/salud') return json({ ok: true, page: 'replay-clase', version: 'v2-20261204' });
    if (p === '/privacidad') return html(PRIVACIDAD);
    if (p === '/clase' || p === '/grabacion') return html(CLASE, NOINDEX);
    if (p === '/formacion') return html(FORMACION, NOINDEX);
    if (p === '/tres-respiraciones') return html(TRES, { ...NOINDEX, 'referrer-policy': 'no-referrer', 'content-security-policy': "default-src 'self'; script-src 'self' 'unsafe-inline' https://assets.mediadelivery.net; style-src 'self' 'unsafe-inline'; img-src 'self' data:; frame-src https://iframe.mediadelivery.net; connect-src 'self'; font-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'" });
    return html(INDEX);
  },
};

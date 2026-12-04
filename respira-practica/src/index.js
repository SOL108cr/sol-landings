import { DurableObject } from 'cloudflare:workers';
import { onRequest, onRequestEvergreen } from '../functions/api/respira.js';

const MEDIA_KEY = 'respira-rc4.mp4';
const LIVE_REVIEW_MEDIA_KEY = 'respira-live-rc2-review.mp4';

export class RespiraIdempotency extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    ctx.storage.sql.exec('CREATE TABLE IF NOT EXISTS idempotency (key TEXT PRIMARY KEY, state TEXT NOT NULL, expires_at INTEGER NOT NULL, result TEXT)');
  }

  async reserve(key, options = {}) {
    const expires = Date.now() + Math.max(60_000, Number(options.expirationTtl || 86_400) * 1000);
    this.ctx.storage.sql.exec('DELETE FROM idempotency WHERE expires_at <= ?', Date.now());
    const rows = this.ctx.storage.sql.exec(
      'INSERT OR IGNORE INTO idempotency (key, state, expires_at, result) VALUES (?, ?, ?, ?) RETURNING key',
      String(key), 'reserved', expires, null,
    ).toArray();
    return { claimed: rows.length === 1 };
  }

  async release(key) {
    const result = this.ctx.storage.sql.exec('DELETE FROM idempotency WHERE key = ?', String(key));
    return { released: Number(result.rowsWritten || 0) === 1 };
  }

  async complete(key, result = {}) {
    const expires = Date.now() + Math.max(60_000, Number(result.expirationTtl || 86_400) * 1000);
    const updated = this.ctx.storage.sql.exec('UPDATE idempotency SET state = ?, expires_at = ?, result = ? WHERE key = ? AND state = ? AND expires_at > ?', 'completed', expires, JSON.stringify(result), String(key), 'reserved', Date.now());
    return { completed: Number(updated.rowsWritten || 0) === 1 };
  }
}

function doAdapter(namespace) {
  const stub = namespace.get(namespace.idFromName('respira-idempotency'));
  return {
    reserve: (key, options) => stub.reserve(key, options),
    release: (key) => stub.release(key),
    complete: (key, result) => stub.complete(key, result),
  };
}

function mediaResponse(object, request, totalSize) {
  const etag = object.httpEtag || object.etag;
  const base = { 'accept-ranges': 'bytes', 'content-type': object.httpMetadata?.contentType || 'video/mp4', 'cache-control': 'private, max-age=0, must-revalidate' };
  if (etag) base.etag = etag;
  const range = request.headers.get('range');
  if (!range) return new Response(request.method === 'HEAD' ? null : object.body, { status: 200, headers: { ...base, 'content-length': String(totalSize) } });
  const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
  if (!match || (!match[1] && !match[2])) return new Response(null, { status: 416, headers: { ...base, 'content-range': `bytes */${totalSize}` } });
  let start; let end;
  if (!match[1]) { const suffix = Number(match[2]); if (!Number.isInteger(suffix) || suffix <= 0) return new Response(null, { status: 416, headers: { ...base, 'content-range': `bytes */${totalSize}` } }); start = Math.max(0, totalSize - suffix); end = totalSize - 1; }
  else { start = Number(match[1]); end = match[2] ? Number(match[2]) : totalSize - 1; }
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= totalSize || end < start) return new Response(null, { status: 416, headers: { ...base, 'content-range': `bytes */${totalSize}` } });
  end = Math.min(end, totalSize - 1);
  return new Response(request.method === 'HEAD' ? null : object.body, { status: 206, headers: { ...base, 'content-length': String(end - start + 1), 'content-range': `bytes ${start}-${end}/${totalSize}` } });
}

function parseRange(value, totalSize) {
  if (!value) return null;
  const match = /^bytes=(\d*)-(\d*)$/.exec(value.trim());
  if (!match || (!match[1] && !match[2])) return { invalid: true };
  let start; let end;
  if (!match[1]) {
    const suffix = Number(match[2]);
    if (!Number.isInteger(suffix) || suffix <= 0) return { invalid: true };
    start = Math.max(0, totalSize - suffix); end = totalSize - 1;
  } else {
    start = Number(match[1]); end = match[2] ? Number(match[2]) : totalSize - 1;
  }
  if (!Number.isInteger(start) || !Number.isInteger(end) || start < 0 || start >= totalSize || end < start) return { invalid: true };
  end = Math.min(end, totalSize - 1);
  return { start, end };
}

async function serveMedia(request, env, mediaKey = MEDIA_KEY) {
  if (String(env.RESPIRA_RELEASE) !== 'true') return new Response('Not found', { status: 404 });
  if (!env.RESPIRA_MEDIA || !['GET', 'HEAD'].includes(request.method)) return new Response('Not found', { status: 404 });
  const head = await env.RESPIRA_MEDIA.head(mediaKey);
  if (!head || !Number.isFinite(head.size)) return new Response('Unavailable', { status: 503 });
  const range = request.headers.get('range');
  const options = {};
  const parsedRange = parseRange(range, head.size);
  if (parsedRange?.invalid) return new Response(null, { status: 416, headers: { 'accept-ranges': 'bytes', 'content-range': `bytes */${head.size}` } });
  if (parsedRange) options.range = { offset: parsedRange.start, length: parsedRange.end - parsedRange.start + 1 };
  const object = request.method === 'HEAD' ? head : await env.RESPIRA_MEDIA.get(mediaKey, options);
  if (!object) return new Response('Unavailable', { status: 503 });
  return mediaResponse(object, request, head.size);
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname === '/runtime-config.js') {
      return new Response(`window.__RESPIRA_RUNTIME__=${JSON.stringify({ releaseTopOfFunnel: String(env.RESPIRA_RELEASE) === 'true', releaseEvergreen: String(env.RESPIRA_EVERGREEN_RELEASE).toLowerCase() === 'true' && url.hostname === env.RESPIRA_PRODUCTION_HOSTNAME, turnstileSiteKey: String(env.TURNSTILE_SITE_KEY || '') })};`, { headers: { 'content-type': 'application/javascript; charset=utf-8', 'cache-control': 'no-store' } });
    }
    if (url.pathname === '/api/respira') return onRequest({ request, env: env.RESPIRA_IDEMPOTENCY ? { ...env, RESPIRA_IDEMPOTENCY: doAdapter(env.RESPIRA_IDEMPOTENCY) } : env, ctx });
    if (url.pathname === '/api/respira-evergreen') return onRequestEvergreen({ request, env: env.RESPIRA_IDEMPOTENCY ? { ...env, RESPIRA_IDEMPOTENCY: doAdapter(env.RESPIRA_IDEMPOTENCY) } : env, ctx });
    if (url.pathname === `/media/${MEDIA_KEY}`) return serveMedia(request, env);
    if (url.pathname === `/media/${LIVE_REVIEW_MEDIA_KEY}` && url.hostname === env.RESPIRA_STAGING_HOSTNAME && String(env.RESPIRA_LIVE_REVIEW_RELEASE) === 'true') return serveMedia(request, env, LIVE_REVIEW_MEDIA_KEY);
    if (!env.ASSETS) return new Response('Unavailable', { status: 503 });
    return env.ASSETS.fetch(request);
  },
};

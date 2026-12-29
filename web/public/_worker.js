// schooloflove.cl · portada, páginas propias y direcciones de la web vieja de Wix.
// Las páginas se arman con `python3 armar.py`. Lo que apunta afuera va con 302 para poder cambiarlo.
const CANON = 'www.schooloflove.cl';
const FUERA = {
  '/sesiones': 'https://claude.ai/artifact/2gWY5raUpDuccQCa6vaQjJ',
  '/cachemira': 'https://claude.ai/artifact/N9FPkBycLX1Te5JHJBschn',
  '/portal-origen': 'https://portal.schooloflove.cl/?utm_source=schooloflove.cl&utm_medium=web&utm_campaign=portada',
  '/clase-divine-touch': 'https://volveracasa.schooloflove.cl/?utm_source=schooloflove.cl&utm_medium=web&utm_campaign=portada',
  '/decreto': 'https://vuelveati.schooloflove.cl/decreto?utm_source=schooloflove.cl&utm_medium=web&utm_campaign=portada',
  '/comprar-libros': 'https://hotmart.com/es/marketplace/productos/pack-digital-libros-shaeluvae-llaves-del-alma/U101495451N',
  '/lista-divine-touch': 'https://espera-dt.schooloflove.cl/',
};
const IGUAL = {
  '/sesion': '/sesiones', '/himalaya': '/cachemira', '/portal': '/portal-origen', '/regalo': '/#regalo', '/contacto': '/#contacto',
  '/nosotros': '/satya-y-navkiran', '/quienes-somos': '/satya-y-navkiran', '/about': '/satya-y-navkiran', '/satya': '/satya-y-navkiran', '/navkiran': '/satya-y-navkiran',
  '/libro': '/libros', '/llaves-del-alma': '/libros', '/shaeluvae': '/libros', '/home': '/', '/inicio': '/', '/formaciones': '/formaciones-school-of-love', '/clases': '/kundalini-yoga',
  '/_manage-consent/unsubscribe': '/baja', '/unsubscribe': '/baja',
};
// Direcciones de la web vieja, cada una a su página más parecida (las que no tienen equivalente responden 404 con puertas).
const VIEJAS = [
  [/^\/chakras/, 'https://chakras.schooloflove.cl/'],
  [/^\/(formaci|modulo-|matriz|kundalini-yoga-teacher|instructorado)/, '/formaciones-school-of-love'],
  [/^\/(divine-touch-|healing|sanacion|ascension-vortex)/, '/divine-touch'],
  [/^\/(kundalini-yoga-|clases-|yoga-)/, '/kundalini-yoga'],
  [/(gratis|7-pasos|activacion-codigo)/, '/#regalo'],
];
const PROPIAS = new Set(['/', '/divine-touch', '/satya-y-navkiran', '/formaciones-school-of-love', '/kundalini-yoga', '/conciencia', '/libros', '/baja']);
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com; font-src 'self'; connect-src 'self' https://assets.mailerlite.com https://cloudflareinsights.com; frame-src https://www.youtube-nocookie.com; form-action 'self' https://assets.mailerlite.com; frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

const ir = (a, u, c) => {
  const d = new URL(a, u.origin);
  if (d.origin === u.origin) u.searchParams.forEach((v, k) => { if (/^utm_/.test(k)) d.searchParams.set(k, v); });
  return new Response(null, { status: c, headers: { Location: d.href, 'Cache-Control': c === 301 ? 'public, max-age=3600' : 'no-store' } });
};

export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === 'schooloflove.cl') { u.hostname = CANON; return Response.redirect(u.href, 301); }
    const vivo = u.hostname === CANON;
    let p; try { p = decodeURIComponent(u.pathname); } catch (e) { p = u.pathname; }
    p = p.toLowerCase().replace(/\/+$/, '') || '/';
    if (FUERA[p]) return ir(FUERA[p], u, 302);
    if (IGUAL[p]) return ir(IGUAL[p], u, 301);
    if (!PROPIAS.has(p) && !/\.[a-z0-9]{2,5}$/.test(p)) for (const [r, a] of VIEJAS) if (r.test(p)) return ir(a, u, 301);
    if (!vivo && p === '/robots.txt') return new Response('User-agent: *\nDisallow: /\n', { headers: { 'Content-Type': 'text/plain' } });
    const r = await env.ASSETS.fetch(req), h = new Headers(r.headers);
    h.set('X-Content-Type-Options', 'nosniff'); h.set('Referrer-Policy', 'strict-origin-when-cross-origin'); h.set('X-Frame-Options', 'DENY');
    h.set('Permissions-Policy', 'camera=(), microphone=(), geolocation=(), payment=()'); h.set('Content-Security-Policy', CSP);
    if (/^\/i\//.test(p)) h.set('Cache-Control', 'public, max-age=604800');
    if (!vivo) h.set('X-Robots-Tag', 'noindex, nofollow');
    return new Response(r.body, { status: r.status, headers: h });
  },
};

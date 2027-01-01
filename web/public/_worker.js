// schooloflove.cl · portada, páginas propias y direcciones de la web vieja de Wix.
// Las páginas se arman con `python3 armar.py`. Lo que apunta afuera va con 302 para poder cambiarlo.
const CANON = 'www.schooloflove.cl';
const FUERA = {
  '/sesiones': 'https://claude.ai/artifact/2gWY5raUpDuccQCa6vaQjJ',
  '/cachemira': 'https://claude.ai/artifact/N9FPkBycLX1Te5JHJBschn',
  '/kashmir': 'https://claude.ai/artifact/HwFjutRCjcLoVkueU8Cc1V',
  '/portal-origen': 'https://portal.schooloflove.cl/?utm_source=schooloflove.cl&utm_medium=web&utm_campaign=portada',
  '/clase-divine-touch': 'https://volveracasa.schooloflove.cl/?utm_source=schooloflove.cl&utm_medium=web&utm_campaign=portada',
  '/decreto': 'https://vuelveati.schooloflove.cl/decreto?utm_source=schooloflove.cl&utm_medium=web&utm_campaign=portada',
  '/comprar-libros': 'https://hotmart.com/es/marketplace/productos/pack-digital-libros-shaeluvae-llaves-del-alma/U101495451N',
  '/lista-divine-touch': 'https://espera-dt.schooloflove.cl/',
};
const IGUAL = {
  '/sesion': '/sesiones', '/himalaya': '/cachemira', '/portal': '/portal-origen', '/regalo': '/#regalo', '/contacto': '/#contacto',
  '/nosotros': '/satya-y-navkiran', '/quienes-somos': '/satya-y-navkiran', '/about': '/satya-y-navkiran', '/satya': '/satya-y-navkiran', '/navkiran': '/satya-y-navkiran',
  '/libro': '/libros', '/llaves-del-alma': '/libros', '/shaeluvae': '/libros', '/home': '/', '/inicio': '/', '/formaciones': '/formaciones-school-of-love', '/clases': '/kundalini-yoga', '/cachagua': '/yoga-cachagua', '/respira-cachagua': '/yoga-cachagua', '/yoga-zapallar': '/yoga-cachagua',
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
const PROPIAS = new Set(['/', '/divine-touch', '/satya-y-navkiran', '/formaciones-school-of-love', '/kundalini-yoga', '/yoga-cachagua', '/eventos', '/conciencia', '/libros', '/baja']);
const CSP = "default-src 'self'; script-src 'self' 'unsafe-inline' https://static.cloudflareinsights.com; style-src 'self' 'unsafe-inline'; img-src 'self' data: https://i.ytimg.com; font-src 'self'; connect-src 'self' https://assets.mailerlite.com https://cloudflareinsights.com; frame-src https://www.youtube-nocookie.com; form-action 'self' https://assets.mailerlite.com; frame-ancestors 'none'; base-uri 'self'; object-src 'none'";

// Al pegar una de estas direcciones en WhatsApp, Facebook o Telegram se ve nuestro título y nuestra foto, no los de claude.ai.
// Solo cambia lo que lee el robot que arma esa vista previa: a las personas y a los buscadores se les sigue llevando con el 302.
const TARJETA = {
  '/cachemira': {
    t: 'Cachemira, el llamado del Himalaya',
    d: 'Peregrinación a Cachemira, India y Nepal. Inicios de agosto de 2027, con Satya y Jaidev. El mapa, los lugares y sus relatos.',
    i: 'https://www.schooloflove.cl/i/og-cachemira-lago.jpg',
  },
  '/kashmir': {
    l: 'en',
    t: 'Kashmir, the call of the Himalayas',
    d: 'A pilgrimage to Kashmir, India and Nepal. Early August 2027, with Satya and Jaidev. The map, the places and their stories.',
    i: 'https://www.schooloflove.cl/i/og-kashmir-lake.jpg',
  },
};
const PREVIA = /whatsapp|facebookexternalhit|facebot|twitterbot|telegrambot|slackbot|linkedinbot|discordbot|skypeuripreview|pinterest/i;
const tarjeta = (p, k, a) => new Response(`<!doctype html><html lang="${k.l || 'es'}"><head><meta charset="utf-8"><title>${k.t}</title><meta name="description" content="${k.d}"><meta name="robots" content="noindex"><meta property="og:type" content="website"><meta property="og:locale" content="${k.l === 'en' ? 'en_US' : 'es_LA'}"><meta property="og:site_name" content="School of Love"><meta property="og:title" content="${k.t}"><meta property="og:description" content="${k.d}"><meta property="og:url" content="https://${CANON}${p}"><meta property="og:image" content="${k.i}"><meta property="og:image:type" content="image/jpeg"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image"><meta http-equiv="refresh" content="0;url=${a}"></head><body><a href="${a}">${k.t}</a></body></html>`, { headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store', 'Vary': 'User-Agent' } });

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
    // Google Search Console comprueba aquí que el sitio es de ellos: no borrar
    if (p === '/google7d49ce9de429593a.html') return new Response('google-site-verification: google7d49ce9de429593a.html', { headers: { 'Content-Type': 'text/html; charset=utf-8' } });
    if (TARJETA[p] && PREVIA.test(req.headers.get('user-agent') || '')) return tarjeta(p, TARJETA[p], FUERA[p]);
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

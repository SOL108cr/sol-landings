// Dos direcciones, una sola carpeta (la cuenta ya tiene sus 100 Workers).
// numeros.schooloflove.cl abre /numeros y numeros.schooloflove.cl/cachagua abre /numeros-cachagua (ver numeros/arma.py); todo lo demás se sirve igual que antes, desde public/.
export default {
  async fetch(req, env) {
    const u = new URL(req.url);
    if (u.hostname === 'numeros.schooloflove.cl') {
      const p = u.pathname.replace(/\/+$/, '');
      if (p === '/cachagua') { u.pathname = '/numeros-cachagua'; return env.ASSETS.fetch(new Request(u, req)); }
      if (p === '') { u.pathname = '/numeros'; return env.ASSETS.fetch(new Request(u, req)); }
    }
    return env.ASSETS.fetch(req);
  },
};

/* /satsang · inscripción a la retransmisión abierta del Satsang de los lunes.
   Formulario nativo de MailerLite (cuenta 2197783), mismo patrón que /jueves. La fecha vive en /satsang/config.js. */
(function () {
  'use strict';
  var C = window.SATSANG || {};
  var BASE = 'https://assets.mailerlite.com/jsonp/2197783/forms/';
  var WA_AYUDA = 'https://wa.me/56983108065?text=' + encodeURIComponent('Quiero ir al Satsang de esta noche');
  var CLAVE = (C.clave || 'satsang') + '-registro';
  var INICIO = Date.parse(C.inicio);
  var DURA = (C.duracionSeg > 0 ? C.duracionSeg : 75 * 60) * 1000;
  var FIN_EVENTO = INICIO + DURA;

  function $(id) { return document.getElementById(id); }
  function url(id) { return BASE + id + '/subscribe'; }

  document.querySelectorAll('[data-fecha]').forEach(function (el) { if (C.fecha) el.textContent = C.fecha; });

  var memoria = { n: '', e: '' };
  function guardar(n, e) {
    memoria = { n: n, e: e };
    try { localStorage.setItem(CLAVE, JSON.stringify({ ok: 1, n: n, e: e })); } catch (x) {}
  }
  function leer() {
    try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && g.ok) return g; } catch (x) {}
    return null;
  }

  function fmtUTC(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  $('gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
    + '&text=' + encodeURIComponent('Satsang con Satya · retransmisión · School of Love')
    + '&dates=' + fmtUTC(INICIO) + '/' + fmtUTC(FIN_EVENTO)
    + '&details=' + encodeURIComponent('Entra a la sala: https://vuelveati.schooloflove.cl/satsang/sala\nAbre 10 minutos antes. Un lugar tranquilo y, si puedes, audífonos.')
    + '&location=' + encodeURIComponent('https://vuelveati.schooloflove.cl/satsang/sala');

  try {
    var txt = new Intl.DateTimeFormat('es', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit', hour12: false, timeZoneName: 'short' }).format(new Date(INICIO));
    $('tuhora').textContent = 'En tu dispositivo: ' + txt + '.';
    $('tuhora-hero').textContent = txt;
  } catch (e) {}

  var q = new URLSearchParams(location.search);
  function limpio(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30); }
  var fuente = 'satsang_' + (C.clave || '').replace('satsang-', '').replace(/-/g, '') + '_' + (limpio(q.get('utm_source')) || 'directo') + '_' + (limpio(q.get('utm_medium')) || 'directo');

  function esEmail(e) { return /^[^@\s]+@[^@\s]+\.[^@\s]{2,}$/.test(e); }
  function limpiaEmail(v) { return v.replace(/^\s*mailto:/i, '').replace(/\s+/g, ''); }
  function campo(idInput, idErr, msg) {
    var i = $(idInput), er = $(idErr);
    if (msg) { er.textContent = msg; er.hidden = false; i.setAttribute('aria-invalid', 'true'); }
    else { er.hidden = true; er.textContent = ''; i.removeAttribute('aria-invalid'); }
  }
  function falla(el, texto) {
    el.hidden = false; el.textContent = texto + ' ';
    var a = document.createElement('a'); a.href = WA_AYUDA; a.rel = 'noopener'; a.textContent = 'Escríbenos por WhatsApp';
    el.appendChild(a);
  }
  function enviar(fd, id) {
    var controller = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (controller) controller.abort(); }, 15000);
    return fetch(url(id), { method: 'POST', body: fd, referrerPolicy: 'no-referrer', signal: controller ? controller.signal : undefined })
      .then(function (res) { return res.json().catch(function () { return { success: res.ok }; }); })
      .then(function (j) { clearTimeout(timer); return !(j && j.success === false); },
        function () {
          clearTimeout(timer);
          return fetch(url(id), { method: 'POST', body: fd, mode: 'no-cors', referrerPolicy: 'no-referrer' }).then(function () { return true; }, function () { return false; });
        });
  }
  function datos(n, e, extra) {
    var fd = new FormData();
    fd.append('fields[name]', n); fd.append('fields[email]', e);
    for (var k in extra) fd.append('fields[' + k + ']', extra[k]);
    fd.append('ml-submit', '1'); fd.append('anticsrf', 'true');
    return fd;
  }

  function mostrarGracias(nombre, enfocar) {
    $('bloque-form').hidden = true;
    $('g-nombre').textContent = nombre || 'Listo';
    var g = $('gracias'); g.hidden = false;
    try { if (location.hash !== '#listo') history.replaceState(null, '', location.pathname + location.search + '#listo'); } catch (e) {}
    if (enfocar) { try { g.focus(); g.scrollIntoView({ block: 'start' }); } catch (e) {} }
  }

  if (Date.now() > FIN_EVENTO) {
    $('bloque-form').hidden = true; $('paso').hidden = false;
    $('hero-cta').hidden = true; $('nav-join').hidden = true;
    return;
  }
  var g0 = leer();
  if (g0) { memoria = { n: g0.n || '', e: g0.e || '' }; mostrarGracias(g0.n || '', false); }

  var f = $('f'), b = $('b'), status = $('status'), ETIQ = b.textContent, enviando = false;
  f.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (enviando) return;
    status.hidden = true;
    var n = $('n').value.trim().replace(/\s+/g, ' '), e = limpiaEmail($('e').value);
    var primero = null;
    campo('n', 'e-n', n.length < 2 ? 'Escribe tu nombre.' : ''); if (n.length < 2) primero = $('n');
    var mal = !esEmail(e);
    campo('e', 'e-e', mal ? 'Revisa tu correo, por ejemplo nombre@correo.com.' : ''); if (mal) primero = primero || $('e');
    if (primero) { primero.focus(); return; }
    var primer = n.split(' ')[0];
    if ($('web').value) { mostrarGracias(primer, true); return; } // trampa: simula sin enviar
    enviando = true; b.disabled = true; b.textContent = 'Guardando…'; f.setAttribute('aria-busy', 'true');
    enviar(datos(n, e, { fuente: fuente }), C.formInscritos).then(function (ok) {
      enviando = false; b.disabled = false; b.textContent = ETIQ; f.removeAttribute('aria-busy');
      if (!ok) { falla(status, 'No pudimos guardar tu inscripción. Revisa que el correo esté bien escrito y vuelve a intentar.'); return; }
      guardar(primer, e); mostrarGracias(primer, true);
    });
  });
})();

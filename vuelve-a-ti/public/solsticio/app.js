/* /solsticio · inscripción al solsticio en vivo con Satya (v2, 10-dic-2026).
   Formulario nativo de MailerLite (cuenta 2197783). Las fechas viven en /solsticio/config.js. */
(function () {
  'use strict';
  var C = window.SATSANG || {};
  var BASE = 'https://assets.mailerlite.com/jsonp/2197783/forms/';
  var WA_AYUDA = 'https://wa.me/56983108065?text=' + encodeURIComponent('Quiero mi lugar para el solsticio');
  var PAGINA = 'https://vuelveati.schooloflove.cl/solsticio';
  var CLAVE = (C.clave || 'solsticio') + '-registro';
  var INICIO = Date.parse(C.inicio);
  var INSTANTE = Date.parse(C.instante || '');
  var RETRA = Date.parse(C.retransmision || '');
  var EUROPA = false; // se decide más abajo, por la zona horaria del dispositivo
  var DURA = (C.duracionSeg > 0 ? C.duracionSeg : 75 * 60) * 1000;
  var FIN_EVENTO = INICIO + DURA;
  var POST = Date.now() > FIN_EVENTO; // terminado el vivo: lo que importa es la retransmisión (ver fases.js)
  var QUIETO = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(id) { return document.getElementById(id); }
  function url(id) { return BASE + id + '/subscribe'; }
  function dos(n) { return (n < 10 ? '0' : '') + n; }

  var memoria = { n: '', e: '' };
  function guardar(n, e) {
    memoria = { n: n, e: e };
    try { localStorage.setItem(CLAVE, JSON.stringify({ ok: 1, n: n, e: e })); } catch (x) {}
  }
  function leer() {
    try { var g = JSON.parse(localStorage.getItem(CLAVE) || 'null'); if (g && g.ok) return g; } catch (x) {}
    return null;
  }

  /* ---- Calendario, grupo y compartir ---- */
  function fmtUTC(ms) { return new Date(ms).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, ''); }
  function calendario() {
    // En Europa se agenda la retransmisión. En iPhone, iPad y Mac se entrega un archivo .ics; en el resto, Google Calendar.
    var desde = (EUROPA || POST) ? RETRA : INICIO;
    var ua = navigator.userAgent || '';
    var apple = /iPhone|iPad|iPod|Macintosh/.test(ua);
    var dentroDeApp = /Instagram|FBAN|FBAV|FB_IAB|TikTok|musical_ly|Line\//.test(ua); // navegadores internos: no abren archivos .ics
    if (apple && !dentroDeApp && !C.vistaPrevia) { $('gcal').href = '/solsticio/' + ((EUROPA || POST) ? 'solsticio-retransmision.ics' : 'solsticio.ics'); $('gcal').removeAttribute('target'); return; }
    $('gcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE'
      + '&text=' + encodeURIComponent((EUROPA || POST) ? 'Solsticio con Satya · retransmisión · School of Love' : 'Solsticio en vivo con Satya · School of Love')
      + '&dates=' + fmtUTC(desde) + '/' + fmtUTC(desde + DURA)
      + '&details=' + encodeURIComponent('Más información: ' + PAGINA + '\nEl enlace para entrar te llega por correo. Un lugar tranquilo y, si puedes, audífonos o auriculares.')
      + '&location=' + encodeURIComponent(PAGINA);
  }

  var gw = $('ir-grupo');
  if (gw) {
    if (C.grupoWhatsApp) {
      gw.href = C.grupoWhatsApp; gw.hidden = false;
      var gn = $('grupo-nombre');
      if (gn) { gn.textContent = (C.grupoNombre ? 'El grupo se llama «' + C.grupoNombre + '». ' : '') + 'Como en todo grupo de WhatsApp, los demás integrantes pueden ver tu número.'; gn.hidden = false; }
    }
    else if (C.vistaPrevia) { gw.href = '#gracias'; gw.removeAttribute('target'); gw.hidden = false; } // vista previa: se ve el botón, sin enlace real
    else { gw.hidden = true; if (gw.parentNode) gw.parentNode.hidden = true; }
  }

  var comp = $('compartir');
  if (comp) {
    comp.href = 'https://wa.me/?text=' + encodeURIComponent('El lunes 21 es el solsticio y Satya va a guiar una hora en vivo para detenernos antes de cerrar el año. Yo ya tengo mi lugar. Te sumas? ' + PAGINA + '?utm_source=whatsapp&utm_medium=invitacion');
  }

  /* ---- Tu hora ---- */
  var CIUDADES = { Mexico_City: 'Ciudad de México', Bogota: 'Bogotá', New_York: 'Nueva York', Los_Angeles: 'Los Ángeles', Sao_Paulo: 'São Paulo', Buenos_Aires: 'Buenos Aires',
    Panama: 'Panamá', Asuncion: 'Asunción', Havana: 'La Habana', London: 'Londres', Paris: 'París', Berlin: 'Berlín', Rome: 'Roma', Lisbon: 'Lisboa', Santo_Domingo: 'Santo Domingo',
    Puerto_Rico: 'Puerto Rico', Costa_Rica: 'Costa Rica', El_Salvador: 'El Salvador', La_Paz: 'La Paz', Canary: 'Canarias', Amsterdam: 'Ámsterdam', Zurich: 'Zúrich', Brussels: 'Bruselas' };
  function hora(ms, opts) { return new Intl.DateTimeFormat('es', opts).format(new Date(ms)); }
  try {
    var tz = (Intl.DateTimeFormat().resolvedOptions().timeZone || '');
    var clave = tz.split('/').pop();
    var ciudad = CIUDADES[clave] || clave.replace(/_/g, ' ');
    var hm = hora(INICIO, { hour: '2-digit', minute: '2-digit', hour12: false });
    var dia = hora(INICIO, { weekday: 'long', day: 'numeric' });
    var esChile = hora(INICIO, { hour: '2-digit', minute: '2-digit', hour12: false, timeZone: 'America/Santiago' }) === hm;
    EUROPA = /^(Europe|Atlantic\/(Canary|Madeira)|Africa\/Ceuta)/.test(tz) && !!RETRA;
    if (EUROPA) {
      // En Europa el vivo cae de madrugada: la hora que importa es la de la retransmisión.
      var hr = hora(RETRA, { hour: '2-digit', minute: '2-digit', hour12: false });
      var dr = hora(RETRA, { weekday: 'long', day: 'numeric' });
      document.querySelector('.tuhora-c').textContent = 'Tu retransmisión';
      $('tuhora-n').textContent = hr;
      $('tuhora').textContent = dr + ' de diciembre' + (ciudad ? ', hora de ' + ciudad : '') + '. En vivo es a las ' + hm + ' de la madrugada.';
      $('tuhora-hero').textContent = ' · en Europa, retransmisión el ' + dr + ' a las ' + hr;
      var ge = $('g-enlace'); if (ge) ge.textContent = 'El enlace para ver la retransmisión te llega por correo.';
    } else {
      $('tuhora-n').textContent = hm;
      $('tuhora').textContent = dia + ' de diciembre' + (ciudad ? ', hora de ' + ciudad : '');
      if (!esChile) $('tuhora-hero').textContent = ' · en tu hora, ' + hm + (dia.indexOf('21') < 0 ? ' del ' + dia : '');
    }
    var filas = document.querySelectorAll('.paises tbody tr');
    for (var i = 0; i < filas.length; i++) { if (filas[i].cells[1] && filas[i].cells[1].textContent.trim() === hm) filas[i].className = 'tu'; }
    if (INSTANTE) {
      var hi = hora(INSTANTE, { hour: '2-digit', minute: '2-digit', hour12: false });
      if (hi !== '17:50' && hi !== '21:50') $('tuinstante').textContent = ' · ' + hi + ' en tu hora';
    }
  } catch (e) {}
  calendario();

  /* ---- Cuenta hasta el encuentro (en Europa, hasta la retransmisión) ---- */
  (function () {
    var caja = $('cuenta');
    var META = (EUROPA || POST) ? RETRA : INICIO;
    if (!caja || !META) return;
    if (EUROPA || POST) $('cuenta-t').textContent = 'Tu retransmisión empieza en';
    function pinta() {
      var falta = META - Date.now();
      if (falta <= 0) { caja.hidden = true; return false; }
      var s = Math.floor(falta / 1000);
      $('cd-d').textContent = dos(Math.floor(s / 86400));
      $('cd-h').textContent = dos(Math.floor(s % 86400 / 3600));
      $('cd-m').textContent = dos(Math.floor(s % 3600 / 60));
      $('cd-s').textContent = dos(s % 60);
      caja.hidden = false;
      return true;
    }
    if (pinta()) { var t = setInterval(function () { if (!pinta()) clearInterval(t); }, QUIETO ? 60000 : 1000); }
  })();

  /* ---- Entradas al hacer scroll ---- */
  (function () {
    var els = document.querySelectorAll('.r');
    if (QUIETO || !('IntersectionObserver' in window)) { for (var i = 0; i < els.length; i++) els[i].className += ' v'; return; }
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('v'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    for (var j = 0; j < els.length; j++) io.observe(els[j]);
  })();

  /* ---- Las animaciones del cielo se pausan cuando no se ven ---- */
  (function () {
    if (!('IntersectionObserver' in window)) return;
    var cielos = document.querySelectorAll('.cielo, .cierre-cielo, .mundo');
    var io = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (en) { en.target.classList.toggle('quieto', !en.isIntersecting); });
    }, { rootMargin: '80px' });
    for (var i = 0; i < cielos.length; i++) io.observe(cielos[i]);
  })();

  /* ---- Barra fija del teléfono: aparece al pasar el hero y se esconde cerca del formulario ---- */
  (function () {
    var barra = $('fija'), hero = $('inicio'), insc = $('inscripcion'), fin = document.querySelector('.cierre');
    if (!barra || !hero || !insc || !('IntersectionObserver' in window)) return;
    var pasoHero = false, enForm = false, enFin = false;
    function aplica() { barra.classList.toggle('fuera', !(pasoHero && !enForm && !enFin)); }
    new IntersectionObserver(function (e) { pasoHero = !e[0].isIntersecting; aplica(); }, { threshold: 0.05 }).observe(hero);
    new IntersectionObserver(function (e) { enForm = e[0].isIntersecting; aplica(); }, { threshold: 0.12 }).observe(insc);
    if (fin) new IntersectionObserver(function (e) { enFin = e[0].isIntersecting; aplica(); }, { threshold: 0.3 }).observe(fin);
  })();

  /* ---- Formulario ---- */
  var q = new URLSearchParams(location.search);
  function limpio(v) { return String(v || '').toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 30); }
  var fuente = 'solsticio_' + (limpio(q.get('utm_source')) || 'directo') + '_' + (limpio(q.get('utm_medium')) || 'directo');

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
    if (C.vistaPrevia) return Promise.resolve(true); // vista previa: no guarda nada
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
    var cab = document.querySelector('.insc .cab'); if (cab) cab.hidden = true; // ya inscrita: sobra el «Inscríbete en dos datos»
    $('g-nombre').textContent = nombre || 'Listo';
    var g = $('gracias'); g.hidden = false;
    var barra = $('fija'); if (barra) barra.hidden = true;
    try { if (location.hash !== '#listo') history.replaceState(null, '', location.pathname + location.search + '#listo'); } catch (e) {}
    if (enfocar) { try { g.focus(); g.scrollIntoView({ block: 'start' }); } catch (e) {} }
  }

  var g0 = C.vistaPrevia ? null : leer();
  if (g0) { memoria = { n: g0.n || '', e: g0.e || '' }; mostrarGracias(g0.n || '', false); }

  var f = $('f'), b = $('b'), status = $('status'), ETIQ = b.innerHTML, enviando = false;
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
    if (!C.formInscritos) { falla(status, 'Estamos terminando de abrir las inscripciones. Vuelve en un rato o escríbenos y te avisamos.'); return; }
    ETIQ = b.innerHTML; enviando = true; b.disabled = true; b.textContent = 'Guardando…'; f.setAttribute('aria-busy', 'true');
    enviar(datos(n, e, { fuente: fuente }), C.formInscritos).then(function (ok) {
      enviando = false; b.disabled = false; b.innerHTML = ETIQ; f.removeAttribute('aria-busy');
      if (!ok) { falla(status, 'No pudimos guardar tu inscripción. Revisa que el correo esté bien escrito y vuelve a intentar.'); return; }
      if (!C.vistaPrevia) guardar(primer, e);
      mostrarGracias(primer, true);
    });
  });
})();

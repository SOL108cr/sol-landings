/* /solsticio · después del encuentro en vivo (pedido de Satya, lun 21-dic 09:35: el reel sigue trayendo gente).
   Fase «retra»: desde que termina el vivo hasta que termina la retransmisión del martes 22 → se invita a la retransmisión.
   Fase «grab»: después de la retransmisión → se ofrece la grabación, con el mismo formulario.
   Antes del fin del vivo no cambia nada. Las fechas salen de config.js. */
(function () {
  'use strict';
  var C = window.SATSANG || {};
  var INICIO = Date.parse(C.inicio), RETRA = Date.parse(C.retransmision || '');
  var DURA = (C.duracionSeg > 0 ? C.duracionSeg : 75 * 60) * 1000;
  var ahora = C.ahoraPrueba ? Date.parse(C.ahoraPrueba) : Date.now();
  if (!INICIO || ahora < INICIO + DURA) return;
  var FASE = (RETRA && ahora < RETRA + DURA) ? 'retra' : 'grab';
  document.documentElement.className += ' fase-' + FASE;

  function $(s) { return document.querySelector(s); }
  function todos(s) { return document.querySelectorAll(s); }
  function txt(s, t) { var e = $(s); if (e) e.textContent = t; }
  function html(s, h) { var e = $(s); if (e) e.innerHTML = h; }
  function ocultar(s) { var e = todos(s); for (var i = 0; i < e.length; i++) e[i].hidden = true; }

  var R = FASE === 'retra';
  var CTA = R ? 'Quiero ver la retransmisión' : 'Quiero la grabación';

  // Botones (se conserva el sol del botón)
  var btns = todos('a.btn[href="#inscripcion"], #b');
  for (var i = 0; i < btns.length; i++) {
    var b = btns[i], sol = b.querySelector('.btn-sol'), fl = b.querySelector('.flecha');
    b.textContent = '';
    if (sol) b.appendChild(sol);
    b.appendChild(document.createTextNode(CTA));
    if (fl) b.appendChild(fl);
  }
  txt('.arriba-cta', CTA);

  // Hora de la retransmisión en el dispositivo
  var tuRetra = '';
  try {
    var tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    var hr = new Intl.DateTimeFormat('es', { hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date(RETRA));
    if (!/Santiago|Buenos_Aires|Montevideo|Madrid|Paris|Berlin|Rome/.test(tz)) tuRetra = ' · en tu hora, ' + hr;
  } catch (e) {}

  // Hero
  if (R) {
    html('.cuando', '<span>Mar 22 · 15:00 de Chile</span>');
    txt('.bajada', 'El lunes 21 fue el solsticio y nos detuvimos una hora, en vivo con Satya Singh, maestro de Kundalini Yoga. Si no alcanzaste, lo retransmitimos completo el martes 22 a las 15:00 de Chile y 19:00 de España.');
    html('.micro', 'En español · <b>sin valor de entrada</b>' + tuRetra);
  } else {
    html('.cuando', '<span>Solsticio · lunes 21 de diciembre</span>');
    txt('.bajada', 'El lunes 21, cuando el sol se detuvo, nos detuvimos una hora en vivo con Satya Singh, maestro de Kundalini Yoga: una enseñanza breve, un mantra cantado juntos y silencio. La grabación está abierta: déjanos tu nombre y tu correo y te la enviamos.');
    html('.micro', 'En español · <b>sin valor de entrada</b>');
  }

  // Los tres momentos: el tercero dice lo que hay ahora
  var pasos = todos('.pasos li');
  if (pasos.length === 3) {
    var p3 = pasos[2];
    p3.querySelector('.paso-c').textContent = R ? 'Martes 22 · 15:00 de Chile' : 'Ahora';
    p3.querySelector('h3').textContent = R ? 'La retransmisión' : 'La grabación';
    p3.querySelector('p:last-child').textContent = R
      ? 'Completa, a las 19:00 de España. La grabación queda aquí hasta el domingo 10 de enero, inclusive.'
      : 'El encuentro completo, para verlo a tu ritmo hasta el domingo 10 de enero, inclusive.';
  }

  // Quién guía
  var guia = todos('.guia-txt p');
  for (var g = 0; g < guia.length; g++) {
    if (/lo abrimos/.test(guia[g].textContent)) guia[g].textContent = 'El del lunes 21 lo abrimos a todos, y por eso puedes verlo aunque todavía no seas parte.';
  }

  // Inscripción y agradecimiento
  txt('#insc-t', 'Déjanos dos datos.');
  txt('.insc .lead', R ? 'Te llega por correo el enlace de la retransmisión y, después, el de la grabación.' : 'Te llega por correo el enlace de la grabación.');
  txt('.legal', ''); html('.legal', 'Usamos tu correo para mandarte ' + (R ? 'el enlace de la retransmisión y de la grabación' : 'el enlace de la grabación') + '. Después podemos escribirte sobre lo que viene en School of Love, y te sales con un clic cuando quieras. <a href="/privacidad">Privacidad</a>');
  ocultar('.miembro');
  var gr = $('#gracias');
  if (gr) {
    var ps = gr.querySelectorAll('p');
    for (var k = 0; k < ps.length; k++) {
      if (/enlace de la sala/.test(ps[k].textContent)) ps[k].textContent = 'Te acabamos de mandar un correo de «Satya · School of Love» con el enlace ' + (R ? 'de la retransmisión.' : 'de la grabación.') + ' Si no lo ves en unos minutos, revisa Promociones o spam.';
      if (/avisos del solsticio/.test(ps[k].textContent)) ps[k].textContent = 'Si quieres, entra también al grupo de WhatsApp: ahí te llegan los avisos de los próximos encuentros. Solo escribimos nosotros y puedes salir cuando quieras.';
    }
    var h2 = gr.querySelector('h2 em'); if (h2) h2.textContent = R ? 'ya tienes tu lugar.' : 'ya va en camino.';
  }
  txt('#g-enlace', R ? 'La retransmisión es el martes 22 a las 15:00 de Chile (19:00 de España), en la sala que te llega por correo.' : 'La grabación está en la sala que te llega por correo. Puedes verla a tu ritmo.');
  if (!R) ocultar('#gcal');

  // Compartir
  var comp = $('#compartir');
  if (comp) comp.href = 'https://wa.me/?text=' + encodeURIComponent((R
    ? 'Satya guió una hora en vivo por el solsticio y la retransmiten completa el martes 22 a las 15:00 de Chile (19:00 de España). Te la comparto: '
    : 'Satya guió una hora en vivo por el solsticio y la grabación está abierta. Te la comparto: ') + 'https://vuelveati.schooloflove.cl/solsticio?utm_source=whatsapp&utm_medium=invitacion');

  // La sección de horarios del lunes ya no sirve
  ocultar('#hora');

  // Preguntas
  var faq = todos('.faq details');
  for (var f = 0; f < faq.length; f++) {
    var q = faq[f].querySelector('summary').textContent, d = faq[f].querySelector('div p');
    if (/cámara/.test(q)) d.textContent = 'No. Es un video que ves en la página. Puedes cantar o solo escuchar.';
    else if (/no puedo a esa hora/.test(q)) { if (R) d.textContent = 'La grabación seguirá disponible en la misma página hasta el domingo 10 de enero, inclusive.'; else faq[f].hidden = true; }
    else if (/Portal Origen/.test(q)) faq[f].hidden = true;
  }

  // Cierre y barra del teléfono
  html('#cierre-t', R ? 'El sol se detuvo. <em>Todavía puedes detenerte con él.</em>' : 'El sol se detuvo. <em>Tú también puedes.</em>');
  txt('.cierre-micro', R ? 'Retransmisión: martes 22 · 15:00 de Chile · 19:00 de España' : 'La grabación del solsticio, con Satya');
  html('.fija p', R ? '<b>Mar 22</b> · 15:00 de Chile' : '<b>Grabación</b> · solsticio con Satya');
})();

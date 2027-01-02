// /decreto · regalo del reel «Se van nueve» (palabra ONCE en Instagram y Facebook). Mismo patrón que vela.js.
(function () {
  'use strict';
  var URL_FORM = 'https://assets.mailerlite.com/jsonp/2197783/forms/208197001389541145/subscribe', KEY = 'sol_decreto_v1';
  var GRUPO = 'https://chat.whatsapp.com/Eu9fvWE362a7zeSOUs5I3A';  // enlace de invitación de la comunidad de WhatsApp del decreto
  var JUNTOS = '';  // video del 11 (YouTube, no listado): se pone cuando Satya lo grabe, mié 6-ene
  var $ = function (i) { return document.getElementById(i); };
  var form = $('f'), boton = $('enviar'), estado = $('estado'), nombre = $('nombre'), email = $('email'), ETIQUETA = boton.textContent;

  // La página cambia sola con la fecha del teléfono (?dia=AAAA-MM-DD solo para pruebas)
  var q = new URLSearchParams(location.search), d = new Date(), t = (q.get('dia') || '').match(/^(\d{4})-(\d\d)-(\d\d)$/);
  if (t) d = new Date(+t[1], +t[2] - 1, +t[3], 12);
  var hoy = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();

  function fechas() {
    $('hoy').hidden = hoy !== 20270101;
    if (hoy >= 20270101) $('paso31').hidden = true;
    if (hoy === 20270101) { $('d1').textContent = 'Hoy, a las 11:11 de la mañana'; $('d2').textContent = 'Hoy, a las 11:11 de la noche'; }
    if (hoy > 20270101) {
      $('cal').hidden = true; $('d1').textContent = 'A las 11:11 de la mañana'; $('d2').textContent = 'Y a las 11:11 de la noche';
      $('env-t').textContent = 'Envíaselo. Pueden decirlo el mismo día, a la misma hora, aunque estén lejos.';
      $('wa').href = 'https://wa.me/?text=' + encodeURIComponent('Te comparto este decreto. Es para decirlo en voz alta a las 11:11, con la mano en el pecho 🙏 https://vuelveati.schooloflove.cl/decreto');
    }
    // Lunes 11-ene, a las 11:11 de cada ciudad (decisión de Satya, 31-dic): el video aparece a esa hora del teléfono y queda hasta que termina ese día.
    var ahora = t ? d : new Date(), h = (q.get('hora') || '').match(/^(\d\d)(\d\d)$/);
    if (t && h) ahora = new Date(+t[1], t[2] - 1, +t[3], +h[1], +h[2]);  // ?dia=2027-01-11&hora=1110 solo para pruebas
    var falta = new Date(2027, 0, 11, 11, 11).getTime() - ahora.getTime();
    if (hoy > 20270111) $('juntos').hidden = true;
    else if (hoy === 20270111) {
      $('h-jun').textContent = 'Hoy lo decimos juntos'; $('jcal').hidden = falta < 15 * 60000;
      $('jnota').textContent = falta > 0 ? 'Empieza aquí mismo. Deja esta página abierta y el botón aparece solo, a las 11:11.' : 'Ponte de pie, con la mano en el pecho. Queda aquí todo el día, también para las 11:11 de la noche.';
      if (falta <= 0) $('jvid').hidden = !JUNTOS; else setTimeout(function () { $('jvid').hidden = !JUNTOS; $('jcal').hidden = true; $('jnota').textContent = 'Ponte de pie, con la mano en el pecho. Ya puedes empezar.'; }, falta);
    }
    // Grupo de WhatsApp: aparece solo cuando hay enlace
    if (GRUPO) { $('gwa').href = GRUPO; $('grupo').hidden = false; }
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    $('ios').hidden = !ios; $('g1').hidden = $('g2').hidden = ios;
    if (!ios) { $('jcal').target = '_blank'; $('jcal').rel = 'noopener'; $('jcal').href = 'https://calendar.google.com/calendar/render?action=TEMPLATE&text=' + encodeURIComponent('11:11 · El decreto, juntos') + '&dates=20270111T111100/20270111T113300&details=' + encodeURIComponent('Once del uno. Las doce líneas, una por respiración, con Satya. Ese día empieza aquí: https://vuelveati.schooloflove.cl/decreto/entrar'); }
  }
  // Video «El corazón y el decreto» (7:36): se carga al tocarlo. Al terminar vuelve la portada, así YouTube no alcanza a mostrar otros videos.
  function video(caja, ver, id, titulo, fin) {
    var marco = null;
    function cerrar() { if (marco) { caja.replaceChild(ver, marco); marco = null; } }
    ver.addEventListener('click', function () {
      var f = marco = document.createElement('iframe');
      f.title = titulo; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
      f.referrerPolicy = 'strict-origin-when-cross-origin';
      var oir = function () { if (marco === f) f.contentWindow.postMessage('{"event":"listening","id":1,"channel":"widget"}', '*'); };
      f.onload = function () { oir(); setTimeout(oir, 1500); setTimeout(oir, 4000); };
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&rel=0&playsinline=1&iv_load_policy=3&hl=es&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
      caja.replaceChild(f, ver); f.focus();
    });
    window.addEventListener('message', function (ev) {
      if (!marco || ev.source !== marco.contentWindow || ev.origin !== 'https://www.youtube-nocookie.com') return;
      var m; try { m = JSON.parse(ev.data); } catch (e) { return; }
      var i = m.info || {};
      if ((m.event === 'onStateChange' && m.info === 0) || i.playerState === 0 || i.currentTime > fin) cerrar();
    });
  }
  video($('video'), $('ver'), 'W6tvTikGV7I', 'El corazón y el decreto, con Satya', 455.9);
  if (JUNTOS) video($('jvid'), $('jent'), JUNTOS, 'El decreto a las 11:11, con Satya', Infinity);

  function abrir(enfocar) {
    fechas();
    [].forEach.call($('lineas').children, function (l, i) { l.style.setProperty('--i', i); });
    $('puerta').hidden = true; $('regalo').hidden = false; document.body.className = 'luz' + (enfocar ? ' abre' : '');
    document.querySelector('meta[name=theme-color]').content = '#fff3dc';
    if (enfocar) { window.scrollTo(0, 0); $('h-con').focus({preventScroll: true}); }
  }
  // ?ya=1: enlace del correo. Quien ya lo pidió en este teléfono entra directo.
  function ancla() { var o = location.hash.length > 1 && $(location.hash.slice(1)); if (o && !o.hidden) setTimeout(function () { o.scrollIntoView(); }, 60); }
  if (q.get('ya') === '1') { abrir(false); ancla(); return; }
  try { if (localStorage.getItem(KEY) === '1') { abrir(false); ancla(); return; } } catch (e) {}

  function aviso(m, campo) { estado.textContent = m; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (boton.disabled) return;
    nombre.removeAttribute('aria-invalid'); email.removeAttribute('aria-invalid'); estado.textContent = '';
    var n = nombre.value.trim(), e = email.value.replace(/^\s*mailto:/i, '').replace(/\s+/g, ''); email.value = e;
    if (!n) { aviso('Escribe tu nombre para saber cómo llamarte.', nombre); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { aviso('Revisa tu correo, por ejemplo nombre@correo.com.', email); return; }
    if ($('sitio').value) { abrir(true); return; }
    boton.disabled = true; boton.textContent = 'Abriendo…';
    var fd = new FormData(); fd.append('fields[name]', n); fd.append('fields[email]', e); fd.append('ml-submit', '1'); fd.append('anticsrf', 'true');
    // MailerLite a veces rechaza un correo bueno (403, control de abuso por red compartida). Se intenta tres veces y, si no pasa,
    // el decreto se abre igual y se sigue intentando con la página abierta. Solo un correo mal escrito (422) detiene a la persona.
    function pedir() {
      var c = new AbortController(), timer = setTimeout(function () { c.abort(); }, 9000);
      return fetch(URL_FORM, {method: 'POST', body: fd, signal: c.signal, referrerPolicy: 'no-referrer'})
        .then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return r.ok && j.success === true ? 'si' : r.status === 422 ? 'mal' : 'no'; }); })
        .catch(function () { return 'no'; })
        .finally(function () { clearTimeout(timer); });
    }
    function listo() { try { localStorage.setItem(KEY, '1'); } catch (x) {} boton.disabled = false; boton.textContent = ETIQUETA; abrir(true); }
    function despues(esperas) {
      if (!esperas.length) { $('sincorreo').hidden = false; return; }
      setTimeout(function () { pedir().then(function (r) { if (r !== 'si') despues(esperas.slice(1)); }); }, esperas[0]);
    }
    var inicio = Date.now();
    (function intento(k) {
      pedir().then(function (r) {
        if (r === 'si') { listo(); return; }
        if (r === 'mal') { boton.disabled = false; boton.textContent = ETIQUETA; aviso('No pudimos confirmar tu correo. Revisa que esté bien escrito y vuelve a intentarlo.', email); return; }
        if (k < 3 && Date.now() - inicio < 9000) { setTimeout(function () { intento(k + 1); }, 900 * k); return; }
        listo(); despues([12000, 40000, 90000]);
      });
    })(1);
  });
})();

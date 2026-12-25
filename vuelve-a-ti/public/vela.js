// /vela · regalo «Una luz enciende a otra» (palabra VELA en Instagram y Facebook). Mismo patrón que mente.js.
(function () {
  'use strict';
  var URL_FORM = 'https://assets.mailerlite.com/jsonp/2197783/forms/207840364425381766/subscribe';
  var VIDEO = 'lDluz9DCdsc', INICIO = 888, KEY = 'sol_vela_v1';
  var $ = function (i) { return document.getElementById(i); };
  var form = $('f'), boton = $('enviar'), estado = $('estado'), nombre = $('nombre'), email = $('email'), ETIQUETA = boton.textContent;

  function abrir(enfocar) {
    form.hidden = true; $('regalo').hidden = false; $('main').className = 'ancho';
    // invitación al lunes 28-dic: se apaga sola a las 19:30 de Chile
    if (Date.now() < Date.parse('2026-12-28T19:30:00-03:00')) $('lunes').hidden = false;
    var f = document.createElement('iframe');
    f.src = 'https://www.youtube-nocookie.com/embed/' + VIDEO + '?start=' + INICIO + '&rel=0&playsinline=1';
    f.title = 'Meditación guiada con Satya y Navkiran'; f.allow = 'autoplay; encrypted-media; fullscreen; picture-in-picture'; f.allowFullscreen = true;
    f.referrerPolicy = 'strict-origin-when-cross-origin';
    $('v').replaceChildren(f);
    if (enfocar) { $('tr').focus({preventScroll: true}); $('regalo').scrollIntoView({block: 'center'}); }
  }
  // ?ya=1: enlace del correo. Quien ya la pidió en este teléfono entra directo.
  if (new URLSearchParams(location.search).get('ya') === '1') { abrir(false); return; }
  try { if (localStorage.getItem(KEY) === '1') { abrir(false); return; } } catch (e) {}

  function aviso(t, campo) { estado.textContent = t; if (campo) { campo.setAttribute('aria-invalid', 'true'); campo.focus(); } }
  form.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (boton.disabled) return;
    nombre.removeAttribute('aria-invalid'); email.removeAttribute('aria-invalid'); estado.textContent = '';
    var n = nombre.value.trim(), e = email.value.replace(/^\s*mailto:/i, '').replace(/\s+/g, ''); email.value = e;
    if (!n) { aviso('Escribe tu nombre para saber cómo llamarte.', nombre); return; }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(e)) { aviso('Revisa tu correo, por ejemplo nombre@correo.com.', email); return; }
    if ($('sitio').value) { abrir(true); return; }
    boton.disabled = true; boton.textContent = 'Abriendo…';
    var fd = new FormData(); fd.append('fields[name]', n); fd.append('fields[email]', e); fd.append('ml-submit', '1'); fd.append('anticsrf', 'true');
    var c = new AbortController(), timer = setTimeout(function () { c.abort(); }, 15000);
    fetch(URL_FORM, {method: 'POST', body: fd, signal: c.signal, referrerPolicy: 'no-referrer'})
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.success !== true) throw 0; }); })
      .then(function () { try { localStorage.setItem(KEY, '1'); } catch (x) {} abrir(true); })
      .catch(function () { aviso('No pudimos confirmar tu correo. Revisa que esté bien escrito y vuelve a intentarlo. Si necesitas ayuda, escríbenos a satya@schooloflove.cl.'); })
      .finally(function () { clearTimeout(timer); boton.disabled = false; boton.textContent = ETIQUETA; });
  });
})();

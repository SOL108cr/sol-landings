// Portada: práctica de regalo (mismo formulario y correos del Micro Reset), video y franja del decreto.
(function () {
  'use strict';
  var FORM = 'https://assets.mailerlite.com/jsonp/2197783/forms/198873042586175450/subscribe', KEY = 'sol_web_reset';
  var $ = function (i) { return document.getElementById(i); }, q = new URLSearchParams(location.search);
  function marco(src, t) { var f = document.createElement('iframe'); f.src = src; f.title = t; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; return f; }
  if (new Date() >= new Date(2027, 0, 7)) $('franja-decreto').hidden = true;
  $('v-con').addEventListener('click', function () {
    var d = document.createElement('div'); d.className = 'v9 fijo'; d.appendChild(marco('https://www.youtube-nocookie.com/embed/S75ttnc2ZqY?autoplay=1&rel=0&playsinline=1', 'La conciencia no es un producto del cerebro, con la voz de Satya')); this.replaceWith(d);
  });
  function abrir(ir) {
    $('puerta-regalo').hidden = true; $('abierta').hidden = false;
    if (!$('v-reset').firstChild) $('v-reset').appendChild(marco('https://www.youtube-nocookie.com/embed/gpy5Xkceh00?rel=0&playsinline=1', 'Práctica de respiración y mantra con Satya y Navkiran'));
    if (ir) $('regalo').scrollIntoView();
  }
  try { if (localStorage.getItem(KEY) === '1') abrir(false); } catch (e) {}
  var f = $('f'), b = $('enviar'), s = $('estado'), n = $('nombre'), e = $('email'), T = b.textContent;
  function aviso(m, c) { s.textContent = m; if (c) { c.setAttribute('aria-invalid', 'true'); c.focus(); } }
  f.addEventListener('submit', function (ev) {
    ev.preventDefault(); if (b.disabled) return;
    n.removeAttribute('aria-invalid'); e.removeAttribute('aria-invalid'); s.textContent = '';
    var nom = n.value.trim(), cor = e.value.replace(/^\s*mailto:/i, '').replace(/\s+/g, '').toLowerCase(); e.value = cor;
    if (!nom) return aviso('Escribe tu nombre para saber cómo llamarte.', n);
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cor)) return aviso('Revisa tu correo, por ejemplo nombre@correo.com.', e);
    if ($('sitio').value) return abrir(true);
    b.disabled = true; b.textContent = 'Abriendo…';
    var d = new URLSearchParams(); d.set('fields[email]', cor); d.set('fields[name]', nom); d.set('fields[origen]', 'micro_reset_calma');
    d.set('fields[utm_source]', (q.get('utm_source') || 'schooloflove.cl').slice(0, 120)); d.set('fields[utm_medium]', (q.get('utm_medium') || 'web').slice(0, 120)); d.set('fields[utm_campaign]', (q.get('utm_campaign') || 'portada').slice(0, 120));
    d.set('ml-submit', '1'); d.set('anticsrf', 'true');
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 15000);
    fetch(FORM, { method: 'POST', headers: { Accept: 'application/json' }, body: d, signal: c.signal })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.success !== true) throw 0; }); })
      .then(function () { try { localStorage.setItem(KEY, '1'); } catch (x) {} abrir(true); })
      .catch(function () { aviso('No pudimos abrirla. Revisa tu correo y tu conexión, y vuelve a intentarlo. Si sigue igual, escríbenos a satya@schooloflove.cl.'); })
      .finally(function () { clearTimeout(t); b.disabled = false; b.textContent = T; });
  });
})();

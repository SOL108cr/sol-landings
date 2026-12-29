// /decreto · regalo del reel «Se van nueve» (palabra ONCE en Instagram y Facebook). Mismo patrón que vela.js.
(function () {
  'use strict';
  var URL_FORM = 'https://assets.mailerlite.com/jsonp/2197783/forms/208197001389541145/subscribe', KEY = 'sol_decreto_v1';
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
    var ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    $('ios').hidden = !ios; $('g1').hidden = $('g2').hidden = ios;
  }
  function abrir(enfocar) {
    fechas();
    [].forEach.call($('lineas').children, function (l, i) { l.style.setProperty('--i', i); });
    $('puerta').hidden = true; $('regalo').hidden = false; document.body.className = 'luz' + (enfocar ? ' abre' : '');
    document.querySelector('meta[name=theme-color]').content = '#fff3dc';
    if (enfocar) { window.scrollTo(0, 0); $('td').focus({preventScroll: true}); }
  }
  // ?ya=1: enlace del correo. Quien ya lo pidió en este teléfono entra directo.
  if (q.get('ya') === '1') { abrir(false); return; }
  try { if (localStorage.getItem(KEY) === '1') { abrir(false); return; } } catch (e) {}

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
    var c = new AbortController(), timer = setTimeout(function () { c.abort(); }, 15000);
    fetch(URL_FORM, {method: 'POST', body: fd, signal: c.signal, referrerPolicy: 'no-referrer'})
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || j.success !== true) throw 0; }); })
      .then(function () { try { localStorage.setItem(KEY, '1'); } catch (x) {} abrir(true); })
      .catch(function () { aviso('No pudimos confirmar tu correo. Revisa que esté bien escrito y vuelve a intentarlo. Si necesitas ayuda, escríbenos a satya@schooloflove.cl.'); })
      .finally(function () { clearTimeout(timer); boton.disabled = false; boton.textContent = ETIQUETA; });
  });
})();

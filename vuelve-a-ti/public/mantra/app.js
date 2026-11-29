/* MAN·TRA: capítulos del audio. Sin dependencias; la página funciona sin este archivo. */
(function () {
  var audio = document.getElementById('viaje');
  if (!audio) return;
  var buttons = Array.prototype.slice.call(document.querySelectorAll('.chapters button'));
  function seek(t) {
    var go = function () {
      try { audio.currentTime = t; } catch (e) {}
      var p = audio.play();
      if (p && p.catch) p.catch(function () {});
    };
    if (audio.readyState >= 1) go();
    else { audio.addEventListener('loadedmetadata', go, { once: true }); audio.load(); }
  }
  buttons.forEach(function (b) {
    b.addEventListener('click', function () { seek(parseFloat(b.getAttribute('data-t'))); });
  });
  function mark() {
    var now = audio.currentTime, active = -1;
    buttons.forEach(function (b, i) { if (now >= parseFloat(b.getAttribute('data-t')) - 0.3) active = i; });
    buttons.forEach(function (b, i) {
      if (i === active) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
    });
  }
  audio.addEventListener('timeupdate', mark);
  audio.addEventListener('seeked', mark);
})();

/* MAN·TRA: cierre real de inscripciones el sáb 5-dic a las 10:00 de Chile (13:00 UTC), decisión de Satya del dom 29-nov.
   El <head> ya pone la clase si la página se abre después; esto la pone a la hora exacta si la página quedó abierta. */
(function () {
  var t = Date.parse('2026-12-05T13:00:00Z') - Date.now();
  if (t <= 0) { document.documentElement.classList.add('mantra-cerrado'); return; }
  if (t < 2147000000) setTimeout(function () { document.documentElement.classList.add('mantra-cerrado'); }, t);
})();

/* MAN·TRA: video de la landing. Fachada con póster local; al tocar se carga el iframe youtube-nocookie (no listado). */
(function () {
  var btn = document.getElementById('film-btn');
  if (!btn) return;
  btn.addEventListener('click', function () {
    var frame = document.createElement('iframe');
    frame.src = 'https://www.youtube-nocookie.com/embed/qq68A21tGcM?rel=0&autoplay=1&playsinline=1';
    frame.title = 'MAN·TRA en dos minutos · Satya · School of Love';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.setAttribute('allowfullscreen', '');
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    btn.replaceWith(frame);
    try { frame.focus(); } catch (e) {}
  });
})();

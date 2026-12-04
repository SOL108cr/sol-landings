(function () {
  "use strict";

  const runtime = window.__RESPIRA_RUNTIME__ || {};
  const RELEASE_TOP_OF_FUNNEL = runtime.releaseEvergreen === true;
  const LOCAL_PREVIEW = /^(localhost|127\.0\.0\.1|\[::1\])$/i.test(window.location.hostname);
  const CONFIG = Object.freeze({
    endpoint: "/api/respira-evergreen",
    resourceUrl: "/media/respira-live-rc2-review.mp4",
    portalUrl: "/portal.html",
    turnstileSiteKey: typeof runtime.turnstileSiteKey === "string" ? runtime.turnstileSiteKey : "",
    landingVersion: "respira_cloudflare_sensory_rc1_20260906",
    deliveryBasisVersion: "respira_delivery_rc1_20260830",
    consentCopyVersion: "respira_marketing_practica_v2_20261204"
  });

  const form = document.querySelector("#lead-form");
  if (!form) return;
  const card = form.closest(".form-card");
  const button = document.querySelector("#submit-button");
  const status = document.querySelector("#form-status");
  let submitting = false;
  let formStarted = false;
  let pendingRequestId = "";
  if (!LOCAL_PREVIEW && !RELEASE_TOP_OF_FUNNEL) {
    button.disabled = true;
    setStatus("Vista de revisión: el formulario está cerrado.");
  } else {
    button.disabled = false;
  }

  function event(name, data) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push(Object.assign({ event: name }, data || {}));
  }
  function setStatus(message, type) {
    status.textContent = message;
    status.className = "status" + (type ? " " + type : "");
  }
  function text(value) { return String(value).replace(/[&<>"']/g, function (c) { return ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]; }); }
  function attribution() {
    const p = new URLSearchParams(window.location.search);
    return {
      source: p.get("utm_source") || "direct",
      medium: p.get("utm_medium") || "none",
      campaign: p.get("utm_campaign") || "respira_evergreen_20260906",
      content_id: p.get("utm_content") || p.get("content_id") || "landing_direct"
    };
  }
  function requestId() {
    if (pendingRequestId) return pendingRequestId;
    pendingRequestId = (window.crypto && typeof window.crypto.randomUUID === "function") ? window.crypto.randomUUID() : "req-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
    return pendingRequestId;
  }
  function renderThankYou(firstName, result, marketingRequested) {
    let captureNote = '';
    if (result.simulated) captureNote = '<p class="capture-warning" role="status">Vista de prueba: no se guardaron datos ni se enviaron correos.</p>';
    else if (marketingRequested && result.marketing !== true) captureNote = '<p class="capture-warning" role="status">Puedes ver el video. No pudimos confirmar tu registro para recibir los correos; no daremos por guardada tu preferencia.</p>';
    else if (marketingRequested) captureNote = '<p class="privacy-note">Te enviamos la práctica a tu correo. Si no la ves en unos minutos, revisa Promociones o Spam.</p>';
    else captureNote = '<p class="privacy-note">No te inscribimos a correos de seguimiento.</p>';
    const q = new URLSearchParams({utm_source: attribution().source, utm_medium: attribution().medium, utm_campaign: attribution().campaign, utm_content: attribution().content_id});
    card.innerHTML = '<div class="thank-you"><p class="eyebrow">Respira. Vuelve a ti. · Satya y Navkiran · 23:11</p><h2 tabindex="-1">Tu práctica está aquí, ' + text(firstName) + '.</h2>' + captureNote + '<p>Reserva unos 24 minutos. Sigue primero la preparación, practica sin forzar y detente si aparece malestar.</p><iframe class="bunny-embed" src="https://player.mediadelivery.net/embed/710277/30b6f8fa-00bd-4d4d-8024-e3ba85638b25?autoplay=false&loop=false&muted=false&preload=false&responsive=true" title="Respira. Vuelve a ti. Práctica guiada con Satya y Navkiran" allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen referrerpolicy="origin"></iframe><details class="transcript"><summary>Qué contiene esta práctica</summary><ul><li>Preparación de la postura y del patrón de respiración segmentada por nariz.</li><li>Práctica guiada conservada en su duración original.</li><li>Integración, meditación y regreso gradual.</li></ul></details><div class="satsang-box"><p class="eyebrow">Después de practicar</p><h3>¿Quieres seguir explorando con nosotros?</h3><p>Acabas de conocer un extracto de un encuentro real. En Portal Origen compartimos distintas prácticas durante la semana, junto a una comunidad. Puedes revisar sus opciones y elegir si es un espacio para ti.</p><p><a class="button-link" data-event="portal_interest" href="' + CONFIG.portalUrl + '?' + text(q.toString()) + '">Conocer Portal Origen</a></p><p class="privacy-note">Portal Origen es una membresía de pago. Acceder a este regalo no te suscribe ni genera un cobro.</p><p><a href="https://www.skool.com/portal-origen-5852">Ya soy miembro → Entrar al Portal</a></p></div></div>';
    card.querySelector('h2').focus();
    event("delivery_shown", { content_id: attribution().content_id });
    card.querySelector('[data-event="portal_interest"]').addEventListener('click', function () { event('portal_interest', {content_id: attribution().content_id}); });
    const video = card.querySelector('video');
    if (video) video.addEventListener('play', function () { event('video_started', {content_id: attribution().content_id}); }, {once: true});
    if (video) video.addEventListener('ended', function () { event('video_completed', {content_id: attribution().content_id}); }, {once: true});
    if (marketingRequested && !result.simulated) event(result.marketing === true ? "marketing_optin_saved" : "marketing_optin_failed", { content_id: attribution().content_id });
  }

  function configureTurnstile() {
    if (!RELEASE_TOP_OF_FUNNEL) return;
    if (!CONFIG.turnstileSiteKey) return;
    const script = document.createElement("script");
    script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
    script.async = true;
    script.defer = true;
    script.addEventListener("load", function () {
      const widget = window.turnstile.render("#turnstile-widget", {
        sitekey: CONFIG.turnstileSiteKey,
        action: "respira_submit",
        callback: function (token) { document.querySelector("#turnstile-token").value = token; setStatus(""); },
        "expired-callback": function () { document.querySelector("#turnstile-token").value = ""; setStatus("La verificación expiró. Vuelve a intentarlo.", "error"); },
        "error-callback": function () { document.querySelector("#turnstile-token").value = ""; setStatus("No pudimos verificar la solicitud. Vuelve a intentarlo.", "error"); }
      });
      form.dataset.turnstileWidget = String(widget);
    });
    document.head.appendChild(script);
  }

  form.addEventListener("submit", async function (e) {
    e.preventDefault();
    if (submitting) return;
    if (!LOCAL_PREVIEW && !RELEASE_TOP_OF_FUNNEL) {
      setStatus("Este formulario no está disponible en este momento. No se enviaron datos.", "error");
      return;
    }
    if (RELEASE_TOP_OF_FUNNEL && !CONFIG.turnstileSiteKey) {
      setStatus("La verificación de seguridad aún no está configurada. No se enviaron datos.", "error");
      return;
    }
    const invalid = Array.from(form.querySelectorAll("input[required]")).filter(function (field) { return !field.checkValidity(); });
    form.querySelectorAll("input[required]").forEach(function (field) { field.setAttribute("aria-invalid", field.checkValidity() ? "false" : "true"); });
    if (invalid.length) { form.reportValidity(); invalid[0].focus(); return; }
    if (form.elements.website.value) return;
    const firstName = form.elements.first_name.value.trim();
    const email = form.elements.email.value.trim().toLowerCase();
    const marketingOptin = true; // v2 (dic-2026): el correo es parte del regalo, informado junto al formulario
    const turnstileToken = document.querySelector("#turnstile-token").value || "";
    if (RELEASE_TOP_OF_FUNNEL && !turnstileToken) { setStatus("Completa la verificación de seguridad para continuar.", "error"); return; }
    const now = new Date().toISOString();
    const sourceAttribution = attribution();
    const payload = { request_id: requestId(), email: email, name: firstName, resource_requested_at: now, marketing: marketingOptin, marketing_optin_at: marketingOptin ? now : null, attribution: sourceAttribution, versions: { landing: CONFIG.landingVersion, delivery: CONFIG.deliveryBasisVersion, consent: CONFIG.consentCopyVersion }, website: "", turnstile_token: turnstileToken };
    submitting = true; button.disabled = true; button.textContent = "Abriendo el video…"; setStatus(""); event("submit_valid", { marketing_optin: marketingOptin, content_id: sourceAttribution.content_id });
    try {
      const response = await fetch(CONFIG.endpoint, { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(payload) });
      const result = await response.json().catch(function () { return {}; });
      if (!response.ok || result.ok === false || result.delivery !== true) throw new Error("delivery_failed");
      renderThankYou(firstName, result, marketingOptin);
    } catch (err) {
      submitting = false; button.disabled = false; button.textContent = "Abrir mi práctica gratuita"; setStatus("No pudimos confirmar la respuesta. Inténtalo de nuevo: conservamos el identificador de esta solicitud para evitar registros duplicados.", "error");
    }
  });
  form.addEventListener("focusin", function () {
    if (!formStarted) { formStarted = true; event("form_start", { content_id: attribution().content_id }); }
  });
  
  configureTurnstile();
  event("landing_view", { content_id: attribution().content_id });
}());

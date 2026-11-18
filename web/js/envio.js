/* ==========================================================
   UKYDS — Envío de solicitudes a infoukyds@gmail.com
   (encargos de punto y citas del taller)
   Usa la misma configuración que la selección de prendas:
   js/config.js → modoEnvio ("prueba" o "real") y web3formsKey.
   Nunca finge un envío: en modo prueba lo dice claramente, y si
   el servicio falla, devuelve un error.
   ========================================================== */
(function () {
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function fechaSolicitud() {
    try {
      return new Intl.DateTimeFormat("es-ES", { dateStyle: "full", timeStyle: "short", timeZone: "Europe/Madrid" }).format(new Date()) +
        " (hora de España, según el reloj del dispositivo de la clienta)";
    } catch (e) { return new Date().toString(); }
  }

  /* datos: { asunto, texto, campos }  (campos: objeto etiqueta → valor)
     Devuelve una promesa:
       resuelve { modo: "prueba" }  → no se ha enviado nada
       resuelve { modo: "real" }    → el servicio ha aceptado el envío
       rechaza Error("config")      → modo real sin clave configurada
       rechaza Error("fallo")       → el servicio no aceptó el envío */
  /* Envío CON archivos adjuntos (bocetos, imagen del diseño) a través de FormSubmit (gratis).
     FormSubmit no admite archivos por fetch, así que se envía un formulario normal: el navegador
     va a FormSubmit y, si lo acepta, vuelve a la dirección _next (seleccion.html?enviado=1).
     Antes de salir se guarda «ukyds-envio-pendiente» para vaciar el carrito a la vuelta.
     datos.archivos: lista de File. datos.pendiente: lo que se quiere recordar a la vuelta. */
  var CLAVE_PENDIENTE = "ukyds-envio-pendiente";
  function enviarConAdjuntos(datos) {
    var cfg = window.UKYDS_CONFIG || {};
    var correo = String(cfg.formsubmitEmail || "").trim();
    if (!correo) return Promise.reject(new Error("config"));
    if (typeof DataTransfer === "undefined") return Promise.reject(new Error("adjuntos"));
    var form = document.createElement("form");
    form.action = "https://formsubmit.co/" + correo.replace(/[^\w.@+-]/g, "");
    form.method = "POST"; form.enctype = "multipart/form-data"; form.acceptCharset = "UTF-8"; form.hidden = true;
    function campo(nombre, valor) { var i = document.createElement("input"); i.type = "hidden"; i.name = nombre; i.value = valor == null ? "" : String(valor); form.appendChild(i); }
    var base = String(cfg.urlWeb || "").replace(/\/+$/, "");
    var vuelta = (base ? base + "/seleccion.html" : location.href.split("#")[0].split("?")[0]) + "?enviado=1";
    campo("_subject", datos.asunto); campo("_template", "table");
    campo("_captcha", "false"); campo("_next", vuelta);
    if (datos.campos && datos.campos.email) campo("_replyto", datos.campos.email); // «Responder» va a la clienta
    campo("_honey", "");
    var cs = datos.campos || {};
    Object.keys(cs).forEach(function (k) { campo(k, cs[k]); });
    campo("Solicitud completa", datos.texto);
    try {
      (datos.archivos || []).forEach(function (f, n) {
        var dt = new DataTransfer(); dt.items.add(f);
        var i = document.createElement("input"); i.type = "file"; i.name = "attachment" + (n ? "_" + (n + 1) : "");
        i.files = dt.files; form.appendChild(i);
      });
    } catch (e) { return Promise.reject(new Error("adjuntos")); }
    try { localStorage.setItem(CLAVE_PENDIENTE, JSON.stringify(Object.assign({ hora: Date.now() }, datos.pendiente || {}))); } catch (e) {}
    document.body.appendChild(form);
    form.submit();
    return Promise.resolve({ modo: "redirigiendo" });
  }
  // A la vuelta de FormSubmit: devuelve lo guardado (y lo borra) solo si se envió hace poco
  function recogerPendiente() {
    try {
      var v = JSON.parse(localStorage.getItem(CLAVE_PENDIENTE) || "null");
      localStorage.removeItem(CLAVE_PENDIENTE);
      return v && Date.now() - v.hora < 2 * 60 * 60 * 1000 ? v : null;
    } catch (e) { return null; }
  }

  function enviar(datos) {
    var cfg = window.UKYDS_CONFIG || {};
    if (cfg.modoEnvio !== "real") return Promise.resolve({ modo: "prueba" });
    if (datos.archivos && datos.archivos.length) return enviarConAdjuntos(datos);
    if (!cfg.web3formsKey || cfg.web3formsKey === "PENDIENTE") return Promise.reject(new Error("config"));
    var cuerpo = Object.assign({
      access_key: cfg.web3formsKey,
      subject: datos.asunto,
      from_name: "Web UKYDS"
    }, datos.campos || {});
    // Al pulsar «Responder» en el correo, la respuesta va directamente a la clienta
    if (cuerpo.email) cuerpo.replyto = cuerpo.email;
    var peticion = { method: "POST", headers: { "Content-Type": "application/json", "Accept": "application/json" }, body: JSON.stringify(cuerpo) };
    return fetch("https://api.web3forms.com/submit", peticion).then(function (resp) {
      return resp.json().catch(function () { return {}; }).then(function (j) {
        if (!resp.ok || !j || j.success === false) throw new Error("fallo");
        return { modo: "real" };
      });
    }, function () { throw new Error("fallo"); });
  }

  function cajaPrueba(titulo, explicacion, asunto, texto) {
    return '<div class="aviso aviso--borrador"><h2 style="font-size:1.6rem">' + esc(titulo) + "</h2><p>" + esc(explicacion) + "</p>" +
      "<p><strong>Asunto:</strong> " + esc(asunto) + '</p><pre class="vista-correo">' + esc(texto) + "</pre></div>";
  }

  window.UKYDS_ENVIO = { enviar: enviar, fechaSolicitud: fechaSolicitud, cajaPrueba: cajaPrueba, esc: esc, recogerPendiente: recogerPendiente };
})();

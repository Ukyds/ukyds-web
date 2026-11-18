/* ==========================================================
   UKYDS — Asistente para elegir (burbuja en todas las páginas)
   ----------------------------------------------------------
   Dos modos (js/config.js → asistenteIA):
   - false (por defecto, gratis): responde en el propio navegador
     a partir del catálogo publicado. No usa inteligencia
     artificial, no envía la conversación a nadie y no se guarda.
   - true: las preguntas se envían a /api/asistente (función de
     Cloudflare, carpeta functions/), que pregunta a un modelo de
     IA con el catálogo publicado. Necesita una clave de la API de
     Claude configurada en Cloudflare. Si falla, vuelve al modo
     gratuito sin que la clienta pierda la conversación.
   Nunca reserva, confirma ni vende nada: solo recomienda y enlaza.
   ========================================================== */
(function () {
  if (window.UKYDS_ASISTENTE_CARGADO) return;
  window.UKYDS_ASISTENTE_CARGADO = true;
  var U = window.UKYDS, CFG = window.UKYDS_CONFIG || {};
  var MAX_TURNOS = 20;
  var historial = [];   // [{role:"user"|"assistant", content:"..."}] (solo para el modo IA)
  var abierto = false, cargando = false;

  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function en() { return U.idioma() === "en"; }
  function T(es, ing) { return en() ? ing : es; }
  function norm(s) {
    return String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[–—]/g, "-");
  }
  function eur(n) {
    try { return new Intl.NumberFormat(en() ? "en-GB" : "es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n); }
    catch (e) { return n + " €"; }
  }

  /* ---------- Datos (se cargan solo al abrir el asistente) ---------- */
  function cargarScript(src, listo) {
    var s = document.createElement("script"); s.src = src;
    s.onload = listo; s.onerror = listo; document.head.appendChild(s);
  }
  function cargarDatos(listo) {
    var faltan = [];
    if (!window.UKYDS_CAPITULOS && !document.getElementById("datos-capitulos")) faltan.push("data/capitulos.js");
    if (!window.UKYDS_PRODUCTOS) faltan.push("data/productos.js");
    if (!window.UKYDS_PUNTO) faltan.push("data/punto.js");
    (function siguiente() {
      if (!faltan.length) { esperarCapitulos(listo); return; }
      cargarScript(faltan.shift(), siguiente);
    })();
  }
  function esperarCapitulos(listo, n) {
    if (window.UKYDS_CAPITULOS || (n || 0) > 40) { listo(); return; }
    setTimeout(function () { esperarCapitulos(listo, (n || 0) + 1); }, 50);
  }

  // Mismas reglas que el catálogo: capítulo y cápsula publicados, prenda publicada y disponible
  function prendasDisponibles() {
    var caps = window.UKYDS_CAPITULOS || [], visibles = {};
    caps.forEach(function (c) {
      if (c.publicado !== true) return;
      c.capsulas.forEach(function (k) { if (k.publicado === true) visibles[k.codigo] = { capitulo: c, capsula: k }; });
    });
    return (window.UKYDS_PRODUCTOS || []).filter(function (p) {
      return p.ejemplo !== true && p.publicado === true && p.estado === "disponible" && visibles[p.capsula];
    }).map(function (p) { return Object.assign({ _ub: visibles[p.capsula] }, p); });
  }
  function sinPrecio(p) { return p.precio === null || p.precio === undefined || p.precio === "" || isNaN(Number(p.precio)); }
  function precioTxt(p) { return sinPrecio(p) ? T("Precio a consultar", "Price on request") : eur(Number(p.precio)); }

  // "1–3 meses" → [1,3] (en meses); "36 aprox." → talla de adulto
  function rangoTalla(p) {
    var t = norm(p.talla);
    if (!t) return null;
    var m = t.match(/(\d+)\s*-\s*(\d+)\s*mes/); if (m) return [Number(m[1]), Number(m[2])];
    m = t.match(/(\d+)\s*mes/); if (m) return [Number(m[1]), Number(m[1])];
    m = t.match(/(\d+)\s*-\s*(\d+)\s*ano/); if (m) return [Number(m[1]) * 12, Number(m[2]) * 12];
    m = t.match(/(\d+)\s*ano/); if (m) return [Number(m[1]) * 12, Number(m[1]) * 12];
    return null;
  }
  function esAdulto(p) {
    var t = norm(p.talla), n = norm((p.nombre && p.nombre.es) || "");
    return /mujer|novia|senora/.test(n) || /^(3[2-9]|4[0-9]|xs|s|m|l|xl)\b/.test(t);
  }

  /* ---------- Entender la pregunta (modo gratuito) ---------- */
  function analizar(q) {
    var t = norm(q), r = { edad: null, adulto: false, bebe: false, palabras: [], presupuesto: null, temas: {} };
    var m = t.match(/(\d+)\s*(?:-|a|o|y|or|to)\s*(\d+)\s*(mes|month)/);
    if (m) r.edad = [Number(m[1]), Number(m[2])];
    else if ((m = t.match(/(\d+)\s*(mes|month)/))) r.edad = [Number(m[1]), Number(m[1])];
    else if ((m = t.match(/(\d+)\s*(?:-|a|o|y|or|to)\s*(\d+)\s*(ano|year)/))) r.edad = [Number(m[1]) * 12, Number(m[2]) * 12];
    else if ((m = t.match(/(\d+)\s*(ano|year)/))) r.edad = [Number(m[1]) * 12, Number(m[1]) * 12];
    if (/recien nacid|newborn|acaba de nacer/.test(t)) r.edad = [0, 1];
    if (r.edad || /bebe|baby|nino|nina|child|kid|hij|sobrin|niet|nacimiento|birth/.test(t)) r.bebe = true;
    if (/mujer|woman|women|para mi|adulta|senora|lady/.test(t)) r.adulto = true;
    if ((m = t.match(/(?:menos de|hasta|maximo|max\.?|under|less than|up to|no mas de)\s*(\d+)/))) r.presupuesto = Number(m[1]);
    else if ((m = t.match(/(\d+)\s*(?:€|eur|euros)/))) r.presupuesto = Number(m[1]);
    var temas = {
      regalo: /regal|gift|present/, bautizo: /bautiz|christen|baptis/, boda: /boda|wedding|casar|nupcial/,
      comunion: /comunion|communion/, evento: /evento|ceremonia|event|celebrac|fiesta/,
      alquiler: /alquil|rent|prestad/, punto: /punto|tejid|knit|lana|merino|algodon de punto|a mano.*punto/,
      abanico: /abanic|cinta|fan\b|fans\b|ribbon/, novia: /novia|bride|bridal/, taller: /taller|visit|cita|workshop|appointment|ver en persona/,
      envio: /envi|shipping|ship|correos|fedex|plazo/, devolucion: /devoluc|devolver|return|cambio/,
      pago: /pago|pagar|bizum|transferencia|payment|pay/
    };
    Object.keys(temas).forEach(function (k) { if (temas[k].test(t)) r.temas[k] = true; });
    r.palabras = t.split(/[^a-z0-9]+/).filter(function (w) { return w.length > 3; });
    return r;
  }

  var SINONIMOS = {
    babero: ["babero", "bib"], cuello: ["cuello", "collar"], jesusito: ["jesusito", "pelele", "romper"],
    cojin: ["cojin", "funda", "capazo", "cuna", "cushion", "crib", "pram"], baton: ["baton", "faldon", "bautizo", "christening", "gown"],
    vestido: ["vestido", "dress"]
  };
  function puntuar(p, a) {
    var s = 0, motivos = [], porNombre = false;
    var nombreN = norm([p.nombre && p.nombre.es, p.nombre && p.nombre.en].join(" "));
    var texto = norm([nombreN, p.descripcion && p.descripcion.es, p.talla].join(" "));
    var rango = rangoTalla(p), adulto = esAdulto(p);
    if (a.edad) {
      if (rango && rango[0] <= a.edad[1] + 0.01 && rango[1] >= a.edad[0] - 0.01) { s += 6; motivos.push(T("Talla ", "Size ") + p.talla); }
      else if (rango) s -= 4;
      else if (!adulto) s += 2;
    }
    if (a.bebe && !a.adulto) { if (adulto) s -= 10; else s += 2; }
    if (a.adulto) { if (adulto) { s += 6; if (p.talla) motivos.push(T("Talla ", "Size ") + p.talla); } else s -= 6; }
    Object.keys(SINONIMOS).forEach(function (k) {
      var pide = SINONIMOS[k].some(function (w) { return a.palabras.indexOf(w) !== -1 || norm(a.texto).indexOf(w) !== -1; });
      if (!pide) return;
      if (SINONIMOS[k].some(function (w) { return nombreN.indexOf(w) !== -1; })) { s += 8; porNombre = true; } // lo dice el nombre
      else if (SINONIMOS[k].some(function (w) { return texto.indexOf(w) !== -1; })) s += 1;    // solo lo menciona la descripción
    });
    if (a.temas.bautizo && /baton|faldon|bautiz|babero|cuello|jesusito/.test(texto)) s += 3;
    if (a.temas.boda && adulto) s += 3;
    if (a.temas.regalo && !adulto) s += 1;
    if (a.presupuesto !== null) {
      if (sinPrecio(p)) s -= 20; // con presupuesto, no se recomiendan las de precio a consultar
      else if (Number(p.precio) <= a.presupuesto) { s += 3; motivos.push(T("Dentro de tu presupuesto", "Within your budget")); }
      else s -= 6;
    }
    var uds = Math.floor(Number(p.unidades)) || 1;
    if (uds > 1) motivos.push(uds + T(" unidades", " units"));
    return { p: p, s: s, motivos: motivos, porNombre: porNombre };
  }

  function minPunto(lista) {
    var v = (lista || []).filter(function (m) { return m.visible !== false && typeof m.precio === "number"; }).map(function (m) { return m.precio; });
    return v.length ? Math.min.apply(null, v) : null;
  }

  function respuestaLocal(q) {
    var a = analizar(q); a.texto = q;
    var prendas = prendasDisponibles();
    var hay = Object.keys(a.temas).length || a.edad || a.bebe || a.adulto || a.presupuesto !== null ||
      prendas.some(function (p) { return puntuar(p, a).s >= 8; });
    var partes = [], tarjetas = [], enlaces = [], tras = null;

    // Preguntas prácticas
    if (a.temas.envio) partes.push(T("Enviamos a todo el mundo con Correos y FedEx, siempre con número de seguimiento. Los plazos dependen del pedido: te los confirmamos por privado.",
      "We ship worldwide with Correos and FedEx, always with a tracking number. Timing depends on the order: we'll confirm it privately."));
    if (a.temas.devolucion) partes.push(T("Al ser prendas para eventos y piezas bajo pedido, no tienen devolución. Si algo llega con un desperfecto, avísanos en las primeras 24 horas con fotos.",
      "As these are pieces for events and made to order, they cannot be returned. If something arrives damaged, tell us within 24 hours with photos."));
    if (a.temas.pago) partes.push(T("Se paga por Bizum o transferencia, después de que te confirmemos la disponibilidad por correo.",
      "Payment is by Bizum or bank transfer, after we confirm availability by email."));

    // Recomendaciones del catálogo
    var quiereProductos = a.edad || a.bebe || a.adulto || a.temas.regalo || a.temas.bautizo || a.temas.boda || a.temas.comunion || a.temas.evento || a.presupuesto !== null ||
      prendas.some(function (p) { return puntuar(p, a).s >= 8; }) || !hay;
    if (quiereProductos && !a.temas.alquiler) {
      var puntuadas = prendas.map(function (p) { return puntuar(p, a); });
      // Si pide un tipo de prenda concreto (babero, vestido…) y existe, se muestran solo esas
      if (puntuadas.some(function (x) { return x.porNombre && x.s > 0; })) puntuadas = puntuadas.filter(function (x) { return x.porNombre; });
      var orden = puntuadas.filter(function (x) { return x.s > 0 || (!hay && x.s >= 0); })
        .sort(function (x, y) { return y.s - x.s; }).slice(0, 4);
      if (orden.length) {
        var intro;
        if (a.edad && a.edad[1] <= 24) intro = T("Para un bebé de esa edad, esto es lo que tenemos ahora mismo disponible:", "For a baby of that age, this is what we have available right now:");
        else if (a.adulto) intro = T("Para ti tenemos disponible:", "For you we have available:");
        else if (a.temas.regalo) intro = T("Estas piezas son un regalo precioso y están disponibles ahora mismo:", "These pieces make a lovely gift and are available right now:");
        else intro = T("Esto es lo que mejor encaja de lo que tenemos disponible:", "This is what fits best from what we have available:");
        partes.push(intro);
        tras = partes.length;
        tarjetas = orden.map(function (x) { return { p: x.p, motivos: x.motivos }; });
      } else if (prendas.length) {
        partes.push(T("Ahora mismo no tenemos ninguna prenda disponible que encaje exactamente con lo que buscas.", "Right now we don't have an available piece that matches exactly what you're looking for."));
      }
    }

    // Servicios
    if ((a.bebe || a.temas.regalo || a.temas.punto) && !a.adulto) {
      var desde = minPunto((window.UKYDS_PUNTO || {}).conjuntos), desdeP = minPunto((window.UKYDS_PUNTO || {}).piezas);
      partes.push(T("También tejemos a mano por encargo conjuntos y piezas de punto para bebé (tallas de 1 a 12 meses)", "We also hand-knit baby sets and pieces to order (sizes 1 to 12 months)") +
        (desde ? T(", conjuntos desde ", ", sets from ") + eur(desde) : "") + (desdeP ? T(" y piezas sueltas desde ", " and individual pieces from ") + eur(desdeP) : "") + ".");
      enlaces.push(["punto.html", T("Ver punto hecho a mano", "See hand knitting")]);
    }
    if (a.temas.alquiler || a.temas.bautizo || a.temas.comunion || a.temas.evento) {
      partes.push(T("Si es para un evento, también puedes alquilar faldones, vestidos de niña, cuellos y capas. El precio es bajo consulta.",
        "If it's for an event, you can also rent christening gowns, girls' dresses, collars and capes. Prices on request."));
      enlaces.push(["alquiler.html", T("Ver alquiler", "See rental")]);
    }
    if (a.temas.boda || a.temas.novia) {
      partes.push(T("Para una boda, hacemos vestidos de novia a medida con tejidos antiguos y abanicos bordados a mano (desde 230 €).",
        "For a wedding, we make made-to-measure wedding dresses from antique fabrics and hand-embroidered fans (from €230)."));
      enlaces.push(["novias.html", T("Novias", "Bridal")]); enlaces.push(["abanicos.html", T("Abanicos", "Fans")]);
    }
    if (a.temas.abanico && !(a.temas.boda || a.temas.novia)) {
      partes.push(T("Nuestros abanicos están bordados a mano sobre lino, con varillaje de bambú: medio pericón desde 230 € y pericón desde 290 €. También bordamos cintas personalizadas con la fecha de la boda y las iniciales o los nombres, por 70 €.",
        "Our fans are hand-embroidered on linen with a bamboo frame: medio pericón from €230 and pericón from €290. We also embroider ribbons personalised with the wedding date and initials or names, for €70."));
      enlaces.push(["abanicos.html", T("Ver abanicos y cintas", "See fans and ribbons")]);
    }
    if (a.temas.taller) {
      partes.push(T("Puedes venir a conocernos a nuestro taller en Calle Grafito 11, Sevilla, con cita previa.", "You can visit our workshop at Calle Grafito 11, Seville, by appointment."));
      enlaces.push(["taller.html", T("Pedir cita", "Book a visit")]);
    }
    if (!partes.length) {
      partes.push(T("No estoy segura de haberte entendido. Cuéntame para quién es (por ejemplo, «regalo para un bebé de 3 meses»), para qué ocasión o qué tipo de prenda buscas.",
        "I'm not sure I understood. Tell me who it's for (for example, \"gift for a 3-month-old baby\"), the occasion or the type of piece you're looking for."));
    }
    partes.push(T("En nuestro showroom tenemos muchas más piezas en stock de las que ves en la web: si no encuentras lo que buscas, escríbenos a infoukyds@gmail.com o por Instagram (@ukyds_) y te enseñamos más opciones.",
      "In our showroom we have many more pieces in stock than you see on the website: if you can't find what you're looking for, write to us at infoukyds@gmail.com or on Instagram (@ukyds_) and we'll show you more options."));
    return { texto: partes.join("\n\n"), tarjetas: tarjetas, enlaces: enlaces, tras: tras };
  }

  /* ---------- Interfaz ---------- */
  var raiz, lista, entrada, boton;
  function crear() {
    raiz = document.createElement("div");
    raiz.className = "asistente";
    raiz.innerHTML =
      '<button type="button" class="asistente-abrir" aria-expanded="false" aria-controls="asistente-panel">' +
        '<span class="asistente-abrir-icono" aria-hidden="true">✦</span><span class="asistente-abrir-texto"></span></button>' +
      '<section class="asistente-panel" id="asistente-panel" role="dialog" aria-modal="false" aria-labelledby="asistente-titulo" hidden>' +
        '<header class="asistente-cabecera"><div><h2 id="asistente-titulo"></h2><p class="asistente-sub"></p></div>' +
          '<button type="button" class="asistente-cerrar">×</button></header>' +
        '<div class="asistente-mensajes" aria-live="polite"></div>' +
        '<div class="asistente-sugerencias"></div>' +
        '<form class="asistente-form"><label class="visually-hidden" for="asistente-entrada"></label>' +
          '<input id="asistente-entrada" autocomplete="off" maxlength="500"><button type="submit" class="btn"></button></form>' +
      "</section>";
    document.body.appendChild(raiz);
    lista = raiz.querySelector(".asistente-mensajes");
    entrada = raiz.querySelector("#asistente-entrada");
    boton = raiz.querySelector(".asistente-abrir");
    boton.addEventListener("click", function () { abierto ? cerrar() : abrir(); });
    raiz.querySelector(".asistente-cerrar").addEventListener("click", cerrar);
    raiz.querySelector(".asistente-form").addEventListener("submit", function (e) { e.preventDefault(); enviar(entrada.value); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && abierto) cerrar(); });
    textos();
  }
  function textos() {
    if (!raiz) return;
    raiz.querySelector(".asistente-abrir-texto").textContent = T("¿Te ayudo a elegir?", "Can I help you choose?");
    raiz.querySelector("#asistente-titulo").textContent = T("Asistente UKYDS", "UKYDS assistant");
    raiz.querySelector(".asistente-sub").textContent = CFG.asistenteIA === true
      ? T("Respuestas generadas con inteligencia artificial a partir de nuestro catálogo. Pueden contener errores: confírmanos siempre los detalles.", "Answers generated by artificial intelligence from our catalogue. They may contain mistakes: always confirm details with us.")
      : T("Respuestas automáticas a partir de nuestro catálogo.", "Automatic answers based on our catalogue.");
    raiz.querySelector(".asistente-cerrar").setAttribute("aria-label", T("Cerrar el asistente", "Close the assistant"));
    raiz.querySelector("label[for=asistente-entrada]").textContent = T("Escribe tu pregunta", "Type your question");
    entrada.placeholder = T("Ej.: regalo para un bebé de 1 a 3 meses", "E.g. gift for a 1–3 month old baby");
    raiz.querySelector(".asistente-form .btn").textContent = T("Enviar", "Send");
    var sug = [
      T("Busco un regalo para un bebé de 1 a 3 meses", "I'm looking for a gift for a 1–3 month old baby"),
      T("Algo para un bautizo", "Something for a christening"),
      T("Quiero alquilar para un evento", "I'd like to rent for an event"),
      T("¿Hacéis envíos?", "Do you ship?")
    ];
    raiz.querySelector(".asistente-sugerencias").innerHTML = sug.map(function (s) { return '<button type="button" class="chip">' + esc(s) + "</button>"; }).join("");
    raiz.querySelectorAll(".asistente-sugerencias .chip").forEach(function (c) { c.addEventListener("click", function () { enviar(c.textContent); }); });
  }
  function abrir() {
    abierto = true;
    raiz.querySelector(".asistente-panel").hidden = false;
    boton.setAttribute("aria-expanded", "true");
    raiz.classList.add("is-open");
    if (!lista.children.length) {
      pintarMensaje("assistant", { texto: T("¡Hola! Cuéntame qué buscas —un regalo, una ocasión, una talla— y te recomiendo piezas de las que tenemos disponibles.",
        "Hello! Tell me what you're looking for —a gift, an occasion, a size— and I'll suggest pieces we have available.") });
    }
    cargarDatos(function () {});
    setTimeout(function () { entrada.focus(); }, 30);
  }
  function cerrar() {
    abierto = false;
    raiz.querySelector(".asistente-panel").hidden = true;
    boton.setAttribute("aria-expanded", "false");
    raiz.classList.remove("is-open");
    boton.focus();
  }

  function tarjetaHTML(t) {
    var p = t.p, nombre = U.tx(p.nombre), foto = p.fotos && p.fotos.filter(function (f) { return !/\.(mp4|webm|mov)$/i.test(f); })[0];
    return '<a class="asistente-prenda" href="pieza.html?codigo=' + encodeURIComponent(p.codigo) + '">' +
      (foto ? '<img src="' + esc(foto) + '" alt="" loading="lazy">' : '<span class="asistente-prenda-vacia"></span>') +
      '<span class="asistente-prenda-info"><strong>' + esc(nombre) + "</strong>" +
        "<span>" + esc(precioTxt(p)) + (t.motivos && t.motivos.length ? " · " + esc(t.motivos.join(" · ")) : "") + "</span>" +
        '<span class="asistente-prenda-codigo">' + esc(p.codigo) + "</span></span></a>";
  }
  // En el modo IA, el texto puede citar prendas como [UK-001]: se convierten en tarjetas
  function extraerCodigos(texto) {
    var codigos = [], disp = prendasDisponibles(), mapa = {};
    disp.forEach(function (p) { mapa[p.codigo] = p; });
    var limpio = texto.replace(/\[([A-Z]{1,4}-\d{2,4})\]/g, function (m, c) {
      if (mapa[c] && codigos.indexOf(c) === -1) codigos.push(c);
      return mapa[c] ? "«" + U.tx(mapa[c].nombre) + "»" : "";
    });
    return { texto: limpio, tarjetas: codigos.map(function (c) { return { p: mapa[c], motivos: [] }; }) };
  }
  function pintarMensaje(rol, r) {
    var d = document.createElement("div");
    d.className = "asistente-msg asistente-msg--" + (rol === "user" ? "yo" : "ukyds");
    var parrafos = String(r.texto || "").split(/\n{2,}/).map(function (p) { return "<p>" + esc(p).replace(/\n/g, "<br>") + "</p>"; });
    var bloque = r.tarjetas && r.tarjetas.length ? '<div class="asistente-prendas">' + r.tarjetas.map(tarjetaHTML).join("") + "</div>" : "";
    // Las tarjetas van justo después de la frase que las presenta
    var pos = typeof r.tras === "number" ? r.tras : parrafos.length;
    var html = parrafos.slice(0, pos).join("") + bloque + parrafos.slice(pos).join("");
    if (r.enlaces && r.enlaces.length) html += '<p class="asistente-enlaces">' + r.enlaces.map(function (e) { return '<a href="' + esc(e[0]) + '">' + esc(e[1]) + " →</a>"; }).join("") + "</p>";
    if (r.nota) html += '<p class="asistente-nota">' + esc(r.nota) + "</p>";
    d.innerHTML = html;
    lista.appendChild(d);
    // Se ve el principio de la respuesta (no el final)
    lista.scrollTop = rol === "user" ? lista.scrollHeight : Math.max(0, d.offsetTop - 8);
    return d;
  }

  function enviar(texto) {
    texto = String(texto || "").trim();
    if (!texto || cargando) return;
    entrada.value = "";
    pintarMensaje("user", { texto: texto });
    raiz.querySelector(".asistente-sugerencias").hidden = true;
    var turnos = historial.filter(function (m) { return m.role === "user"; }).length;
    cargando = true;
    var esperando = pintarMensaje("assistant", { texto: "…" }); esperando.classList.add("asistente-msg--esperando");
    cargarDatos(function () {
      if (CFG.asistenteIA === true && turnos < MAX_TURNOS && location.protocol !== "file:") {
        historial.push({ role: "user", content: texto });
        fetch("/api/asistente", {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ mensajes: historial.slice(-10), idioma: U.idioma() })
        }).then(function (r) { if (!r.ok) throw new Error("http"); return r.json(); })
          .then(function (j) {
            if (!j || typeof j.respuesta !== "string" || !j.respuesta.trim()) throw new Error("vacia");
            historial.push({ role: "assistant", content: j.respuesta });
            esperando.remove(); pintarMensaje("assistant", extraerCodigos(j.respuesta)); cargando = false;
          })
          .catch(function () {
            historial.pop();
            var r = respuestaLocal(texto);
            r.nota = T("(El asistente con IA no está disponible ahora mismo; te respondo con nuestro catálogo.)", "(The AI assistant is not available right now; I'm answering from our catalogue.)");
            esperando.remove(); pintarMensaje("assistant", r); cargando = false;
          });
      } else {
        setTimeout(function () { esperando.remove(); pintarMensaje("assistant", respuestaLocal(texto)); cargando = false; }, 250);
      }
    });
  }

  document.addEventListener("ukyds:idioma", textos);
  window.UKYDS_ASISTENTE = { analizar: analizar, respuestaLocal: respuestaLocal, prendasDisponibles: prendasDisponibles, extraerCodigos: extraerCodigos };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", crear); else crear();
})();

/* ==========================================================
   UKYDS — Funciones comunes: idioma, cabecera, pie, selección
   ========================================================== */
(function () {
  var EMAIL = "infoukyds@gmail.com";
  var CLAVE_IDIOMA = "ukyds-idioma";
  var CLAVE_SELECCION = "ukyds-seleccion";

  /* ---------- Almacenamiento seguro (puede fallar en modo privado) ---------- */
  function leer(clave, porDefecto) {
    try { var v = localStorage.getItem(clave); return v === null ? porDefecto : JSON.parse(v); }
    catch (e) { return porDefecto; }
  }
  function guardar(clave, valor) {
    try { localStorage.setItem(clave, JSON.stringify(valor)); } catch (e) {}
  }

  /* ---------- Idioma ---------- */
  var idioma = leer(CLAVE_IDIOMA, "es");
  if (idioma !== "es" && idioma !== "en") idioma = "es";
  document.documentElement.lang = idioma;

  function t(clave) {
    var dic = window.UKYDS_TEXTOS || {};
    return (dic[idioma] && dic[idioma][clave]) || (dic.es && dic.es[clave]) || clave;
  }
  // Para textos con dos versiones {es, en}: si falta el inglés, usa el español
  function tx(obj) {
    if (!obj) return "";
    if (typeof obj === "string") return obj;
    return obj[idioma] || obj.es || "";
  }

  function aplicarTextos(raiz) {
    (raiz || document).querySelectorAll("[data-t]").forEach(function (el) {
      el.textContent = t(el.getAttribute("data-t"));
    });
    (raiz || document).querySelectorAll("[data-t-alt]").forEach(function (el) {
      el.setAttribute("alt", t(el.getAttribute("data-t-alt")));
    });
    var titulo = document.body && document.body.dataset.titulo;
    if (titulo) document.title = t(titulo);
    document.documentElement.lang = idioma;
    document.querySelectorAll(".lang button").forEach(function (b) {
      b.setAttribute("aria-pressed", b.dataset.lang === idioma ? "true" : "false");
    });
  }

  function cambiarIdioma(nuevo) {
    if (nuevo === idioma) return;
    idioma = nuevo;
    guardar(CLAVE_IDIOMA, idioma);
    aplicarTextos();
    document.dispatchEvent(new CustomEvent("ukyds:idioma", { detail: idioma }));
  }

  /* ---------- Vista de borrador (solo en tu ordenador) ----------
     Abre cualquier página añadiendo ?borrador=1 para ver también el
     contenido oculto. Solo funciona con archivos abiertos desde tu Mac
     (file://), nunca en la web publicada. */
  var BORRADOR = false;
  try {
    if (location.protocol === "file:") {
      var q = new URLSearchParams(location.search).get("borrador");
      if (q === "1") sessionStorage.setItem("ukyds-borrador", "1");
      if (q === "0") sessionStorage.removeItem("ukyds-borrador");
      BORRADOR = sessionStorage.getItem("ukyds-borrador") === "1";
    }
  } catch (e) { BORRADOR = false; }

  /* ---------- Selección de prendas ---------- */
  function seleccion() { return leer(CLAVE_SELECCION, []); }
  function guardarSeleccion(lista) {
    guardar(CLAVE_SELECCION, lista);
    actualizarContador();
    document.dispatchEvent(new CustomEvent("ukyds:seleccion", { detail: lista }));
  }
  // Total de piezas pedidas: prendas de las cápsulas (con sus unidades) + piezas de punto + abanicos
  function totalPiezas() {
    var cant = leer("ukyds-cantidades", {}) || {}, prods = window.UKYDS_PRODUCTOS, n = 0;
    seleccion().forEach(function (c) {
      var q = Math.max(1, Math.floor(Number(cant[c])) || 1);
      if (prods) {
        var p = prods.filter(function (x) { return x.codigo === c; })[0];
        var u = p && Number(p.unidades) > 1 ? Math.floor(Number(p.unidades)) : 1;
        q = Math.min(q, u);
      }
      n += q;
    });
    var ab = leer("ukyds-abanicos", []), si = leer("ukyds-similares", []), fa = leer("ukyds-faldones", []);
    return n + leer("ukyds-encargo", []).length + (Array.isArray(ab) ? ab.length : 0) + (Array.isArray(si) ? si.length : 0) + (Array.isArray(fa) ? fa.length : 0);
  }
  function actualizarContador() {
    var n = totalPiezas();
    document.querySelectorAll("[data-contador]").forEach(function (el) {
      el.textContent = n;
      el.hidden = n === 0;
    });
  }

  document.addEventListener("ukyds:encargo", function () { actualizarContador(); });
  document.addEventListener("ukyds:abanicos", function () { actualizarContador(); });
  document.addEventListener("ukyds:similares", function () { actualizarContador(); });
  document.addEventListener("ukyds:faldones", function () { actualizarContador(); });

  /* ---------- Cabecera y pie ---------- */
  function pintarCabecera() {
    var cont = document.getElementById("site-header");
    if (!cont) return;
    var pagina = document.body.dataset.pagina || "";
    function enlace(href, clave, id, extra) {
      return '<a href="' + href + '"' + (pagina === id ? ' aria-current="page"' : "") +
        '><span data-t="' + clave + '"></span>' + (extra || "") + "</a>";
    }
    function grupo(href, clave, ids, submenu) {
      return '<div class="nav-grupo">' +
        '<a href="' + href + '" class="nav-grupo-enlace" aria-haspopup="true"' + (ids.indexOf(pagina) !== -1 ? ' aria-current="page"' : "") +
        '><span data-t="' + clave + '"></span></a>' +
        // En el móvil los subapartados van plegados: este botón los despliega
        '<button type="button" class="sub-toggle" aria-expanded="false" data-t-aria="nav.desplegar"><span aria-hidden="true"></span></button>' +
        submenu + "</div>";
    }
    cont.innerHTML =
      (BORRADOR ? '<div class="banda-borrador"><span data-t="borrador.banda"></span> ' +
        '<button type="button" id="salir-borrador" data-t="borrador.salir"></button></div>' : "") +
      '<header class="site-header"><div class="wrap">' +
        '<a class="wordmark" href="index.html" aria-label="UKYDS, inicio">UKYDS</a>' +
        '<button class="menu-toggle" type="button" aria-expanded="false" aria-controls="nav-principal" data-t="nav.menu"></button>' +
        '<nav class="nav" id="nav-principal">' +
          // «Cápsulas»: submenú con los capítulos y cápsulas publicados (se rellena desde data/capitulos.js)
          grupo("story.html", "nav.story", ["story", "capitulo"], '<div class="submenu" id="sub-capsulas"></div>') +
          // «Piezas»: Piezas antiguas · Bajo pedido (Bebé y niños, Novias) · Abanicos y cintas (Abanicos: nuestro modelo, diseño personalizado · Cintas: nuestros modelos, diseño personalizado)
          grupo("piezas.html", "nav.piezas", ["piezas", "abanicos", "pantalones"],
            '<div class="submenu submenu--3">' +
              '<div class="sub-col">' +
                '<a class="sub-titulo" href="piezas.html" data-t="menu.piezasAntiguas"></a>' +
                '<span class="sub-desc" data-t="menu.piezasAntiguasDesc"></span>' +
              "</div>" +
              '<div class="sub-col sub-col--pant">' +
                '<a class="sub-titulo" href="pantalones.html" data-t="apartado.pantalones"></a>' +
                '<span class="sub-desc" data-t="apartado.pantalonesDesc"></span>' +
              "</div>" +
              '<div class="sub-col sub-col--alta">' +
                '<a class="sub-titulo" href="como-comprar.html#bajo-pedido" data-t="menu.bajoPedido"></a>' +
                '<a href="como-comprar.html#bajo-pedido" data-t="menu.bebe"></a>' +
                '<a href="jesusito-bajo-pedido.html" data-t="menu.jesusitoBP"></a>' +
                '<a href="novias.html" data-t="menu.novias"></a>' +
              "</div>" +
              '<div class="sub-col sub-col--alta">' +
                '<a class="sub-titulo" href="abanicos.html" data-t="menu.abanicos"></a>' +
                '<a class="sub-grupo" href="abanicos.html#abanicos" data-t="menu.grupoAbanicos"></a>' +
                '<a class="sub-item" href="abanicos.html#nuestro-modelo" data-t="menu.nuestroModelo"></a>' +
                '<a class="sub-item" href="abanicos.html#diseno-personalizado" data-t="menu.disenoPersonalizado"></a>' +
                '<a class="sub-grupo" href="abanicos.html#cintas" data-t="menu.grupoCintas"></a>' +
                '<a class="sub-item" href="abanicos.html#cinta-modelos" data-t="menu.cintaModelos"></a>' +
                '<a class="sub-item" href="abanicos.html#cinta-personalizada" data-t="menu.disenoPersonalizado"></a>' +
              "</div>" +
            "</div>") +
          enlace("disfraces.html", "nav.disfraces", "disfraces") +
          enlace("tarjeta-regalo.html", "nav.tarjeta", "tarjeta") +
          enlace("punto.html", "nav.punto", "punto") +
          // «Faldones con punto»: En stock · Diseña el tuyo
          grupo("faldones.html", "nav.faldones", ["faldones"],
            '<div class="submenu">' +
              '<div class="sub-col">' +
                '<a class="sub-titulo" href="faldones.html" data-t="nav.faldones"></a>' +
                '<a href="faldones.html#en-stock" data-t="menu.enStock"></a>' +
                '<a href="faldones.html#disena" data-t="menu.disena"></a>' +
              "</div>" +
            "</div>") +
          // «Alquiler»: Faldones · Vestidos niña · Cuellos · Capas
          grupo("alquiler.html", "nav.alquiler", ["alquiler"],
            '<div class="submenu">' +
              '<div class="sub-col">' +
                '<a class="sub-titulo" href="alquiler.html#prendas" data-t="menu.alquilerPrendas"></a>' +
                '<a href="alquiler.html#faldones" data-t="alq.cat.faldones"></a>' +
                '<a href="alquiler.html#vestidos-nina" data-t="alq.cat.vestidos-nina"></a>' +
                '<a href="alquiler.html#cuellos" data-t="alq.cat.cuellos"></a>' +
                '<a href="alquiler.html#capas" data-t="alq.cat.capas"></a>' +
              "</div>" +
              '<div class="sub-col">' +
                '<a class="sub-titulo" href="alquiler.html#como-funciona" data-t="menu.alquilerServicio"></a>' +
                '<a href="alquiler.html#como-funciona" data-t="alq.comoFunciona"></a>' +
                '<a href="alquiler.html#politica" data-t="alq.politica"></a>' +
                '<a href="condiciones-alquiler.html" data-t="alq.condiciones"></a>' +
                '<a href="alquiler-solicitud.html" data-t="alq.tuSolicitud"></a>' +
              "</div>" +
            "</div>") +
          enlace("novias.html", "nav.novias", "novias") +
          enlace("taller.html", "nav.taller", "taller") +
          enlace("como-comprar.html", "nav.comprar", "comprar") +
          enlace("seleccion.html", "nav.seleccion", "seleccion", ' <span class="count" data-contador hidden>0</span>') +
          '<div class="lang" role="group" aria-label="Idioma / Language">' +
            '<button type="button" data-lang="es">ES</button>' +
            '<button type="button" data-lang="en">EN</button>' +
          "</div>" +
        "</nav>" +
      "</div></header>";

    var boton = cont.querySelector(".menu-toggle");
    var nav = cont.querySelector(".nav");
    // Móvil: dentro de cada grupo, los apartados con más opciones también van plegados
    function botonPlegar(etiqueta) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "sub-toggle sub-toggle--n"; b.setAttribute("aria-expanded", "false");
      b.setAttribute("aria-label", t("nav.desplegar") + " · " + etiqueta);
      b.innerHTML = '<span aria-hidden="true"></span>';
      return b;
    }
    function envolver(cabeza, nodos, clase) {
      var fila = document.createElement("span"); fila.className = "sub-fila";
      cabeza.parentNode.insertBefore(fila, cabeza); fila.appendChild(cabeza);
      var boton = botonPlegar(cabeza.textContent || ""); fila.appendChild(boton);
      var cuerpo = document.createElement("div"); cuerpo.className = clase;
      fila.parentNode.insertBefore(cuerpo, fila.nextSibling);
      nodos.forEach(function (n) { cuerpo.appendChild(n); });
      boton.addEventListener("click", function () {
        var abrir = !cuerpo.classList.contains("abierto");
        cuerpo.classList.toggle("abierto", abrir); boton.setAttribute("aria-expanded", abrir ? "true" : "false");
      });
    }
    function plegable(sub) {
      if (!sub || sub.querySelector(".sub-fila")) return;
      var cols = Array.prototype.filter.call(sub.children, function (c) { return c.classList.contains("sub-col"); });
      // Solo si el grupo tiene varios apartados (si hay uno, sus opciones se ven directamente)
      if (cols.length > 1) cols.forEach(function (col) {
        var tit = col.querySelector(".sub-titulo");
        var resto = Array.prototype.filter.call(col.children, function (c) { return c !== tit && !c.classList.contains("sub-desc"); });
        if (tit && resto.length) envolver(tit, resto, "sub-cuerpo");
      });
      sub.querySelectorAll(".sub-grupo").forEach(function (g) {
        var items = [], n = g.nextElementSibling;
        while (n && n.classList.contains("sub-item")) { items.push(n); n = n.nextElementSibling; }
        if (items.length) envolver(g, items, "sub-items");
      });
    }
    // Móvil: desplegar / plegar los subapartados de cada grupo del menú
    nav.querySelectorAll(".sub-toggle").forEach(function (b) {
      b.setAttribute("aria-label", t("nav.desplegar") + " · " + (b.parentNode.querySelector(".nav-grupo-enlace").textContent || ""));
      b.addEventListener("click", function () {
        var g = b.parentNode, abrir = !g.classList.contains("abierto");
        if (abrir) plegable(g.querySelector(".submenu"));
        nav.querySelectorAll(".nav-grupo.abierto").forEach(function (o) { if (o !== g) { o.classList.remove("abierto"); o.querySelector(".sub-toggle").setAttribute("aria-expanded", "false"); } });
        g.classList.toggle("abierto", abrir);
        b.setAttribute("aria-expanded", abrir ? "true" : "false");
      });
    });
    boton.addEventListener("click", function () {
      var abierto = nav.classList.toggle("is-open");
      boton.setAttribute("aria-expanded", abierto ? "true" : "false");
      boton.setAttribute("data-t", abierto ? "nav.cerrar" : "nav.menu");
      boton.textContent = t(abierto ? "nav.cerrar" : "nav.menu");
    });
    nav.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        if (nav.classList.contains("is-open")) {
          nav.classList.remove("is-open"); boton.setAttribute("aria-expanded", "false");
          boton.setAttribute("data-t", "nav.menu"); boton.textContent = t("nav.menu");
        }
      });
    });
    rellenarCapsulas();
    var salir = cont.querySelector("#salir-borrador");
    if (salir) salir.addEventListener("click", function () {
      try { sessionStorage.removeItem("ukyds-borrador"); } catch (e) {}
      var u = new URL(location.href);
      u.searchParams.delete("borrador");
      location.href = u.toString();
    });
    cont.querySelectorAll(".lang button").forEach(function (b) {
      b.addEventListener("click", function () { cambiarIdioma(b.dataset.lang); });
    });
  }

  function pintarPie() {
    var cont = document.getElementById("site-footer");
    if (!cont) return;
    cont.innerHTML =
      '<footer class="site-footer"><div class="wrap">' +
        '<div class="footer-grid">' +
          '<div><a class="wordmark" href="index.html">UKYDS</a>' +
            '<p class="italic" data-t="footer.lema"></p></div>' +
          '<div><h3 data-t="footer.contacto"></h3><ul>' +
            '<li><a href="mailto:' + EMAIL + '">' + EMAIL + "</a></li>" +
            '<li><a href="mailto:' + EMAIL + '" data-t="footer.escribeme"></a></li>' +
            '<li><a href="taller.html" data-t="footer.taller"></a></li>' +
            '<li><a href="novias.html" data-t="footer.novias"></a></li>' +
            '<li><a href="abanicos.html" data-t="menu.abanicos"></a></li>' +
            '<li><a href="faldones.html" data-t="nav.faldones"></a></li>' +
            '<li><a href="alquiler.html" data-t="nav.alquiler"></a></li>' +
          "</ul></div>" +
          '<div><h3 data-t="footer.informacion"></h3><ul>' +
            '<li><a href="como-comprar.html" data-t="nav.comprar"></a></li>' +
            '<li><a href="condiciones.html" data-t="footer.condiciones"></a></li>' +
            '<li><a href="envios.html" data-t="footer.envios"></a></li>' +
            '<li><a href="devoluciones.html" data-t="footer.devoluciones"></a></li>' +
            '<li><a href="condiciones-alquiler.html" data-t="alq.condiciones"></a></li>' +
            '<li><a href="privacidad.html" data-t="footer.privacidad"></a></li>' +
          "</ul></div>" +
        "</div>" +
        '<div class="footer-note"><span data-t="footer.derechos"></span></div>' +
      "</div></footer>";
  }

  /* ---------- Submenú de «Cápsulas»: solo capítulos y cápsulas publicados ---------- */
  function rellenarCapsulas() {
    var sub = document.getElementById("sub-capsulas");
    if (!sub) return;
    if (!window.UKYDS_CAPITULOS) {               // en páginas que no cargan los datos, se cargan aquí
      if (document.getElementById("datos-capitulos")) return;
      var s = document.createElement("script");
      s.id = "datos-capitulos"; s.src = "data/capitulos.js"; s.onload = rellenarCapsulas;
      document.head.appendChild(s); return;
    }
    function esc(x) { return String(x).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;"); }
    var visibles = window.UKYDS_CAPITULOS.filter(function (c) { return c.publicado === true || BORRADOR; });
    sub.className = "submenu" + (visibles.length > 1 ? " submenu--" + Math.min(visibles.length, 3) : "");
    sub.innerHTML = visibles.map(function (c) {
      var caps = c.capsulas.filter(function (k) { return k.publicado === true || BORRADOR; });
      return '<div class="sub-col">' +
        '<a class="sub-titulo" href="capitulo.html?c=' + c.id + '">' + c.numero + " · " + esc(c.titulo) + "</a>" +
        caps.map(function (k) {
          return '<a href="capitulo.html?c=' + c.id + "#capsula-" + k.codigo + '"><span class="sub-num">' + k.codigo + "</span> " + esc(k.titulo) + "</a>";
        }).join("") + "</div>";
    }).join("");
    sub.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () {
        var nav = document.getElementById("nav-principal"), boton = document.querySelector(".menu-toggle");
        if (nav && nav.classList.contains("is-open")) { nav.classList.remove("is-open"); boton.setAttribute("aria-expanded", "false"); boton.textContent = t("nav.menu"); }
      });
    });
  }

  /* ---------- Anclas (#seccion) que existen en los dos idiomas ---------- */
  function irAlAncla() {
    if (!location.hash) return;
    var id = decodeURIComponent(location.hash.slice(1));
    var el = document.getElementById(id);
    if ((!el || el.offsetParent === null) && idioma === "en") el = document.getElementById(id + "-en") || el;
    if (!el || el.offsetParent === null) return;
    setTimeout(function () { el.scrollIntoView(); }, 60);
    // Las fotos que cargan después pueden desplazar el apartado: se vuelve a colocar
    // al terminar de cargar la página, salvo que la visitante ya se haya movido.
    if (document.readyState !== "complete") {
      var tocado = false, marcar = function () { tocado = true; };
      ["wheel", "touchstart", "keydown"].forEach(function (ev) { window.addEventListener(ev, marcar, { once: true, passive: true }); });
      window.addEventListener("load", function () { if (!tocado) el.scrollIntoView(); }, { once: true });
    }
  }
  window.addEventListener("hashchange", irAlAncla);

  /* ---------- Aviso «En nuestro showroom tenemos más piezas» ---------- */
  function pintarShowroom() {
    document.querySelectorAll("[data-showroom]").forEach(function (el) {
      var asunto = encodeURIComponent(t("showroom.asunto"));
      el.innerHTML =
        '<div class="showroom-caja">' +
          '<p class="showroom-eyebrow">' + t("showroom.eyebrow") + "</p>" +
          '<h2 id="showroom-titulo">' + t("showroom.titulo") + "</h2>" +
          "<p>" + t("showroom.texto") + "</p>" +
          '<p class="actions">' +
            '<a class="btn" href="mailto:' + EMAIL + "?subject=" + asunto + '">' + t("showroom.escribenos") + "</a>" +
            '<a class="btn btn--ghost" href="https://www.instagram.com/ukyds_/" target="_blank" rel="noopener">Instagram · @ukyds_</a>' +
            '<a class="link" href="taller.html">' + t("showroom.visitar") + "</a>" +
          "</p>" +
        "</div>";
    });
  }
  document.addEventListener("ukyds:idioma", pintarShowroom);

  /* ---------- Asistente para elegir (js/asistente.js) ---------- */
  function cargarAsistente() {
    if (document.body.dataset.sinAsistente === "1") return;
    function js(src, listo) { var s = document.createElement("script"); s.src = src; s.onload = listo; s.onerror = listo; document.head.appendChild(s); }
    var poner = function () { js("js/asistente.js"); };
    if (window.UKYDS_CONFIG) poner(); else js("js/config.js", poner);
  }

  /* ---------- WhatsApp, avisos y compartir ---------- */
  function numeroWhatsapp() {
    return String(((window.UKYDS_CONFIG || {}).whatsapp) || "34610187566").replace(/\D/g, "");
  }
  function whatsapp(texto) { return "https://wa.me/" + numeroWhatsapp() + (texto ? "?text=" + encodeURIComponent(texto) : ""); }
  // Enlace para compartir una prenda: página con su foto y precio si la web ya tiene dirección
  function enlacePrenda(codigo) {
    var base = String(((window.UKYDS_CONFIG || {}).urlWeb) || "").replace(/\/+$/, "");
    if (base) return base + "/p/" + encodeURIComponent(codigo) + ".html";
    return location.href.split("#")[0];
  }
  var temporizadorAviso = null;
  function avisoFlotante(html) {
    var a = document.getElementById("aviso-flotante");
    if (!a) {
      a = document.createElement("div"); a.id = "aviso-flotante"; a.className = "aviso-flotante";
      a.setAttribute("role", "status"); a.setAttribute("aria-live", "polite");
      document.body.appendChild(a);
    }
    a.innerHTML = html; a.classList.add("is-visible");
    clearTimeout(temporizadorAviso);
    temporizadorAviso = setTimeout(function () { a.classList.remove("is-visible"); }, 5000);
  }
  function avisoCarrito(nombre) {
    avisoFlotante('<span class="af-icono" aria-hidden="true">✓</span><span><strong>' + t("aviso.anadido") + "</strong>" +
      (nombre ? " · " + String(nombre).replace(/</g, "&lt;") : "") + '</span><a href="seleccion.html">' + t("btn.verSeleccion") + " →</a>");
  }

  /* ---------- API pública para el resto de páginas ---------- */
  window.UKYDS = {
    EMAIL: EMAIL,
    t: t,
    tx: tx,
    idioma: function () { return idioma; },
    borrador: function () { return BORRADOR; },
    aplicarTextos: aplicarTextos,
    seleccion: seleccion,
    totalPiezas: function () { return totalPiezas(); },
    whatsapp: whatsapp, enlacePrenda: enlacePrenda, avisoFlotante: avisoFlotante, avisoCarrito: avisoCarrito,
    guardarSeleccion: guardarSeleccion
  };

  document.addEventListener("DOMContentLoaded", function () {
    pintarCabecera();
    pintarPie();
    aplicarTextos();
    actualizarContador();
    pintarShowroom();
    document.dispatchEvent(new CustomEvent("ukyds:listo", { detail: idioma }));
    irAlAncla();
    cargarAsistente();
  });
})();

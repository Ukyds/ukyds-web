/* ==========================================================
   UKYDS — Alquiler: visibilidad, solicitud y tarjetas
   (no hace falta tocar este archivo: las prendas se editan en
    data/alquiler.js)
   ========================================================== */
(function () {
  var U = window.UKYDS;
  var D = window.UKYDS_ALQUILER || { categorias: [], prendas: [] };
  var CLAVE = "ukyds-alquiler";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function eur(n) {
    try {
      return new Intl.NumberFormat(U.idioma() === "en" ? "en-GB" : "es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 2, minimumFractionDigits: 0 }).format(Number(n) || 0);
    } catch (e) { return (Number(n) || 0) + " €"; }
  }

  /* ---------- Visibilidad ---------- */
  var borrador = U.borrador(); // solo puede ser true en tu ordenador
  function visible(p) {
    if (!p) return false;
    if (borrador) return true; // en tu ordenador con ?borrador=1 se ve todo
    return p.ejemplo !== true && p.publicado === true && (p.estado === "disponible" || p.estado === "no-disponible");
  }
  function solicitable(p) { return visible(p) && p.estado === "disponible"; }

  function categorias() { return D.categorias || []; }
  function categoria(id) { return categorias().filter(function (c) { return c.id === id; })[0] || null; }
  function ordenCat(id) { var i = categorias().map(function (c) { return c.id; }).indexOf(id); return i === -1 ? 99 : i; }
  function ordenar(a, b) {
    return (ordenCat(a.categoria) - ordenCat(b.categoria)) ||
      ((Number(a.orden) || 999) - (Number(b.orden) || 999)) || a.codigo.localeCompare(b.codigo);
  }
  function prendas(cat) {
    return (D.prendas || []).filter(function (p) { return visible(p) && (!cat || p.categoria === cat); }).sort(ordenar);
  }
  function prenda(codigo) {
    var p = (D.prendas || []).filter(function (x) { return x.codigo === codigo; })[0];
    return visible(p) ? p : null;
  }

  /* ---------- Solicitud de alquiler (en este navegador) ---------- */
  function leer() {
    try { var v = JSON.parse(localStorage.getItem(CLAVE)); return Array.isArray(v) ? v : []; } catch (e) { return []; }
  }
  function guardar(l) {
    try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ukyds:alquiler", { detail: l }));
  }
  function lista() { return leer(); }
  function dentro(codigo) { return leer().indexOf(codigo) !== -1; }
  function anadir(codigo) {
    if (!solicitable(prenda(codigo)) || dentro(codigo)) return;
    var l = leer(); l.push(codigo); guardar(l);
  }
  function quitar(codigo) { guardar(leer().filter(function (c) { return c !== codigo; })); }
  function vaciar() { guardar([]); }
  function resumen() {
    var validas = [], noDisponibles = [];
    leer().forEach(function (c) {
      var p = prenda(c);
      if (solicitable(p)) validas.push(p); else noDisponibles.push(p ? p : { codigo: c, oculta: true });
    });
    validas.sort(ordenar);
    return { validas: validas, noDisponibles: noDisponibles };
  }

  /* ---------- Textos ---------- */
  /* Fianza: la indicada a mano o, si no, el 50 % del precio de venta */
  function fianza(p) {
    if (!p) return null;
    if (typeof p.fianza === "number" && p.fianza > 0) return p.fianza;
    if (typeof p.precioVenta === "number" && p.precioVenta > 0) return Math.round(p.precioVenta * 0.5 * 100) / 100;
    return null;
  }
  function fianzaTexto(p) {
    var f = fianza(p);
    return f ? U.t("alq.fianza") + ": " + eur(f) : U.t("alq.fianzaConsultar");
  }
  function etiquetaEstado(p) {
    return '<span class="estado estado--' + esc(p.estado) + '">' + esc(U.t("alq.estado." + p.estado)) + "</span>";
  }
  function hueco(p, corto) {
    return '<div class="foto-pendiente"><span class="fp-marca">UKYDS · ' + esc(U.t("nav.alquiler")) + '</span>' +
      '<span class="fp-nombre">' + esc(U.tx(p.nombre)) + "</span>" +
      (corto ? "" : '<span class="fp-texto">' + esc(U.t("punto.fotoProximamente")) + "</span>") + "</div>";
  }

  /* ---------- Tarjeta ---------- */
  function tarjeta(p) {
    var foto = (p.fotos && p.fotos[0]) || "", nombre = U.tx(p.nombre);
    var sello = "";
    if (p.estado !== "disponible") sello = '<span class="sello">' + esc(U.t("alq.estado." + p.estado)) + "</span>";
    if (borrador && p.publicado !== true) sello = '<span class="sello sello--borrador">' + esc(U.t("borrador.sinPublicar")) + "</span>";
    var ejemplo = p.ejemplo ? '<span class="sello sello--ejemplo">' + esc(U.t("sello.ejemplo")) + "</span>" : "";
    var cat = categoria(p.categoria);
    return '<article class="card card--alquiler is-' + esc(p.estado) + '">' +
      '<a class="card-link" href="alquiler-pieza.html?codigo=' + encodeURIComponent(p.codigo) + '">' +
        '<figure class="print foto-tarjeta">' + sello + ejemplo +
          (foto ? '<img src="' + esc(foto) + '" alt="' + esc(nombre) + '" loading="lazy">' : hueco(p, true)) +
        "</figure>" +
        '<div class="card-body">' +
          '<div class="card-code">' + esc(p.codigo) + (cat ? " · " + esc(U.tx(cat.nombre)) : "") + "</div>" +
          '<h3 class="card-name">' + esc(nombre) + "</h3>" +
          (p.talla ? '<p class="card-talla">' + esc(U.t("alq.tallaAprox")) + ": " + esc(p.talla) + "</p>" : "") +
          '<div class="card-row"><span class="price price--consulta">' + esc(U.t("alq.precioConsulta")) + "</span>" + etiquetaEstado(p) + "</div>" +
          '<p class="card-fianza">' + esc(fianzaTexto(p)) + "</p>" +
        "</div>" +
      "</a></article>";
  }

  /* ---------- Barra «Tu solicitud de alquiler» ---------- */
  function pintarBarra() {
    if (document.body.dataset.pagina !== "alquiler" || /alquiler-solicitud\.html/.test(location.pathname)) return;
    var n = resumen().validas.length, barra = document.getElementById("barra-alquiler");
    if (!n) { if (barra) barra.remove(); document.body.classList.remove("con-barra"); return; }
    if (!barra) { barra = document.createElement("div"); barra.id = "barra-alquiler"; barra.className = "barra-encargo"; document.body.appendChild(barra); }
    barra.innerHTML = '<div class="wrap"><span><strong class="b-largo">' + U.t("alq.tuSolicitud") + '</strong><strong class="b-corto">' + U.t("alq.tuSolicitudCorto") + "</strong> · " +
      n + " " + U.t(n === 1 ? "alq.nPrenda" : "alq.nPrendas") + '</span><a class="btn" href="alquiler-solicitud.html">' + U.t("punto.revisarEnviar") + "</a></div>";
    document.body.classList.add("con-barra");
  }
  document.addEventListener("ukyds:listo", pintarBarra);
  document.addEventListener("ukyds:idioma", pintarBarra);
  document.addEventListener("ukyds:alquiler", pintarBarra);

  window.UKYDS_ALQ = {
    esc: esc, eur: eur, borrador: borrador,
    categorias: categorias, categoria: categoria, prendas: prendas, prenda: prenda,
    visible: visible, solicitable: solicitable,
    lista: lista, dentro: dentro, anadir: anadir, quitar: quitar, vaciar: vaciar, resumen: resumen,
    fianza: fianza, fianzaTexto: fianzaTexto, etiquetaEstado: etiquetaEstado, hueco: hueco, tarjeta: tarjeta
  };
})();

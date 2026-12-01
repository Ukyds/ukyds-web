/* ==========================================================
   UKYDS — Catálogo, visibilidad y selección
   (no hace falta tocar este archivo para publicar u ocultar:
    eso se hace en data/capitulos.js y data/productos.js)
   ========================================================== */
(function () {
  var U = window.UKYDS;
  var CFG = window.UKYDS_CONFIG || {};

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  function sinPrecio(n) { return n === null || n === undefined || n === "" || isNaN(Number(n)); }
  function precio(n) {
    if (sinPrecio(n)) return U.t("precio.consultar");
    var loc = U.idioma() === "en" ? "en-GB" : "es-ES";
    try {
      return new Intl.NumberFormat(loc, { style: "currency", currency: "EUR" }).format(Number(n) || 0);
    } catch (e) { return (Number(n) || 0).toFixed(2) + " €"; }
  }

  // Precio de una prenda tal y como se muestra: «Desde 135 €» si tiene precioDesde: true
  function precioProducto(p) {
    if (!p) return "";
    return p.precioDesde === true && !sinPrecio(p.precio) ? U.t("punto.desde") + " " + precio(p.precio) : precio(p.precio);
  }
  /* Tipo de prenda: mujer (talla de adulto o «mujer» en el nombre), hogar (cojines, fundas…) o bebé y niños */
  function tipo(p) {
    var t = String(p.talla || "").toLowerCase(), n = String((p.nombre && p.nombre.es) || "").toLowerCase();
    if (/mujer|novia|señora/.test(n) || /^(3[2-9]|4[0-9]|xs|s|m|l|xl)\b/.test(t)) return "mujer";
    if (/cojín|cojin|funda|capazo|cuna|manta|sábana|sabana/.test(n)) return "hogar";
    return "bebe";
  }

  /* ---------- Reglas de visibilidad ---------- */
  var borrador = U.borrador(); // solo puede ser true en tu ordenador
  // Las prendas de ejemplo solo se ven en la vista de borrador (?borrador=1)
  var verEjemplos = borrador;
  try { if (location.protocol === "file:" && localStorage.getItem("ukyds-ver-ejemplos") === "1") verEjemplos = true; } catch (e) {}

  function capituloVisible(c) { return !!c && (c.publicado === true || borrador); }
  function capsulaVisible(k, c) { return capituloVisible(c) && (k.publicado === true || borrador); }
  // Cápsula oculta con anuncio de próxima publicación (nunca muestra prendas)
  function capsulaAnunciada(k, c) {
    return !borrador && c && c.publicado === true && k.publicado !== true && k.anunciar === true;
  }

  function capitulos() { return window.UKYDS_CAPITULOS || []; }
  function capitulosVisibles() { return capitulos().filter(capituloVisible); }
  function capsulasVisibles(c) { return c.capsulas.filter(function (k) { return capsulaVisible(k, c); }); }

  // Devuelve { capitulo, capsula } a partir del código de cápsula ("001"…)
  function ubicar(codigoCapsula) {
    var caps = capitulos();
    for (var i = 0; i < caps.length; i++) {
      for (var j = 0; j < caps[i].capsulas.length; j++) {
        if (caps[i].capsulas[j].codigo === codigoCapsula) return { capitulo: caps[i], capsula: caps[i].capsulas[j] };
      }
    }
    return null;
  }

  function estadoVisible(e) {
    if (e === "disponible") return true;
    if (e === "pendiente") return CFG.mostrarPendientes === true;
    if (e === "vendida") return CFG.mostrarVendidas === true;
    return false; // "oculta" o desconocido
  }

  function productoVisible(p) {
    if (!p) return false;
    if (p.ejemplo === true && !verEjemplos) return false;
    var ub = ubicar(p.capsula);
    if (!ub || !capsulaVisible(ub.capsula, ub.capitulo)) return false;
    if (borrador) return true;
    return p.publicado === true && estadoVisible(p.estado);
  }

  // Primero las prendas disponibles; después las pendientes y las vendidas
  function rangoEstado(p) { return p.estado === "disponible" ? 0 : p.estado === "pendiente" ? 1 : 2; }
  function ordenar(a, b) {
    return (rangoEstado(a) - rangoEstado(b)) ||
      a.capsula.localeCompare(b.capsula) ||
      ((Number(a.orden) || 999) - (Number(b.orden) || 999)) ||
      a.codigo.localeCompare(b.codigo);
  }

  function productos() { return (window.UKYDS_PRODUCTOS || []).filter(productoVisible).sort(ordenar); }
  function producto(codigo) {
    var p = (window.UKYDS_PRODUCTOS || []).filter(function (x) { return x.codigo === codigo; })[0];
    return productoVisible(p) ? p : null;
  }
  function piezasDeCapsula(codigoCapsula) {
    return productos().filter(function (p) { return p.capsula === codigoCapsula && !p.apartado; });
  }
  // Piezas antiguas (las de las cápsulas) y prendas de un apartado propio (p. ej. «pantalones»)
  function antiguas() { return productos().filter(function (p) { return !p.apartado; }); }
  function deApartado(id) { return productos().filter(function (p) { return p.apartado === id; }); }

  function seleccionable(p) { return productoVisible(p) && p.estado === "disponible"; }

  // Texto del estado según el género de la prenda (genero: "m" → «Vendido», «Reservado»)
  function textoEstado(p) {
    if (p && p.agotado === true) return U.t("estado.agotado");
    var e = (p && p.estado) || "disponible", k = "estado." + e;
    if (p && p.genero === "m" && U.t(k + ".m") !== k + ".m") k += ".m";
    return U.t(k);
  }
  function etiquetaEstado(p) {
    var e = (p && p.estado) || "disponible";
    return '<span class="estado estado--' + esc(e) + '">' + esc(textoEstado(p)) + "</span>";
  }

  /* ---------- Foto de portada: la primera foto (los vídeos no sirven de miniatura) ---------- */
  function portada(p) {
    if (p && p.portada) return p.portada;   // portada propia (p. ej. fotograma del vídeo)
    var f = (p && p.fotos) || [];
    for (var i = 0; i < f.length; i++) if (!/\.(mp4|webm|mov)$/i.test(f[i])) return f[i];
    return "";
  }

  /* ---------- Unidades y cantidades ---------- */
  var CLAVE_CANTIDADES = "ukyds-cantidades";
  function unidades(p) { var n = Math.floor(Number(p && p.unidades)); return n > 1 ? n : 1; }
  function leerCantidades() { try { return JSON.parse(localStorage.getItem(CLAVE_CANTIDADES)) || {}; } catch (e) { return {}; } }
  function cantidad(codigo) {
    var p = producto(codigo), n = Math.floor(Number(leerCantidades()[codigo])) || 1;
    return Math.max(1, Math.min(n, unidades(p)));
  }
  function ponerCantidad(codigo, n) {
    var c = leerCantidades(); c[codigo] = Math.max(1, Math.floor(Number(n)) || 1);
    try { localStorage.setItem(CLAVE_CANTIDADES, JSON.stringify(c)); } catch (e) {}
    U.guardarSeleccion(U.seleccion()); // avisa a la página para repintar
  }

  /* ---------- Tono elegido (prendas con «tonos») ---------- */
  var CLAVE_TONOS = "ukyds-tonos";
  function tonos(p) { return (p && Array.isArray(p.tonos)) ? p.tonos : []; }
  function leerTonos() { try { return JSON.parse(localStorage.getItem(CLAVE_TONOS)) || {}; } catch (e) { return {}; } }
  function tono(codigo) { var p = producto(codigo), i = leerTonos()[codigo]; return (p && tonos(p)[i] && !tonos(p)[i].agotado) ? { i: Number(i), nombre: tonos(p)[i] } : null; }
  function ponerTono(codigo, i) {
    var t = leerTonos(); t[codigo] = Number(i);
    try { localStorage.setItem(CLAVE_TONOS, JSON.stringify(t)); } catch (e) {}
  }

  /* ---------- Opciones de prendas bajo pedido (talla, punto, color, cinta) ---------- */
  var CLAVE_OPC = "ukyds-opciones";
  function leerOpc() { try { return JSON.parse(localStorage.getItem(CLAVE_OPC)) || {}; } catch (e) { return {}; } }
  function opciones(codigo) { return leerOpc()[codigo] || {}; }
  function ponerOpciones(codigo, o) {
    var t = leerOpc(); t[codigo] = Object.assign({}, t[codigo] || {}, o);
    try { localStorage.setItem(CLAVE_OPC, JSON.stringify(t)); } catch (e) {}
  }
  // Texto de las opciones elegidas (es = true → siempre en español, para el correo)
  function opcionesTexto(p, es) {
    var o = opciones(p.codigo), A = window.UKYDS_PUNTO_API, r = [];
    // Campos de texto propios de la prenda (p. ej. color del lazo)
    var campos = (p && Array.isArray(p.campos)) ? p.campos.map(function (c) {
      return (es ? c.es : (U.idioma() === "en" ? c.en || c.es : c.es)) + ": " + (o[c.id] ? o[c.id] : "—");
    }) : [];
    // Tallas con existencias (p. ej. 2, 3 y 4 años) y «otra talla» bajo pedido
    if (p && Array.isArray(p.tallasStock)) {
      var ESx = function (x) { return x && typeof x === "object" ? (x.es || x.en || "") : (x || ""); };
      var tl = "—";
      if (o.tallaSel === "otra") tl = (o.otraTalla || "—") + (es ? " (BAJO PEDIDO)" : " (" + U.t("pieza.otraTalla") + ")");
      else if (o.tallaSel != null && o.tallaSel !== "" && p.tallasStock[Number(o.tallaSel)]) { var ts = p.tallasStock[Number(o.tallaSel)]; tl = (es ? ESx(ts) : U.tx(ts)) + (es ? " (EN STOCK)" : ""); }
      campos.unshift((es ? "Talla" : U.t("pieza.tallaStock")) + ": " + tl);
    }
    if (!p || !p.opcionesPunto || !A) return campos;
    var ES = function (x) { return x && typeof x === "object" ? (x.es || x.en || "") : (x || ""); };
    var tx = function (x) { return es ? ES(x) : U.tx(x); };
    var lista = Array.isArray(p.tallasOpciones) ? p.tallasOpciones : A.tallas();
    var ta = o.talla != null && o.talla !== "" ? lista[Number(o.talla)] || null : null, mt = o.material ? A.material(o.material) : null;
    r.push((es ? "Talla" : U.t("punto.talla")) + ": " + (ta ? tx(ta) : "—"));
    r.push((es ? "Punto" : U.t("punto.material")) + ": " + (mt ? tx(mt.nombre) : "—"));
    var c = o.color && o.color !== "aconsejar" ? A.color(o.material, o.color) : null;
    r.push((es ? "Color del punto" : U.t("punto.color")) + ": " + (o.color === "aconsejar" ? (es ? "Prefiere que le aconsejes" : U.t("punto.aconsejar")) : c ? (es ? "Nº " + c.numero + (c.nombre && (c.nombre.es || c.nombre.en) ? " (" + (c.nombre.es || c.nombre.en) + ")" : "") : A.nombreColor(c)) : "—"));
    if (p.colorCinta) r.push((es ? "Color de la cinta de raso" : U.t("pieza.cinta")) + ": " + (o.cinta ? o.cinta : (es ? "a elegir con la clienta" : U.t("pieza.cintaDespues"))));
    return r.concat(campos);
  }
  function opcionesCompletas(p) {
    if (!p) return true;
    var o = opciones(p.codigo);
    var faltaCampo = Array.isArray(p.campos) && p.campos.some(function (c) { return c.obligatorio && !String(o[c.id] || "").trim(); });
    if (faltaCampo) return false;
    if (Array.isArray(p.tallasStock)) {
      if (o.tallaSel == null || o.tallaSel === "") return false;
      if (o.tallaSel === "otra" && !String(o.otraTalla || "").trim()) return false;
      if (o.tallaSel !== "otra") { var tt = p.tallasStock[Number(o.tallaSel)]; if (!tt || tt.estado === "agotado") return false; }
    }
    if (!p.opcionesPunto) return true;
    return o.talla != null && o.talla !== "" && !!o.material && !!o.color;
  }

  /* ---------- Selección ---------- */
  function enSeleccion(codigo) { return U.seleccion().indexOf(codigo) !== -1; }
  function anadir(codigo) {
    if (!seleccionable(producto(codigo)) || enSeleccion(codigo)) return;
    var l = U.seleccion(); l.push(codigo); U.guardarSeleccion(l);
  }
  function quitar(codigo) {
    U.guardarSeleccion(U.seleccion().filter(function (c) { return c !== codigo; }));
  }
  // Separa las prendas que se pueden pedir de las que ya no
  function resumenSeleccion() {
    var validas = [], noDisponibles = [];
    U.seleccion().forEach(function (c) {
      var p = producto(c);
      if (seleccionable(p)) validas.push(p);
      else noDisponibles.push(p ? p : { codigo: c, oculta: true }); // si está oculta, no se revela nada
    });
    validas.sort(ordenar);
    var total = validas.reduce(function (s, p) { return s + (sinPrecio(p.precio) ? 0 : Number(p.precio) * cantidad(p.codigo)); }, 0);
    var aConsultar = validas.filter(function (p) { return sinPrecio(p.precio); }).length;
    return { validas: validas, noDisponibles: noDisponibles, total: total, aConsultar: aConsultar };
  }

  /* ---------- Tarjeta de prenda ---------- */
  function tarjeta(p) {
    var foto = portada(p);
    var nombre = U.tx(p.nombre);
    var sello = "";
    if (p.estado !== "disponible") sello = '<span class="sello">' + esc(textoEstado(p)) + "</span>";
    if (borrador && p.publicado !== true) sello = '<span class="sello sello--borrador">' + esc(U.t("borrador.sinPublicar")) + "</span>";
    var ejemplo = p.ejemplo ? '<span class="sello sello--ejemplo">' + esc(U.t("sello.ejemplo")) + "</span>" : "";
    return '<article class="card is-' + esc(p.estado) + '">' +
      '<a class="card-link" href="pieza.html?codigo=' + encodeURIComponent(p.codigo) + '">' +
        '<figure class="print' + (p.fotoEntera ? " entera" : "") + '">' + sello + ejemplo +
          (foto ? '<img src="' + esc(foto) + '" alt="' + esc(nombre) + '" loading="lazy">' : "") +
        "</figure>" +
        '<div class="card-body">' +
          '<div class="card-code">' + esc(p.codigo) + "</div>" +
          '<h3 class="card-name">' + esc(nombre) + "</h3>" +
          '<div class="card-row"><span class="price">' + precioProducto(p) + "</span>" + etiquetaEstado(p) + "</div>" +
          (p.estado === "disponible" && (unidades(p) > 1 || p.vendidas) ? '<p class="card-quedan">' + esc((p.vendidas ? U.t(p.vendidas == 1 ? "pieza.vendida" : "pieza.vendidas").replace("{n}", p.vendidas) : "") + (unidades(p) === 1 ? U.t("pieza.queda1") : U.t("pieza.quedan").replace("{n}", unidades(p))) + (p.noRepone ? " " + U.t("pieza.noRepone") : "")) + "</p>" : "") +
        "</div>" +
      "</a></article>";
  }

  function plural(n, uno, varios) { return n + " " + U.t(n === 1 ? uno : varios); }

  window.UKYDS_CAT = {
    esc: esc, precio: precio, precioProducto: precioProducto, tipo: tipo, borrador: borrador,
    capitulos: capitulos, capitulosVisibles: capitulosVisibles, capituloVisible: capituloVisible,
    capsulasVisibles: capsulasVisibles, capsulaVisible: capsulaVisible, capsulaAnunciada: capsulaAnunciada,
    ubicar: ubicar, productos: productos, producto: producto, piezasDeCapsula: piezasDeCapsula, antiguas: antiguas, deApartado: deApartado,
    seleccionable: seleccionable, etiquetaEstado: etiquetaEstado,
    enSeleccion: enSeleccion, anadir: anadir, quitar: quitar, resumenSeleccion: resumenSeleccion,
    tarjeta: tarjeta, plural: plural,
    tonos: tonos, tono: tono, ponerTono: ponerTono,
    opciones: opciones, ponerOpciones: ponerOpciones, opcionesTexto: opcionesTexto, opcionesCompletas: opcionesCompletas,
    portada: portada, unidades: unidades, cantidad: cantidad, ponerCantidad: ponerCantidad, sinPrecio: sinPrecio,
    precioLinea: function (p, n) { return sinPrecio(p.precio) ? precio(null) : (p.precioDesde === true ? U.t("punto.desde") + " " : "") + precio(Number(p.precio) * (n || 1)); }
  };
})();

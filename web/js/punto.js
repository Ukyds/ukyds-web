/* ==========================================================
   UKYDS — Punto hecho a mano: modelos, opciones y solicitud
   (los datos se cambian en data/punto.js, no aquí)
   ========================================================== */
(function () {
  var U = window.UKYDS;
  var P = window.UKYDS_PUNTO || { conjuntos: [], piezas: [], materiales: [], tallas: [], contacto: {} };
  var CLAVE = "ukyds-encargo";

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }

  /* ---------- Modelos ---------- */
  function conjuntos() { return P.conjuntos.filter(function (m) { return m.visible !== false; }); }
  function piezas() { return P.piezas.filter(function (m) { return m.visible !== false; }); }
  function modelo(id) {
    var m = conjuntos().filter(function (x) { return x.id === id; })[0];
    if (m) return Object.assign({ tipo: "conjunto" }, m);
    m = piezas().filter(function (x) { return x.id === id; })[0];
    return m ? Object.assign({ tipo: "pieza" }, m) : null;
  }
  /* ---------- Precios ----------
     Conjunto:          base + incremento de talla + suplemento.conjunto del material
     Prenda individual: base + incremento de talla + suplemento.pieza del material
     Cada línea se calcula según SU categoría: los componentes de un conjunto
     no reciben el suplemento por prenda. */
  function eur(n) {
    var loc = U.idioma() === "en" ? "en-GB" : "es-ES";
    return new Intl.NumberFormat(loc, { style: "currency", currency: "EUR", maximumFractionDigits: n % 1 ? 2 : 0 }).format(n);
  }
  function tieneBase(m) { return !!m && typeof m.precio === "number" && m.precio > 0; }
  // Devuelve el desglose del precio o null si falta algo (precio base, talla o material)
  function precioLinea(m, tallaIdx, materialId) {
    if (!tieneBase(m)) return null;
    var t = tallas()[Number(tallaIdx)], mt = material(materialId);
    if (tallaIdx === null || tallaIdx === "" || tallaIdx === undefined || !t || !mt) return null;
    var incTalla = Number(t.incremento) || 0;
    var sup = mt.suplemento ? Number(mt.suplemento[m.tipo === "conjunto" ? "conjunto" : "pieza"]) || 0 : 0;
    return { base: m.precio, talla: incTalla, material: sup, total: m.precio + incTalla + sup };
  }
  // Precio más bajo posible del modelo (talla y material más baratos)
  function precioDesde(m) {
    if (!tieneBase(m)) return null;
    var minT = Math.min.apply(null, tallas().map(function (t) { return Number(t.incremento) || 0; }).concat([0]));
    var minM = Math.min.apply(null, materiales().map(function (mt) {
      return mt.suplemento ? Number(mt.suplemento[m.tipo === "conjunto" ? "conjunto" : "pieza"]) || 0 : 0;
    }).concat([Infinity]));
    return m.precio + minT + (isFinite(minM) ? minM : 0);
  }
  function precioTexto(m) {
    var d = precioDesde(m);
    return d === null ? U.t("punto.porConsultar") : U.t("punto.desde") + " " + eur(d);
  }
  // Texto del desglose: «Precio base 25 € · Talla 3–6 meses +5 € · DROPS Baby Merino +3 €»
  function desglose(m, tallaIdx, materialId) {
    var p = precioLinea(m, tallaIdx, materialId); if (!p) return "";
    var t = tallas()[Number(tallaIdx)], mt = material(materialId);
    return U.t("punto.base") + " " + eur(p.base) + " · " + U.t("punto.talla") + " " + U.tx(t) + " +" + eur(p.talla) +
      " · " + U.tx(mt.nombre).split("·").pop().trim() + " +" + eur(p.material);
  }
  // Total de una lista de líneas: suma solo las que tienen precio y cuenta las demás
  function totalLineas(lineas) {
    var suma = 0, sinPrecio = 0;
    lineas.forEach(function (l) {
      var p = precioLinea(modelo(l.id), l.talla, l.material);
      if (p) suma += p.total; else sinPrecio++;
    });
    return { suma: suma, sinPrecio: sinPrecio, completo: sinPrecio === 0 && lineas.length > 0 };
  }

  /* ---------- Tallas, materiales y colores ---------- */
  function tallas() { return P.tallas || []; }
  function talla(i) { return tallas()[i] || null; }
  function materiales() { return P.materiales || []; }
  function material(id) { return materiales().filter(function (m) { return m.id === id; })[0] || null; }
  function colores(matId) {
    var m = material(matId);
    return m ? m.colores.filter(function (c) { return c.estado !== "oculto"; }) : [];
  }
  function color(matId, numero) {
    return colores(matId).filter(function (c) { return c.numero === numero; })[0] || null;
  }
  function elegible(c) { return !!c && (c.estado === "disponible" || c.estado === "por-verificar"); }
  function nombreColor(c) {
    if (!c) return "";
    var n = (c.nombre && (c.nombre[U.idioma()] || c.nombre.es || c.nombre.en)) || "";
    return "Nº " + c.numero + (n ? " · " + n : "");
  }
  // Círculo de color con la foto del ovillo. Orden: foto propia → foto descargada
  // en img/colores → foto oficial de DROPS → círculo con el número (si no hay foto).
  function fuentesMuestra(c) {
    var mat = materiales().filter(function (m) { return m.colores.indexOf(c) !== -1; })[0] || {};
    var lista = [];
    if (c.muestra) lista.push(c.muestra);
    if (mat.muestrasLocales) lista.push(mat.muestrasLocales.replace("{n}", c.numero));
    if (mat.muestrasOficiales) lista.push(mat.muestrasOficiales.replace("{n}", c.numero));
    return lista;
  }
  function muestra(c, grande) {
    var fuentes = fuentesMuestra(c);
    var clase = "muestra" + (grande ? " muestra--grande" : "");
    if (fuentes.length) {
      return '<span class="' + clase + ' muestra--foto" aria-hidden="true" data-numero="' + esc(c.numero) + '">' +
        '<img src="' + esc(fuentes[0]) + '" alt="" loading="lazy" data-respaldos="' + esc(fuentes.slice(1).join("|")) + '"></span>';
    }
    if (c.hex) return '<span class="' + clase + '" style="background:' + esc(c.hex) + '" aria-hidden="true"></span>';
    return '<span class="' + clase + ' muestra--vacia" aria-hidden="true">' + esc(c.numero) + "</span>";
  }

  // Si una foto de muestra no carga, prueba la siguiente; si no queda ninguna, pone el número
  document.addEventListener("error", function (ev) {
    var img = ev.target;
    if (!img || img.tagName !== "IMG" || !img.hasAttribute("data-respaldos")) return;
    var resto = img.getAttribute("data-respaldos").split("|").filter(Boolean);
    if (resto.length) {
      img.setAttribute("data-respaldos", resto.slice(1).join("|"));
      img.src = resto[0];
    } else {
      var caja = img.parentNode;
      caja.classList.remove("muestra--foto"); caja.classList.add("muestra--vacia");
      caja.textContent = caja.getAttribute("data-numero") || "";
    }
  }, true);

  /* ---------- Solicitud de encargo (guardada en el navegador) ---------- */
  function leer() { try { var v = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function guardar(l) { try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) {} document.dispatchEvent(new CustomEvent("ukyds:encargo")); }
  function lineas() { return leer().filter(function (l) { return modelo(l.id); }); }
  function anadir(linea) {
    var l = leer();
    linea.uid = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    l.push(linea); guardar(l); return linea.uid;
  }
  function actualizar(uid, cambios) {
    guardar(leer().map(function (l) { return l.uid === uid ? Object.assign({}, l, cambios) : l; }));
  }
  function quitar(uid) { guardar(leer().filter(function (l) { return l.uid !== uid; })); }
  function vaciar() { guardar([]); }

  // Una línea está completa si tiene talla, material y color (o «aconsejar»)
  function completa(l) {
    if (l.talla == null || l.talla === "" || !talla(Number(l.talla))) return false;
    if (!material(l.material)) return false;
    if (l.color === "aconsejar") return true;
    return elegible(color(l.material, l.color));
  }

  /* ---------- Contacto ---------- */
  function enlaceInstagram() { return P.contacto && P.contacto.instagram ? "https://www.instagram.com/" + encodeURIComponent(P.contacto.instagram) + "/" : ""; }
  function enlaceWhatsapp() {
    var n = P.contacto && String(P.contacto.whatsapp || "").replace(/\D/g, "");
    return n ? "https://wa.me/" + n : "";
  }


  /* ---------- Barra «Tu solicitud de encargo» (fija abajo, en las páginas de punto) ---------- */
  function pintarBarra() {
    if (document.body.dataset.pagina !== "punto" || /punto-encargo\.html/.test(location.pathname)) return;
    // Cuenta TODO lo que hay en el «Carrito»: prendas de las cápsulas y piezas de punto (igual que el menú)
    var n = U.totalPiezas ? U.totalPiezas() : lineas().length, barra = document.getElementById("barra-encargo");
    var soloPunto = n === lineas().length;
    if (!n) { if (barra) barra.remove(); document.body.classList.remove("con-barra"); return; }
    if (!barra) { barra = document.createElement("div"); barra.id = "barra-encargo"; barra.className = "barra-encargo"; document.body.appendChild(barra); }
    var tot = totalLineas(lineas());
    barra.innerHTML = '<div class="wrap"><span><strong class="b-largo">' + U.t("punto.tuEncargoBarra") + '</strong><strong class="b-corto">' + U.t("punto.tuEncargoCorto") + "</strong> · " + n + " " + U.t(n === 1 ? "punto.nPieza" : "punto.nPiezas") +
      (soloPunto && tot.suma > 0 ? " · " + eur(tot.suma) : "") + '</span><a class="btn" href="seleccion.html">' + U.t("punto.revisarEnviar") + "</a></div>";
    document.body.classList.add("con-barra");
  }
  document.addEventListener("ukyds:listo", pintarBarra);
  document.addEventListener("ukyds:seleccion", pintarBarra);
  document.addEventListener("ukyds:idioma", pintarBarra);
  document.addEventListener("ukyds:encargo", pintarBarra);

  // Foto de un modelo: si no hay .webp prueba .jpg; si tampoco hay, se quita y queda el hueco
  window.UKYDS_FOTO_ALT = function (img) {
    if (!img.dataset.jpg && /\.webp$/.test(img.src)) { img.dataset.jpg = "1"; img.src = img.src.replace(/\.webp$/, ".jpg"); }
    else img.remove();
  };

  window.UKYDS_PUNTO_API = {
    esc: esc, conjuntos: conjuntos, piezas: piezas, modelo: modelo, precioTexto: precioTexto,
    eur: eur, tieneBase: tieneBase, precioLinea: precioLinea, precioDesde: precioDesde, desglose: desglose, totalLineas: totalLineas,
    tallas: tallas, talla: talla, materiales: materiales, material: material, colores: colores, color: color,
    elegible: elegible, nombreColor: nombreColor, muestra: muestra,
    lineas: lineas, anadir: anadir, actualizar: actualizar, quitar: quitar, vaciar: vaciar, completa: completa,
    enlaceInstagram: enlaceInstagram, enlaceWhatsapp: enlaceWhatsapp
  };
})();

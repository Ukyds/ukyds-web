/* ==========================================================
   UKYDS — «Solicitar prenda similar»
   Desde la ficha de cualquier prenda (también vendida), la clienta
   pide que se confeccione una pieza parecida, con un tejido similar.
   Se guarda en el navegador (clave "ukyds-similares") y se envía con
   el resto del carrito en una sola solicitud (seleccion.html).
   Necesita js/site.js y js/catalogo.js.
   ========================================================== */
(function () {
  var CLAVE = "ukyds-similares";
  // Tallas que se pueden pedir (bebé y niños)
  var TALLAS = [
    { id: "1-3", es: "1–3 meses", en: "1–3 months" },
    { id: "3-6", es: "3–6 meses", en: "3–6 months" },
    { id: "6-9", es: "6–9 meses", en: "6–9 months" },
    { id: "9-12", es: "9–12 meses", en: "9–12 months" },
    { id: "12-18", es: "12–18 meses", en: "12–18 months" },
    { id: "18-24", es: "18–24 meses", en: "18–24 months" }
  ];

  function leer() { try { var v = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function guardar(l) {
    try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ukyds:similares"));
  }
  function producto(codigo) { var C = window.UKYDS_CAT; return C && C.producto ? C.producto(codigo) : null; }
  function lineas() { return leer().filter(function (l) { return l && l.codigo && producto(l.codigo); }); }
  function anadir(l) { l.uid = "si" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); var t = leer(); t.push(l); guardar(t); return l; }
  function quitar(uid) { guardar(leer().filter(function (l) { return l.uid !== uid; })); }
  function vaciar() { guardar([]); }
  function talla(id) { return TALLAS.filter(function (t) { return t.id === id; })[0] || null; }
  function tallaTexto(l, es) {
    var t = talla(l.talla);
    if (t) return es ? t.es : (window.UKYDS.idioma() === "en" ? t.en : t.es);
    return l.tallaLibre || "";
  }
  function eurES(n) { return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n); }

  // Texto para el correo que recibe UKYDS (siempre en español)
  function correo(l, i) {
    var p = producto(l.codigo), C = window.UKYDS_CAT;
    var ref = p ? p.codigo + " · " + (p.nombre.es || "") : l.codigo;
    var precioRef = p && !C.sinPrecio(p.precio) ? (p.precioDesde ? "desde " : "") + eurES(p.precio) : "a consultar";
    return (i + 1) + ". Prenda similar a " + ref + (p && p.estado === "vendida" ? " (la original está vendida)" : "") + "\n" +
      "   Talla que busca: " + (tallaTexto(l, true) || "—") + "\n" +
      "   Comentarios: " + (l.comentario || "—") + "\n" +
      "   Precio de referencia de la original: " + precioRef + " · precio final A CONSULTAR según el tejido";
  }

  window.UKYDS_SIMILARES = {
    CLAVE: CLAVE, TALLAS: TALLAS, lineas: lineas, anadir: anadir, quitar: quitar, vaciar: vaciar,
    talla: talla, tallaTexto: tallaTexto, producto: producto, correo: correo
  };
})();

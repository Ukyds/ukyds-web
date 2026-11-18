/* ==========================================================
   UKYDS — Faldones con punto en el carrito
   Se guardan en el navegador (clave "ukyds-faldones") y se envían
   con el resto del carrito en una sola solicitud (seleccion.html).
   Tipos de línea:
     stock  → { tipo: "stock", id: "faldon-1" }
     diseno → { tipo: "diseno", prendas: {...}, talla, material, color }
   Necesita data/faldones.js, data/punto.js, js/site.js y js/punto.js.
   ========================================================== */
(function () {
  var CLAVE = "ukyds-faldones";
  var F = function () { return window.UKYDS_FALDONES || { stock: [], prendas: [] }; };
  var A = function () { return window.UKYDS_PUNTO_API; };

  function leer() { try { var v = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function guardar(l) {
    try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ukyds:faldones"));
  }
  function stock(id) { return (F().stock || []).filter(function (s) { return s.id === id && s.visible !== false; })[0] || null; }
  function stockVisibles() { return (F().stock || []).filter(function (s) { return s.visible !== false; }); }
  function valida(l) { var s; return l && ((l.tipo === "stock" && (s = stock(l.id)) && s.estado !== "vendido" && (!s.vendidas || (l.material && l.color))) || l.tipo === "diseno"); }
  function lineas() { return leer().filter(valida); }
  // Limpia líneas que ya no valen (p. ej. «unidad que queda» sin material ni color) para que no cuenten en el carrito
  if (window.UKYDS_FALDONES) {
    try { var todas = leer(), buenas = todas.filter(valida); if (buenas.length !== todas.length) localStorage.setItem(CLAVE, JSON.stringify(buenas)); } catch (e) {}
  }
  function anadir(l) { l.uid = "fa" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); var t = leer(); t.push(l); guardar(t); return l; }
  function quitar(uid) { guardar(leer().filter(function (l) { return l.uid !== uid; })); }
  function quitarStock(id) { guardar(leer().filter(function (l) { return !(l.tipo === "stock" && l.id === id); })); }
  function vaciar() { guardar([]); }
  function enCarrito(id) { return lineas().some(function (l) { return l.tipo === "stock" && l.id === id; }); }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(n) {
    var en = window.UKYDS && window.UKYDS.idioma() === "en";
    return new Intl.NumberFormat(en ? "en-GB" : "es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  }
  function eurES(n) { return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n); }
  function ES(v) { return v && typeof v === "object" ? (v.es || v.en || "") : (v || ""); }
  function precioDesde(l) { var s = l && l.tipo === "stock" ? stock(l.id) : null; return s && typeof s.precioDesde === "number" ? s.precioDesde : F().precioDesde; }
  function precioTexto(l) { var d = precioDesde(l); return typeof d === "number" ? window.UKYDS.t("punto.desde") + " " + eur(d) : window.UKYDS.t("aban.precioConsultar"); }

  function prenda(id) { return (F().prendas || []).filter(function (p) { return p.id === id; })[0] || null; }
  function opcion(pid, oid) { var p = prenda(pid); return p && p.opciones ? p.opciones.filter(function (o) { return o.id === oid; })[0] || null : null; }
  // Lista de prendas de punto elegidas, en el idioma pedido
  function prendasElegidas(l, es) {
    var U = window.UKYDS, tx = function (o) { return es ? ES(o) : U.tx(o); }, r = [];
    (F().prendas || []).forEach(function (p) {
      var v = (l.prendas || {})[p.id];
      if (!v) return;
      var o = p.opciones ? opcion(p.id, v) : null;
      r.push(p.opciones ? tx(p.nombre) + (o ? " (" + tx(o.nombre).toLowerCase() + ")" : "") : tx(p.nombre));
    });
    return r;
  }
  function colorTexto(l, es) {
    var U = window.UKYDS, a = A();
    if (!l.color) return "—";
    if (l.color === "aconsejar") return es ? "Prefiere que le aconsejes" : U.t("punto.aconsejar");
    var c = a.color(l.material, l.color);
    var nombre = c && c.nombre ? (es ? (c.nombre.es || c.nombre.en) : a.nombreColor(c)) : "";
    return es ? "Nº " + l.color + (nombre ? " (" + nombre + ")" : "") : (c ? a.nombreColor(c) : "Nº " + l.color);
  }
  function nombre(l, es) {
    var U = window.UKYDS, s = l.tipo === "stock" ? stock(l.id) : null;
    if (s) return (es ? "Faldón con punto · " + ES(s.nombre) : U.t("fal.nombreStock").replace("{n}", U.tx(s.nombre)));
    return es ? "Faldón con punto · Diseño propio" : U.t("fal.nombreDiseno");
  }
  // Detalles para el carrito (idioma de la web)
  function detalles(l) {
    var U = window.UKYDS, a = A(), d = [];
    if (l.tipo === "stock") {
      var s = stock(l.id);
      if (s) {
        if (!l.material) d.push(U.tx(s.material));
        if (s.talla) d.push(U.t("punto.talla") + ": " + U.tx(s.talla));
        if (l.material) {
          var mt = a.material(l.material);
          d.push(U.t("punto.material") + ": " + (mt ? U.tx(mt.nombre) : "—"));
          d.push(U.t("punto.color") + ": " + colorTexto(l, false));
          d.push(U.t("fal.puntoDespues"));
        } else d.push(s.vendidas ? U.t("fal.colorDespues") : U.t("fal.enStockCorto"));
      }
      return d;
    }
    var t = a.talla(Number(l.talla)), m = a.material(l.material), pr = prendasElegidas(l, false);
    d.push(U.t("fal.conjunto") + ": " + (pr.length ? pr.join(", ") : U.t("fal.soloFaldon")));
    d.push(U.t("punto.talla") + ": " + (t ? U.tx(t) : "—"));
    d.push(U.t("punto.material") + ": " + (m ? U.tx(m.nombre) : "—"));
    d.push(U.t("punto.color") + ": " + colorTexto(l, false));
    return d;
  }
  // Texto para el correo (siempre en español)
  function correo(l, i) {
    var a = A(), t = (i + 1) + ". " + nombre(l, true) + "\n";
    if (l.tipo === "stock") {
      var s = stock(l.id);
      return t + "   En stock · " + (s ? [l.material ? "" : ES(s.material), ES(s.color), s.talla ? "talla " + ES(s.talla) : ""].filter(Boolean).join(" · ") : "") + "\n" +
        (s && s.vendidas ? "   Se hicieron " + s.unidades + " unidades y hay " + s.vendidas + " vendida: confeccionar otra con el tejido que queda\n" : "") +
        (l.material ? "   Material del punto: " + (a.material(l.material) ? ES(a.material(l.material).nombre) : "—") + "\n   Color: " + colorTexto(l, true) + "\n   Modelo de punto: elegirlo con la clienta\n"
          : (s && s.vendidas ? "   Color y modelo de punto: elegirlos con la clienta\n" : "")) +
        "   Precio: desde " + eurES(precioDesde(l)) + " según el modelo (A CONSULTAR)";
    }
    var ta = a.talla(Number(l.talla)), m = a.material(l.material), pr = prendasElegidas(l, true);
    return t +
      "   Prendas de punto a juego: " + (pr.length ? pr.join(", ") : "ninguna (solo el faldón)") + "\n" +
      "   Talla: " + (ta ? ta.es : "—") + "\n" +
      "   Material: " + (m ? ES(m.nombre) : "—") + "\n" +
      "   Color: " + colorTexto(l, true) + "\n" +
      "   Diseño del punto: se elegirá por privado tras la solicitud\n" +
      "   Tejido antiguo: lo elegirá con la tienda después de la solicitud (enviarle las opciones)\n" +
      "   Precio: desde " + eurES(precioDesde(l)) + " según talla, modelo de punto y tejido antiguo (A CONSULTAR)";
  }

  window.UKYDS_FALDONES_API = {
    CLAVE: CLAVE, lineas: lineas, anadir: anadir, quitar: quitar, quitarStock: quitarStock, vaciar: vaciar, enCarrito: enCarrito,
    stock: stock, stockVisibles: stockVisibles, prenda: prenda, precioTexto: precioTexto, precioDesde: precioDesde,
    nombre: nombre, detalles: detalles, correo: correo, prendasElegidas: prendasElegidas, eur: eur, esc: esc
  };
})();

/* ==========================================================
   UKYDS — Abanicos y cintas en el carrito
   Lo que la clienta configura en abanicos.html se guarda en el
   navegador (clave "ukyds-abanicos") y se envía junto con el resto
   del carrito en una sola solicitud (seleccion.html).
   Tipos de línea:
     A = abanico, nuestro modelo        B = abanico, diseño personalizado
     C = cinta, uno de nuestros modelos D = cinta, diseño personalizado
   Necesita data/abanicos.js y js/site.js.
   ========================================================== */
(function () {
  var CLAVE = "ukyds-abanicos";
  var D = function () { return window.UKYDS_ABANICOS || { tamanos: [], hilos: [], dmc: [] }; };

  function leer() { try { var v = JSON.parse(localStorage.getItem(CLAVE) || "[]"); return Array.isArray(v) ? v : []; } catch (e) { return []; } }
  function guardar(l) {
    try { localStorage.setItem(CLAVE, JSON.stringify(l)); } catch (e) {}
    document.dispatchEvent(new CustomEvent("ukyds:abanicos"));
  }
  function tamano(id) { return (D().tamanos || []).filter(function (s) { return s.id === id; })[0] || null; }
  function cinta() { var c = D().cinta; return c && c.visible !== false ? c : null; }
  function modelosCinta() { var c = cinta(); return c ? (c.modelos || []).filter(function (m) { return m.visible !== false; }) : []; }
  function modeloCinta(id) { return modelosCinta().filter(function (m) { return m.id === id; })[0] || null; }
  function precioModeloCinta(m) { var c = cinta() || {}; return m && typeof m.precio === "number" ? m.precio : c.precio; }
  function esCinta(l) { return l.modelo === "C" || l.modelo === "D"; }
  function esPersonalizado(l) { return l.modelo === "B" || l.modelo === "D"; }
  function valida(l) {
    if (l.modelo === "A" || l.modelo === "B") return !!tamano(l.tamano);
    if (l.modelo === "C") return !!cinta() && (!l.cintaModelo || !!modeloCinta(l.cintaModelo));
    if (l.modelo === "D") return !!cinta();
    return false;
  }
  function lineas() { return leer().filter(valida); }
  // Fecha de la boda (para el plazo) y si se borda (líneas antiguas: fechaBoda = fecha bordada)
  function fechaEvento(l) { return l.fechaEvento || l.fechaBoda || ""; }
  function bordaFecha(l) { return l.bordarFecha === true || (!l.fechaEvento && !!l.fechaBoda); }
  function anadir(l) { l.uid = l.uid || nuevoUid(); var t = leer(); t.push(l); guardar(t); return l; }
  function nuevoUid() { return "ab" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6); }
  function quitar(uid) { guardar(leer().filter(function (l) { return l.uid !== uid; })); borrarBoceto(uid); }
  function vaciar() { guardar([]); borrarBocetos(); }

  /* ---------- Bocetos adjuntos: se guardan en el navegador (IndexedDB) hasta enviar el carrito ---------- */
  function bd() {
    return new Promise(function (ok, mal) {
      try {
        var r = indexedDB.open("ukyds", 1);
        r.onupgradeneeded = function () { r.result.createObjectStore("bocetos"); };
        r.onsuccess = function () { ok(r.result); };
        r.onerror = function () { mal(r.error); };
      } catch (e) { mal(e); }
    });
  }
  function operar(modo, fn) {
    return bd().then(function (db) {
      return new Promise(function (ok, mal) {
        var tx = db.transaction("bocetos", modo), st = tx.objectStore("bocetos"), res;
        var req = fn(st); if (req) req.onsuccess = function () { res = req.result; };
        tx.oncomplete = function () { db.close(); ok(res); };
        tx.onerror = function () { db.close(); mal(tx.error); };
      });
    });
  }
  function guardarBoceto(uid, archivo) {
    return operar("readwrite", function (st) { return st.put({ blob: archivo, nombre: archivo.name, tipo: archivo.type }, uid); });
  }
  function borrarBoceto(uid) { return operar("readwrite", function (st) { return st.delete(uid); }).catch(function () {}); }
  function borrarBocetos() { return operar("readwrite", function (st) { return st.clear(); }).catch(function () {}); }
  // Devuelve [{ uid, archivo }] de las líneas indicadas que tengan boceto guardado
  function leerBocetos(uids) {
    return Promise.all((uids || []).map(function (uid) {
      return operar("readonly", function (st) { return st.get(uid); }).then(function (v) {
        if (!v || !v.blob) return null;
        var f = v.blob instanceof File ? v.blob : new File([v.blob], v.nombre || "boceto", { type: v.tipo || v.blob.type });
        return { uid: uid, archivo: f };
      }).catch(function () { return null; });
    })).then(function (r) { return r.filter(Boolean); });
  }

  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function eur(n) {
    var en = window.UKYDS && window.UKYDS.idioma() === "en";
    return new Intl.NumberFormat(en ? "en-GB" : "es-ES", { style: "currency", currency: "EUR", maximumFractionDigits: 0 }).format(n);
  }
  function eurES(n) { return new Intl.NumberFormat("es-ES", { style: "currency", currency: "EUR" }).format(n); }
  function dmc(n) { return (D().dmc || []).filter(function (c) { return c.numero === n; })[0] || null; }
  function ES(v) { return v && typeof v === "object" ? (v.es || v.en || "") : (v || ""); }

  // Precio cerrado (abanico nuestro modelo y cintas de nuestros modelos). Los diseños personalizados van «a consultar»
  function precio(l) {
    if (l.modelo === "C") return cinta() ? precioModeloCinta(modeloCinta(l.cintaModelo)) : null;
    if (l.modelo === "D") return null;
    var s = tamano(l.tamano); return s && l.modelo === "A" ? s.precioA : null;
  }
  function precioDesde(l) {
    if (l.modelo === "D") { var c = cinta(); return c && typeof c.precioPersonalizadoDesde === "number" ? c.precioPersonalizadoDesde : null; }
    var s = tamano(l.tamano); return s ? s.precioBDesde : null;
  }
  // Precio para mostrar (idioma de la web)
  function precioTexto(l) {
    var U = window.UKYDS, p = precio(l);
    if (p != null) return eur(p);
    var d = precioDesde(l);
    return d != null ? U.t("sel.abanicoDesde").replace("{p}", eur(d)) : U.t("aban.precioConsultar");
  }
  // Texto corto junto al nombre (tamaño del abanico)
  function subtitulo(l) { var s = tamano(l.tamano); return !esCinta(l) && s ? window.UKYDS.tx(s.nombre) : ""; }

  function hiloTexto(l, es) {
    var U = window.UKYDS;
    if (l.hilo === "dmc") {
      if (l.color === "aconsejar") return es ? "Hilo de algodón DMC Mouliné Spécial · prefiere que le aconsejemos el color" : U.t("aban.hiloAlgodon") + " · " + U.t("aban.aconsejadme");
      var c = dmc(l.color);
      return (es ? "Hilo de algodón DMC Mouliné Spécial" : U.t("aban.hiloAlgodon")) + " nº " + l.color + (c && c.nombre ? " (" + c.nombre + ")" : "");
    }
    var h = (D().hilos || []).filter(function (x) { return x.id === l.hilo; })[0];
    return h ? (es ? h.nombre.es : U.tx(h.nombre)) + " (DMC " + h.ref + ")" : "—";
  }
  function nombreModelo(l, es) {
    var U = window.UKYDS;
    if (l.modelo === "C") {
      var m = modeloCinta(l.cintaModelo);
      return es ? "Cinta bordada" + (m ? " · " + ES(m.nombre) : "") : U.t("aban.cintaEnCarrito") + (m ? " · " + U.tx(m.nombre) : "");
    }
    if (l.modelo === "D") return es ? "Cinta bordada · Diseño personalizado" : U.t("aban.cintaEnCarrito") + " · " + U.t("aban.bTitulo");
    return es ? (l.modelo === "A" ? "Abanico · Nuestro modelo" : "Abanico · Diseño personalizado")
              : U.t("aban.enCarrito") + " · " + U.t(l.modelo === "A" ? "aban.aTitulo" : "aban.bTitulo");
  }
  function fechaLarga(iso, es) {
    var p = String(iso || "").split("-").map(Number);
    if (p.length !== 3 || !p[0]) return iso || "";
    return new Intl.DateTimeFormat(es || !window.UKYDS || window.UKYDS.idioma() !== "en" ? "es-ES" : "en-GB", { day: "numeric", month: "long", year: "numeric" }).format(new Date(p[0], p[1] - 1, p[2]));
  }

  // Detalles para mostrar en el carrito (idioma de la web)
  function detalles(l) {
    var U = window.UKYDS, s = tamano(l.tamano), d = [];
    if (!esCinta(l) && s) d.push(U.t("aban.tamano") + ": " + U.tx(s.nombre) + " · " + U.t("aban.cerrado") + " " + s.cerrado);
    d.push(U.t("aban.colorBordado") + ": " + hiloTexto(l, false));
    if (fechaEvento(l)) d.push(U.t("aban.fechaEvento") + ": " + fechaLarga(fechaEvento(l)));
    if (l.modelo === "A" || l.modelo === "C") {
      d.push(U.t("aban.bordarFecha") + ": " + U.t(bordaFecha(l) ? "aban.si" : "aban.no"));
      if (l.iniciales) d.push(U.t("aban.iniciales") + ": " + l.iniciales);
      if (l.nombres) d.push(U.t("aban.nombres") + ": " + l.nombres);
      if (l.frase) d.push(U.t("aban.frase") + ": «" + l.frase + "»");
    } else {
      if (l.idea) d.push(U.t("aban.idea") + ": " + l.idea);
      if (l.boceto) d.push(U.t("aban.bocetoCarrito").replace("{n}", l.bocetoNombre || ""));
    }
    return d;
  }

  // Texto para el correo que recibe UKYDS (siempre en español)
  function medidasCinta() {
    var c = cinta() || {};
    return [ES(c.largo) ? "largo " + ES(c.largo) : "", ES(c.ancho) ? "ancho " + ES(c.ancho) : ""].filter(Boolean).join(" · ");
  }
  function lineasBoceto(l) {
    return "   Boceto o imagen: " + (l.boceto ? (l.bocetoNombre ? "adjunto a este correo (" + l.bocetoNombre + ")" : "SÍ · la clienta lo enviará por WhatsApp o por correo") : "No") + "\n" +
           (l.enlace ? "   Enlace de inspiración: " + l.enlace + "\n" : "");
  }
  function correo(l, i) {
    var t = (i + 1) + ". " + nombreModelo(l, true);
    var fe = "   Fecha de la boda (para el plazo): " + (fechaEvento(l) ? fechaLarga(fechaEvento(l), true) : "—") + "\n";
    var bf = "   Bordar la fecha: " + (bordaFecha(l) ? "Sí" : "No") + "\n";
    if (esCinta(l)) {
      var med = medidasCinta();
      t += (med ? " (" + med + ")" : "") + "\n" + fe + "   Bordado: " + hiloTexto(l, true) + "\n";
      if (l.modelo === "C") {
        return t + bf +
          "   Iniciales o nombres: " + (l.iniciales || l.nombres ? "Iniciales: " + (l.iniciales || "—") + " · Nombres: " + (l.nombres || "—") : "No") + "\n" +
          "   Precio: " + (precio(l) != null ? eurES(precio(l)) : "a consultar");
      }
      var dd = precioDesde(l);
      return t + "   Su idea: " + (l.idea || "—") + "\n" + lineasBoceto(l) +
        "   Precio: " + (dd != null ? "desde " + eurES(dd) + ", según el diseño" : "según el diseño") + " (A CONSULTAR)";
    }
    var s = tamano(l.tamano);
    t += "\n" + fe + "   Tamaño: " + s.nombre.es + " (cerrado/largo " + s.cerrado + " · abierto/ancho aprox. " + s.abierto + ")\n" +
      "   Bordado: " + hiloTexto(l, true) + "\n";
    if (l.modelo === "A") {
      t += bf +
           "   Iniciales o nombres: " + (l.iniciales || l.nombres ? "Iniciales: " + (l.iniciales || "—") + " · Nombres: " + (l.nombres || "—") : "No") + "\n" +
           "   Frase: " + (l.frase ? "«" + l.frase + "»" : "No") + "\n" +
           "   Precio: " + eurES(s.precioA);
    } else {
      t += "   Su idea: " + (l.idea || "—") + "\n" + lineasBoceto(l) +
           "   Precio: desde " + eurES(s.precioBDesde) + ", según el diseño (A CONSULTAR)";
    }
    return t;
  }

  function totales(ls) {
    ls = ls || lineas();
    var suma = 0, aConsultar = 0;
    ls.forEach(function (l) { var p = precio(l); if (p != null) suma += p; else aConsultar++; });
    return { suma: suma, aConsultar: aConsultar };
  }
  function hayBoceto(ls) { return (ls || lineas()).some(function (l) { return esPersonalizado(l) && l.boceto; }); }

  window.UKYDS_ABAN_API = {
    CLAVE: CLAVE, lineas: lineas, anadir: anadir, quitar: quitar, vaciar: vaciar,
    tamano: tamano, precio: precio, precioDesde: precioDesde, precioTexto: precioTexto, totales: totales,
    subtitulo: subtitulo, esCinta: esCinta, esPersonalizado: esPersonalizado, cinta: cinta,
    nuevoUid: nuevoUid, guardarBoceto: guardarBoceto, leerBocetos: leerBocetos, borrarBocetos: borrarBocetos,
    modelosCinta: modelosCinta, modeloCinta: modeloCinta, precioModeloCinta: precioModeloCinta, hayBoceto: hayBoceto,
    detalles: detalles, correo: correo, nombreModelo: nombreModelo, hiloTexto: hiloTexto,
    eur: eur, esc: esc, fechaLarga: fechaLarga, fechaEvento: fechaEvento, bordaFecha: bordaFecha
  };
})();

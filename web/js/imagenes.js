/* ==========================================================
   UKYDS — Fotografías de la web
   ----------------------------------------------------------
   La web usa 12 fotografías de tu web de Framer. Deben estar
   en la carpeta  img/  con estos nombres exactos (son los que
   creó el script de descarga en tu carpeta "ukyds-imagenes").

   Si una foto no está en img/, la web la busca:
     1. en img/ukyds-imagenes/  (por si arrastraste la carpeta entera)
     2. en tu web de Framer, donde está publicada la original
   Así nunca se ve una imagen rota mientras exista alguna copia.
   Lo ideal es tenerlas todas en img/: la copia de Framer solo
   funciona mientras tu web de Framer y sus imágenes sigan activas.

   Para comprobar qué fotos faltan: abre comprobar-imagenes.html
   ========================================================== */
window.UKYDS_IMAGENES = {
  "home-01-hero-madre-hija.webp":      "https://framerusercontent.com/images/GoWWc9sdJlurTPolcBOK5ehhCyw.jpg",
  "home-02-origen-londres.webp":       "https://framerusercontent.com/images/pDzBYI3HKc9fxCZ3FxQhM7WopFY.png",
  "home-03-nina-entre-verde.webp":     "https://framerusercontent.com/images/GV8UoOmklGCPLUxzgaWhUAp2k.png",
  "home-04-vestido-blanco.webp":       "https://framerusercontent.com/images/Vlp11jvCoi6xKreNLI9ipvO8.jpg",
  "home-05-familia-blanco-negro.webp": "https://framerusercontent.com/images/pJWoCAmv2xB3sy85UWx1BKWHNqU.jpg",
  "home-06-escena-archivo.webp":       "https://framerusercontent.com/images/MzkuUHe5VDe43ZycIjUCD7Vxarg.png",
  "home-07-archivo-personal.webp":     "https://framerusercontent.com/images/ozVIlLLSimmJNQorZ4kYEyhTkis.jpg",
  "comprar-01-bebe-ninos.webp":        "https://framerusercontent.com/images/NFCBaO8LgwOk1U7rrz72VlqI.jpg",
  "comprar-02-mujer.webp":             "https://framerusercontent.com/images/7TbtPk6AZHHYXMeTfrmeBCqqGXE.jpg",
  "comprar-03-dos-formas.webp":        "https://framerusercontent.com/images/GnFuWnc6304Sp3e8tZDoVELZE.jpg",
  "comprar-04-abanicos.webp":          "https://framerusercontent.com/images/GHJ2mBMkEHx5qrRFSofM0DrCwM.jpg",
  "comprar-05-confeccion.webp":        "https://framerusercontent.com/images/5yqjlWOGdUIaDcDqWHKgM645TwY.jpg"
};

/* Si una foto no carga, prueba la siguiente copia disponible.
   Funciona también con las fotos que se añaden después (catálogo, capítulos). */
(function () {
  function nombreDe(src) {
    var limpio = String(src || "").split("?")[0].split("#")[0];
    return decodeURIComponent(limpio.substring(limpio.lastIndexOf("/") + 1));
  }
  function alternativas(nombre) {
    var lista = ["img/ukyds-imagenes/" + nombre];
    var framer = window.UKYDS_IMAGENES[nombre];
    if (framer) lista.push(framer + "?width=1600");
    return lista;
  }
  document.addEventListener("error", function (ev) {
    var img = ev.target;
    if (!img || img.tagName !== "IMG") return;
    var nombre = img.getAttribute("data-foto-nombre") || nombreDe(img.getAttribute("src"));
    if (!window.UKYDS_IMAGENES[nombre]) return; // solo las fotos conocidas de la web
    img.setAttribute("data-foto-nombre", nombre);
    var paso = Number(img.getAttribute("data-foto-intento") || 0);
    var alt = alternativas(nombre);
    if (paso < alt.length) {
      img.setAttribute("data-foto-intento", paso + 1);
      img.src = alt[paso];
    }
  }, true);
})();

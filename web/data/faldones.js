/* ==========================================================
   UKYDS — FALDONES CON PUNTO
   ----------------------------------------------------------
   Faldones confeccionados a mano: cuerpo de punto tejido a mano
   y falda de tejido antiguo. Dos apartados:
     · En stock: faldones ya hechos (se ven en el vídeo).
     · Diseña el tuyo: la clienta elige las prendas de punto a juego,
       la talla, el material y el color (las tallas, materiales y
       colores son los de «Punto hecho a mano», en data/punto.js).
   Precios en euros. No se cobra nada en la web: todo se confirma
   por correo.
   ========================================================== */
window.UKYDS_FALDONES = {
  precioDesde: 390,                                 // «Desde 390 €»
  video: "img/faldones/faldones-video.mp4",
  portadaVideo: "img/faldones/faldones-video-portada.webp",

  /* EN STOCK
     - visible: false para ocultarlo.  estado: "disponible" o "vendido".
     - precioDesde: precio «desde» de ese faldón (si falta, el general). */
  stock: [
    /* Faldón con su propio vídeo. unidades/vendidas: cuántas se hicieron y cuántas se han vendido.
       nota: texto que se muestra en la tarjeta. */
    { id: "faldon-4", visible: true, estado: "disponible", foto: "img/faldones/faldon-4.webp", video: "img/faldones/faldon-4-video.mp4",
      nombre: { es: "Faldón 4", en: "Christening gown 4" },
      material: { es: "En el vídeo: punto de lana merino 100 %", en: "In the video: 100% merino wool knit" },
      talla: { es: "1–3 meses", en: "1–3 months" },
      unidades: 2, vendidas: 1,
      nota: { es: "Hicimos dos unidades: una ya está vendida. Queda tejido para confeccionar otra, con el color y el modelo de punto que tú elijas.",
              en: "We made two: one is already sold. There is fabric left to make another, in the knit colour and stitch pattern of your choice." } },
    { id: "faldon-1", numeroVideo: 1, visible: true, estado: "vendido", foto: "img/faldones/faldon-1.webp",
      nombre: { es: "Faldón 1", en: "Christening gown 1" },
      color: { es: "Punto azul", en: "Blue knit" },
      material: { es: "Punto de lana merino 100 %", en: "100% merino wool knit" } },
    { id: "faldon-2", numeroVideo: 2, visible: true, estado: "vendido", foto: "img/faldones/faldon-2.webp",
      nombre: { es: "Faldón 2", en: "Christening gown 2" },
      color: { es: "Punto rosa", en: "Pink knit" },
      material: { es: "Punto de algodón 100 %", en: "100% cotton knit" } },
    { id: "faldon-3", numeroVideo: 3, visible: true, estado: "vendido", foto: "img/faldones/faldon-3.webp",
      nombre: { es: "Faldón 3", en: "Christening gown 3" },
      color: { es: "Punto rosa claro", en: "Pale pink knit" },
      material: { es: "Punto de algodón 100 %", en: "100% cotton knit" } }
  ],

  /* DISEÑA EL TUYO: prendas de punto a juego que se pueden añadir */
  prendas: [
    { id: "patucos", nombre: { es: "Patucos", en: "Booties" },
      opciones: [
        { id: "alto", nombre: { es: "Patuco alto", en: "High bootie" } },
        { id: "medio", nombre: { es: "Patuco medio", en: "Mid bootie" } },
        { id: "mercedita", nombre: { es: "Mercedita", en: "Mary Jane" } }
      ] },
    { id: "capota", nombre: { es: "Capota", en: "Bonnet" } },
    { id: "cubrepanal", nombre: { es: "Cubrepañal", en: "Nappy cover" } },
    { id: "jersey", nombre: { es: "Jersey", en: "Jumper" },
      opciones: [
        { id: "larga", nombre: { es: "Manga larga", en: "Long sleeves" } },
        { id: "corta", nombre: { es: "Manga corta", en: "Short sleeves" } }
      ] }
  ]
};

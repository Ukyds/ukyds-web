/* ==========================================================
   UKYDS — PUNTO HECHO A MANO (piezas tejidas bajo pedido)
   ----------------------------------------------------------
   Aquí se cambia todo lo de la sección «Punto hecho a mano»:
   modelos, tallas, materiales, colores, precios y contacto.
   No hace falta tocar ninguna página.

   MODELOS (conjuntos y piezas)
   - visible: true / false   → mostrar u ocultar el modelo.
   - precio:  PRECIO BASE del modelo (talla 1–3 meses, en algodón).
              null → se muestra «Por consultar» y no se calcula nada.

   CÁLCULO DEL PRECIO (se hace solo, en pantalla y en la solicitud)
     Conjunto:          precio base + incremento de la talla + suplemento.conjunto del material
     Prenda individual: precio base + incremento de la talla + suplemento.pieza del material
   - El incremento de cada talla está en la lista "tallas" (campo incremento).
   - El suplemento de cada material está en "materiales" (campo suplemento).
   - Un conjunto lleva UN solo suplemento por material (su precio es cerrado);
     el suplemento por prenda solo se aplica a las prendas individuales.
   - El envío nunca se incluye. No se cobra nada en la web.
   - nota:    aviso opcional que se muestra en la ficha (ej. qué incluye la foto).
   - fotos:   lista de rutas (ej. "img/punto/conjunto-1.webp").
              Vacía [] → la ficha se muestra sin foto.
   - Para añadir un modelo, copia uno, cambia su "id" (único,
     sin espacios ni tildes) y sus textos.

   COLORES (dentro de cada material)
   - numero:  número de color del fabricante (DROPS).
   - nombre:  nombre del color en español (es) y/o inglés (en).
   - FOTO DEL OVILLO (círculo de color): se busca automáticamente, en este orden:
       1. muestra: una foto tuya concreta para ese color (opcional).
       2. muestrasLocales: la foto descargada en img/colores/
          (la descarga el script descargar-muestras-colores.sh).
       3. muestrasOficiales: la foto oficial del ovillo en la carta de DROPS.
       4. Si no hay ninguna, un círculo neutro con el número.
       {n} se sustituye por el número del color (01, 02… 101).
   - hex:     color aproximado #RRGGBB (opcional, solo se usa si no hay foto).
   - estado:  "disponible"     → se puede elegir.
              "agotado"        → se ve tachado y no se puede elegir.
              "por-verificar"  → se puede elegir, avisando de que la
                                 disponibilidad del color está por confirmar.
              "oculto"         → no aparece.

   ORIGEN DE LOS DATOS DE COLOR (consultado el 14/10/2026)
   - Números de color: los que muestran las fichas de Las Tijeras Mágicas.
   - Nombres (en inglés): solo los que se pudieron leer en la carta oficial
     de DROPS (garnstudio.com). El resto quedan vacíos para completar.
   - Ningún color está marcado como disponible ni como agotado porque no
     se pudo verificar su stock: todos están "por-verificar".
   ========================================================== */

window.UKYDS_PUNTO = {
  contacto: {
    instagram: "ukyds_",   // usuario de Instagram, sin @
    whatsapp: "34610187566" // número con prefijo de país, sin espacios ni + (ej. "34600000000"). Vacío = botón desactivado.
  },

  // incremento: euros que se suman al precio base según la talla
  tallas: [
    { es: "1–3 meses", en: "1–3 months", incremento: 0 },
    { es: "3–6 meses", en: "3–6 months", incremento: 5 },
    { es: "6–9 meses", en: "6–9 months", incremento: 10 },
    { es: "9–12 meses", en: "9–12 months", incremento: 15 }
  ],

  materiales: [
    {
      id: "lana",
      nombre: { es: "Lana · DROPS Baby Merino", en: "Wool · DROPS Baby Merino" },
      composicion: { es: "100 % lana merino superwash", en: "100% superwash merino wool" },
      suplemento: { conjunto: 5, pieza: 3 },   // euros: +5 € por conjunto, +3 € por prenda individual
      referencia: "https://www.lastijerasmagicas.com/es/lanas/drops-baby-merino-3346.html",
      muestrasLocales: "img/colores/baby-merino-{n}.jpg",
      muestrasOficiales: "https://images.garnstudio.com/img/shademap/babymerino/{n}-2.jpg",
      colores: [
        { numero: "01", nombre: { es: "", en: "white" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "02", nombre: { es: "", en: "off white" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "03", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "04", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "05", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "07", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "08", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "10", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "11", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "13", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "14", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "16", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "17", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "19", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "20", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "21", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "22", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "23", nombre: { es: "", en: "light beige" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "24", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "25", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "26", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "27", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "30", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "33", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "34", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "36", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "37", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "38", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "39", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "40", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "41", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "42", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "43", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "44", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "47", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "48", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "49", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "50", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "51", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "52", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "53", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "54", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "55", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "57", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "58", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "59", nombre: { es: "", en: "wheat" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "60", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "100", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "101", nombre: { es: "", en: "berries & cream" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "102", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "103", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "104", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "105", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" }
      ]
    },
    {
      id: "algodon",
      nombre: { es: "Algodón · DROPS Safran", en: "Cotton · DROPS Safran" },
      composicion: { es: "100 % algodón egipcio", en: "100% Egyptian cotton" },
      suplemento: { conjunto: 0, pieza: 0 },   // sin suplemento
      referencia: "https://www.lastijerasmagicas.com/es/lanas/drops-safran-3347.html",
      muestrasLocales: "img/colores/safran-{n}.jpg",
      muestrasOficiales: "https://images.garnstudio.com/img/shademap/safran/{n}-2.jpg",
      colores: [
        { numero: "01", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "02", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "04", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "05", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "06", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "07", nombre: { es: "", en: "grey" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "09", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "10", nombre: { es: "", en: "vanilla cream" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "11", nombre: { es: "", en: "sunshine" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "12", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "13", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "15", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "16", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "17", nombre: { es: "", en: "white" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "18", nombre: { es: "", en: "off white" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "19", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "20", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "21", nombre: { es: "", en: "peanut" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "22", nombre: { es: "", en: "almond" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "23", nombre: { es: "", en: "deep taupe" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "28", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "30", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "31", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "50", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "51", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "56", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "57", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "58", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "59", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "60", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "62", nombre: { es: "", en: "lemon" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "63", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "64", nombre: { es: "", en: "light beige" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "65", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "66", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "67", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "68", nombre: { es: "", en: "coffee" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "70", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "71", nombre: { es: "", en: "marzipan" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "72", nombre: { es: "", en: "chalk" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "73", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "74", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "75", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "76", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "77", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" },
        { numero: "78", nombre: { es: "", en: "" }, muestra: "", hex: "", estado: "por-verificar" }
      ]
    }
  ],

  conjuntos: [
    {
      id: "conjunto-1", visible: true, precio: 140, fotos: [],
      nombre: { es: "Conjunto 1", en: "Set 1" },
      piezas: { es: "Pelele de manga larga, capota y patucos", en: "Long-sleeved romper, bonnet and booties" },
      descripcion: { es: "Un conjunto de tres piezas a juego, tejido a mano para ti.", en: "A matching three-piece set, hand-knitted for you." }
    },
    {
      id: "conjunto-2", visible: true, precio: 145, fotos: [],
      nombre: { es: "Conjunto 2", en: "Set 2" },
      piezas: { es: "Jersey de manga larga, capota, patucos y cubrepañal", en: "Long-sleeved jumper, bonnet, booties and nappy cover" },
      descripcion: { es: "Un conjunto de cuatro piezas a juego, tejido a mano para ti.", en: "A matching four-piece set, hand-knitted for you." }
    },
    {
      id: "conjunto-3", visible: true, precio: 135, fotos: [],
      nombre: { es: "Conjunto 3", en: "Set 3" },
      piezas: { es: "Pelele de manga corta, capota y patucos", en: "Short-sleeved romper, bonnet and booties" },
      descripcion: { es: "Un conjunto de tres piezas a juego, tejido a mano para ti.", en: "A matching three-piece set, hand-knitted for you." }
    },
    {
      id: "conjunto-4", visible: true, precio: 140, fotos: [],
      nombre: { es: "Conjunto 4", en: "Set 4" },
      piezas: { es: "Jersey de manga corta, cubrepañal, capota y patucos", en: "Short-sleeved jumper, nappy cover, bonnet and booties" },
      descripcion: { es: "Un conjunto de cuatro piezas a juego, tejido a mano para ti.", en: "A matching four-piece set, hand-knitted for you." }
    }
  ],

  piezas: [
    { id: "capota", visible: true, precio: 25, fotos: [], nombre: { es: "Capota", en: "Bonnet" }, descripcion: { es: "Tejida a mano, bajo pedido.", en: "Hand-knitted to order." } },
    { id: "patucos", visible: true, precio: 25, fotos: [], nombre: { es: "Patucos", en: "Booties" }, descripcion: { es: "Tejidos a mano, bajo pedido.", en: "Hand-knitted to order." } },
    { id: "jersey-manga-larga", visible: true, precio: 50, fotos: [], nombre: { es: "Jersey de manga larga", en: "Long-sleeved jumper" }, descripcion: { es: "Tejido a mano, bajo pedido.", en: "Hand-knitted to order." } },
    { id: "jersey-manga-corta", visible: true, precio: 45, fotos: [], nombre: { es: "Jersey de manga corta", en: "Short-sleeved jumper" }, descripcion: { es: "Tejido a mano, bajo pedido.", en: "Hand-knitted to order." } },
    { id: "pelele-manga-larga", visible: true, precio: 90, fotos: [], nombre: { es: "Pelele de manga larga", en: "Long-sleeved romper" }, descripcion: { es: "Tejido a mano, bajo pedido.", en: "Hand-knitted to order." } },
    { id: "pelele-manga-corta", visible: true, precio: 85, fotos: [], nombre: { es: "Pelele de manga corta", en: "Short-sleeved romper" }, descripcion: { es: "Tejido a mano, bajo pedido.", en: "Hand-knitted to order." },
      nota: { es: "La capota y los patucos de la foto se venden por separado o en el Conjunto 3.", en: "The bonnet and booties in the photo are sold separately or in Set 3." } },
    { id: "cubrepanal", visible: true, precio: 45, fotos: [], nombre: { es: "Cubrepañal", en: "Nappy cover" }, descripcion: { es: "Tejido a mano, bajo pedido.", en: "Hand-knitted to order." } }
  ]
};

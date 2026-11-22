/* ==========================================================
   UKYDS — Configuración
   ========================================================== */
window.UKYDS_CONFIG = {
  /* ENVÍO DE SOLICITUDES
     modoEnvio: "prueba" → NO envía nada. Muestra en pantalla el correo
                           que se enviaría, avisando de que es una prueba.
     modoEnvio: "real"   → envía la solicitud a infoukyds@gmail.com
                           a través de Web3Forms. Necesita la clave.
     web3formsKey: la clave que Web3Forms envía a infoukyds@gmail.com
                   al registrarte. Es pública por diseño: no es una contraseña. */
  modoEnvio: "real",
  web3formsKey: "309b1561-f98d-4c03-ae3a-cf97da3616d0",

  /* WHATSAPP de la tienda: prefijo de país y número, sin espacios ni + */
  whatsapp: "34610187566",

  /* DIRECCIÓN DE LA WEB PUBLICADA (ej. "https://ukyds.com" o
     "https://ukyds.netlify.app"), sin barra al final. Sirve para que al
     compartir una prenda en WhatsApp, Instagram o Google salga su foto,
     nombre y precio. Mientras esté vacía, se comparte el enlace normal. */
  urlWeb: "https://ukyds.netlify.app",

  /* FOTO AL COMPARTIR LA WEB (WhatsApp, Instagram, Facebook…)
     Es la imagen que sale al enviar el enlace de la web. Mide 1200 × 630.
     Para cambiarla, sustituye img/compartir.jpg por otra con el mismo nombre.
     Cada prenda sigue mostrando su propia foto al compartirla. */
  imagenCompartir: "img/compartir.jpg",

  /* IMÁGENES ADJUNTAS (boceto del abanico o de la cinta personalizados,
     imagen del diseño de punto)
     true  → la clienta adjunta el archivo en el formulario. Las solicitudes
             CON imagen se envían por FormSubmit (gratis), con el archivo
             adjunto, al correo de formsubmitEmail. Las solicitudes sin
             imagen siguen llegando por Web3Forms.
             La primera vez, FormSubmit manda un correo para ACTIVAR el
             formulario: hay que pulsar «Activate» (ver GUIA-PUBLICACION.txt).
     false → sin adjuntos: tras enviar, la web ofrece mandar la imagen
             por WhatsApp o por correo. */
  adjuntarImagenes: true,
  formsubmitEmail: "infoukyds@gmail.com",

  /* ASISTENTE «¿TE AYUDO A ELEGIR?» (burbuja en todas las páginas)
     false → (gratis) responde en el navegador con el catálogo
             publicado. Sin inteligencia artificial y sin enviar nada.
     true  → responde con inteligencia artificial (Claude) a través de
             la función functions/api/asistente.js de Cloudflare.
             Necesita la clave ANTHROPIC_API_KEY configurada en
             Cloudflare (se paga por uso). Ver GUIA-PUBLICACION.txt. */
  asistenteIA: false,

  /* QUÉ PRENDAS SE MUESTRAN AL PÚBLICO
     Por defecto solo las "disponible". Cambia a true si quieres que
     las pendientes de confirmación o las vendidas sigan visibles
     (sin poder añadirse a la selección). */
  mostrarPendientes: false,
  mostrarVendidas: true
};

/* ==========================================================
   UKYDS — VISITA NUESTRO TALLER (cita previa)
   ----------------------------------------------------------
   Aquí se cambian el horario de citas, las fechas, la dirección
   y el teléfono. No hace falta tocar ninguna página.

   - desde / hasta:  primer y último día que se pueden elegir (AAAA-MM-DD).
   - horario:        tramos por día de la semana
                     (1 lunes, 2 martes, 3 miércoles, 4 jueves, 5 viernes,
                      6 sábado, 0 domingo). Un día sin tramos no se puede elegir.
   - intervaloMinutos: cada cuánto se ofrece una hora (30 = 9:30, 10:00…).
                     La última hora de cada tramo es la que termina justo
                     al cierre (de 9:30 a 14:00 → última cita a las 13:30).
   - diasCerrados:   días concretos sin citas (festivos, vacaciones…).
                     Ejemplo: ["2026-12-08", "2026-12-25"]

   IMPORTANTE: el calendario NO sabe qué horas están ya ocupadas.
   Envía solicitudes; tú compruebas la disponibilidad y confirmas
   cada cita personalmente. Para bloquear una hora ya comprometida
   de forma automática haría falta un sistema de reservas externo.
   ========================================================== */
window.UKYDS_TALLER = {
  direccion: "Calle Grafito, 11 · 41007 Sevilla",
  mapa: "https://www.google.com/maps/search/?api=1&query=Calle%20Grafito%2011%2C%2041007%20Sevilla",
  telefono: "610 187 566",
  telefonoEnlace: "tel:610187566",

  desde: "2026-10-14",
  hasta: "2027-12-31",
  intervaloMinutos: 30,

  horario: {
    1: [["09:30", "14:00"], ["17:00", "21:00"]],  // lunes
    2: [["09:30", "14:00"]],                       // martes
    3: [["09:30", "14:00"], ["17:00", "21:00"]],  // miércoles
    4: [["09:30", "14:00"]],                       // jueves
    5: [["09:30", "14:00"]],                       // viernes
    6: [],                                         // sábado
    0: []                                          // domingo
  },

  diasCerrados: []
};

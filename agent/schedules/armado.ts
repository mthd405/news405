import { defineSchedule } from "eve/schedules";

// El armado del diario, de día cada 3 horas y de noche cada 4, a los 25 minutos (después de que se rearman los radares): el agente
// principal llama a armar_diario, que reparte el trabajo entre el editor de notas, el traductor, el
// redactor de hilos y el jefe de redacción. En esta sesión el agente principal corre con un modelo
// chico (ver agent/agent.ts): solo tiene que llamar una herramienta.
//
// Apagado hasta que se prenda a propósito: es lo único del diario que gasta modelo. Sin
// REDACCION_CON_MODELO=1 en el build, el cron queda en el 29 de febrero (no dispara hasta 2028) y no se
// abre ninguna sesión. Prenderlo o apagarlo pide un deploy nuevo.
const PRENDIDO = process.env.REDACCION_CON_MODELO === "1";

export default defineSchedule({
  // De día cada 3 horas (7:25 a 19:25), de noche cada 4 (23:25 y 3:25). La de las 7:25 deja el diario
  // listo para leerlo a la mañana (después de que se leen las fuentes a las 4:40 y la red de X hasta las 6).
  cron: PRENDIDO ? "25 3,7,10,13,16,19,23 * * *" : "25 3 29 2 *",
  timezone: "America/Argentina/Buenos_Aires",
  content: "Armado de la hora: llamá a la herramienta armar_diario una sola vez y, cuando termine, respondé con su resultado en una línea. No hagas nada más.",
});

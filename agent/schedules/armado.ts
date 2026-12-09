import { defineSchedule } from "eve/schedules";

// El armado del diario, cada hora a los 25 minutos (después de que se rearman los radares): el agente
// principal llama a armar_diario, que reparte el trabajo entre el editor de notas, el traductor, el
// redactor de hilos y el jefe de redacción. En esta sesión el agente principal corre con un modelo
// chico (ver agent/agent.ts): solo tiene que llamar una herramienta.
//
// Apagado hasta que se prenda a propósito: es lo único del diario que gasta modelo. Sin
// REDACCION_CON_MODELO=1 en el build, el cron queda en el 29 de febrero (no dispara hasta 2028) y no se
// abre ninguna sesión. Prenderlo o apagarlo pide un deploy nuevo.
const PRENDIDO = process.env.REDACCION_CON_MODELO === "1";

export default defineSchedule({
  cron: PRENDIDO ? "25 * * * *" : "25 3 29 2 *",
  timezone: "America/Argentina/Buenos_Aires",
  content: "Armado de la hora: llamá a la herramienta armar_diario una sola vez y, cuando termine, respondé con su resultado en una línea. No hagas nada más.",
});

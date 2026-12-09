import { defineSchedule } from "eve/schedules";

// El armado del diario, cada hora a los 25 minutos (después de que se rearman los radares): el agente
// principal llama a armar_diario, que reparte el trabajo entre el editor de notas, el traductor, el
// redactor de hilos y el jefe de redacción. En esta sesión el agente principal corre con un modelo
// chico (ver agent/agent.ts): solo tiene que llamar una herramienta.
export default defineSchedule({
  cron: "25 * * * *",
  timezone: "America/Argentina/Buenos_Aires",
  content: "Armado de la hora: llamá a la herramienta armar_diario una sola vez y, cuando termine, respondé con su resultado en una línea. No hagas nada más.",
});

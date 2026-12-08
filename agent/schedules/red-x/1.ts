import { defineSchedule } from "eve/schedules";

// Lee la parte 1 de 4 de la red del estudio en X (ver agent/lib/redx.ts). Sin modelo: no gasta.
// Corre tres veces por día en Buenos Aires: de madrugada (antes de la edición de las 7), al mediodía y a la tarde.
export default defineSchedule({
  cron: "0 3,11,17 * * *",
  timezone: "America/Argentina/Buenos_Aires",
  async run({ waitUntil }) {
    waitUntil(
      (async () => {
        const { leerRed } = await import("../../lib/redx");
        const { RED_X } = await import("../../lib/x");
        const parte = Math.ceil(RED_X.length / 4);
        const r = await leerRed(RED_X.slice((1 - 1) * parte, 1 * parte));
        console.log(`[news_405] red de X, parte 1: ${r.ok} cuentas leídas; fallaron ${r.mal.length}`, r.mal.join(", "));
      })(),
    );
  },
});

import { defineSchedule } from "eve/schedules";

// Guarda lo curado del día en el historial, y arma y guarda el radar de la semana y el del mes (ver radarGuardado en agent/lib/radar.ts), para que
// la portada los sirva al instante. Sin modelo: no gasta. Cada seis horas, en Buenos Aires.
export default defineSchedule({
  cron: "40 4,10,16,22 * * *",
  timezone: "America/Argentina/Buenos_Aires",
  async run({ waitUntil }) {
    waitUntil(
      (async () => {
        const { radarGuardado, guardarHistorial } = await import("../lib/radar");
        const hoy = await radarGuardado(48, true, undefined, true);
        console.log(`[news_405] historial del día: ${await guardarHistorial(hoy)} notas curadas`);
        for (const horas of [168, 720]) {
          const t = Date.now();
          const d = await radarGuardado(horas, true, undefined, true);
          console.log(`[news_405] radar de ${horas} h: ${d.notas.length} notas en ${Math.round((Date.now() - t) / 1000)} s`);
        }
      })(),
    );
  },
});

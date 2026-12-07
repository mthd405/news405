import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description:
    "Dice qué número de edición toca hoy, la fecha, cuántos links del equipo esperan, y los pendientes y temas de las últimas ediciones publicadas (para no repetir y para arrastrar lo que sigue sin confirmar).",
  inputSchema: z.object({}),
  label: { start: () => "Mirando el estado de la redacción" },
  async execute() {
    const { bandejaPendiente, leerEdicion, numerosDeEdiciones, proximoNumero, registrar } = await import(
      "../lib/redaccion"
    );
    const { hoyBA } = await import("../lib/store");
    const numero = await proximoNumero();
    const nums = (await numerosDeEdiciones()).filter((n) => n < numero).slice(-5);
    const anteriores = [];
    for (const n of nums) {
      const g = await leerEdicion(n);
      if (!g) continue;
      anteriores.push({
        numero: n,
        fecha: g.edicion.fecha,
        estado: g.estado,
        titulos: [...g.edicion.principal, ...g.edicion.breves].map((x) => `${x.kicker}: ${x.titulo.es}`),
        urls: [...g.edicion.principal, ...g.edicion.breves].flatMap((x) => x.fuentes.map((f) => f.url)),
        pendientes: g.edicion.pendientes,
      });
    }
    const borrador = await leerEdicion(numero);
    await registrar("editor", `Arranca la edición ${String(numero).padStart(3, "0")}`);
    return {
      numero,
      fecha: hoyBA(),
      hay_borrador_de_hoy: Boolean(borrador),
      links_del_equipo_esperando: (await bandejaPendiente()).length,
      ultimas_ediciones: anteriores,
      nota: "Las ediciones 000 a 004 se hicieron a mano: sus pendientes ya están en las lecciones y en el perfil editorial.",
    };
  },
});

import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";

// Publicar siempre pide el OK de una persona del equipo (botones en Telegram).
export default defineTool({
  description:
    "Publica en la web el borrador ya guardado de una edición. Siempre pide aprobación de una persona del equipo antes de correr.",
  inputSchema: z.object({ numero: z.number().int().nonnegative() }),
  approval: {
    request: always(),
    prompt: ({ input }) => `¿Publico la edición ${String(input.numero).padStart(3, "0")} de news_405?`,
  },
  label: { start: () => "Publicando la edición" },
  async execute({ numero }) {
    const { publicar, registrar } = await import("../lib/redaccion");
    const g = await publicar(numero);
    await registrar("editor", `Edición ${String(numero).padStart(3, "0")} publicada`);
    const base = process.env.DIARIO_URL?.replace(/\/$/, "") ?? "";
    return { ok: true, url: `${base}/eve/v1/diario/e/${numero}`, publicada: g.publicada };
  },
});

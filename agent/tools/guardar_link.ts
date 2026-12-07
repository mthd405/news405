import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description:
    "Guarda en la bandeja del diario un link que alguien del equipo mandó al grupo, con lo que escribió junto al link. Usala cada vez que llega un mensaje con uno o más links.",
  inputSchema: z.object({
    links: z
      .array(
        z.object({
          url: z.string().url(),
          nota: z.string().max(600).optional().describe("Lo que la persona escribió junto al link, tal cual"),
        }),
      )
      .min(1),
    quien: z.string().min(1).describe("Nombre o usuario de quien lo mandó"),
  }),
  label: { start: () => "Guardando link en la bandeja" },
  async execute({ links, quien }) {
    const { guardarLink, registrar } = await import("../lib/redaccion");
    const res = [];
    for (const l of links) {
      const r = await guardarLink({ url: l.url, nota: l.nota, quien });
      res.push({ url: l.url, ...r });
      await registrar("editor", `${quien} mandó un link`, l.url);
    }
    return { guardados: res };
  },
});

import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description:
    "Guarda una lección para el diario: una corrección o un criterio que dio el equipo ('esto es mid', 'más de diseño web y menos cripto', 'no me interesan los modelos chinos'), escrito como regla general que sirva para las próximas ediciones. Antes de guardar, revisá que no repita una lección existente.",
  inputSchema: z.object({
    regla: z.string().min(10).max(500).describe("La regla, en una o dos frases, en general y no atada a una sola nota"),
    de: z.string().min(1).describe("Quién la dio (nombre) o 'edición NNN'"),
  }),
  label: { start: () => "Anotando una lección" },
  async execute({ regla, de }) {
    const { guardarLeccion, registrar } = await import("../lib/redaccion");
    const l = await guardarLeccion(regla, de);
    await registrar("editor", "Aprendí algo nuevo", regla);
    return { guardada: l };
  },
});

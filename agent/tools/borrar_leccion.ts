import { defineTool } from "eve/tools";
import { z } from "zod";

export default defineTool({
  description: "Borra una lección por su número, solo si alguien del equipo lo pide explícitamente.",
  inputSchema: z.object({ n: z.number().int().positive() }),
  label: { start: () => "Borrando una lección" },
  async execute({ n }) {
    const { borrarLeccion, registrar } = await import("../lib/redaccion");
    const ok = await borrarLeccion(n);
    if (ok) await registrar("editor", `Borré la lección ${n}`);
    return { borrada: ok };
  },
});

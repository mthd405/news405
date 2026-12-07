import { defineTool } from "eve/tools";
import { Edicion } from "../lib/schema";

export default defineTool({
  description:
    "Guarda la edición completa como borrador (no la publica). Devuelve el link de vista previa para mandarle al equipo. Se puede llamar de nuevo para corregir el borrador las veces que haga falta.",
  inputSchema: Edicion,
  label: { start: () => "Guardando el borrador" },
  async execute(edicion) {
    const { guardarBorrador, registrar } = await import("../lib/redaccion");
    await guardarBorrador(edicion);
    const n = String(edicion.numero).padStart(3, "0");
    await registrar(
      "editor",
      `Borrador ${n} listo`,
      `${edicion.principal.length} notas, ${edicion.breves.length} breves, ${edicion.inspiracion.length} referencias`,
    );
    const base = process.env.DIARIO_URL?.replace(/\/$/, "") ?? "";
    const token = process.env.PREVIEW_TOKEN;
    return {
      ok: true,
      numero: edicion.numero,
      vista_previa: token && base ? `${base}/eve/v1/diario/borrador/${edicion.numero}?k=${token}` : "(falta DIARIO_URL o PREVIEW_TOKEN para el link)",
    };
  },
});

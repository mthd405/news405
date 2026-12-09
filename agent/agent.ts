import { defineAgent } from "eve";
import { defineDynamic } from "eve/models";

// El editor jefe de news_405. Coordina al cronista y al curador, verifica, escribe y pide el OK. El armado
// de cada 4 horas (agent/tools/armar_diario.ts) coordina a los demás: editor de notas, traductor, redactor y jefe de redacción.
export default defineAgent({
  // El armado de cada 4 horas solo llama una herramienta: corre con Haiku. Lo demás (la edición del día,
  // las conversaciones con el equipo) con Opus.
  model: defineDynamic((ctx) =>
    ctx.session.schedule?.definition === "armado" ? "anthropic/claude-haiku-5.5" : "anthropic/claude-opus-5.5",
  ),
  reasoning: "medium",
  // Sin bash ni archivos: el editor solo usa las herramientas del diario.
  defaultTools: false,
  limits: {
    // Tope de gasto por conversación (una edición diaria vive en su propia conversación).
    sessionUsage: ({ window }) => (window.costUsd ?? 0) >= Number(process.env.TOPE_USD_POR_EDICION ?? 2),
    // Las conversaciones quietas se cierran a los 3 días.
    sessionTimeoutMs: 3 * 24 * 60 * 60 * 1000,
  },
});

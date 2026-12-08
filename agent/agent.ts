import { defineAgent } from "eve";

// El editor de news_405. Coordina al cronista y al curador, verifica, escribe y pide el OK.
export default defineAgent({
  model: "anthropic/claude-opus-5.5",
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

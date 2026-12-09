import { defineAgent } from "eve";

// El editor de notas: arma cada nota curada con el formato del diario, en castellano y en inglés.
// Lo llama solo el armado (agent/tools/armar_diario.ts), por eso no aparece como herramienta.
export default defineAgent({
  description:
    "Editor de notas de news_405. Recibe una noticia con el texto leído de la fuente y la devuelve armada con el formato del diario (título, brief, hechos, involucrados), en castellano y en inglés, solo con lo que dice el texto.",
  model: process.env.EDITOR_MODELO ?? "anthropic/claude-haiku-5.5",
  reasoning: "low",
  defaultTools: false,
  tool: false,
});

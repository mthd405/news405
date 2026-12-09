import { defineAgent } from "eve";

// El traductor: pasa al inglés los datos del diario que están escritos en castellano (dueños de los
// medios, por qué una nota está en tal ciudad, las fuentes de la edición). Una sola vez por texto.
export default defineAgent({
  description:
    "Traductor de news_405. Recibe una lista de textos cortos en castellano y devuelve cada uno en inglés, en el mismo orden, sin agregar ni sacar nada.",
  model: process.env.TRADUCTOR_MODELO ?? "anthropic/claude-haiku-5.5",
  reasoning: "low",
  defaultTools: false,
  tool: false,
});

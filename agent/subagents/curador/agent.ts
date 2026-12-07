import { defineAgent } from "eve";

export default defineAgent({
  description:
    "Curador de inspiración de news_405. Lee los canales de Are.na del estudio para entender su criterio, busca referencias nuevas que se le parezcan y devuelve una selección corta con imagen, autor, link y por qué entra.",
  model: "anthropic/claude-sonnet-5.5",
  reasoning: "medium",
  defaultTools: false,
});

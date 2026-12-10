import { defineAgent } from "eve";

// El titulero: el título y la bajada de cada nota curada que el editor todavía no armó, en castellano y en
// inglés. Así todo lo que se ve en la portada está en el idioma del lector, aunque la nota no esté editada.
export default defineAgent({
  description:
    "Titulero de news_405. Recibe una lista numerada de títulos y bajadas de noticias, en cualquier idioma, y devuelve cada una en castellano rioplatense y en inglés, sin agregar ni sacar datos.",
  model: process.env.TITULERO_MODELO ?? "anthropic/claude-haiku-5.5",
  reasoning: "low",
  defaultTools: false,
  tool: false,
});

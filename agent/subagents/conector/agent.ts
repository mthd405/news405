import { defineAgent } from "eve";

// El conector: lee las noticias curadas del mes y encuentra las que están conectadas entre sí (la misma
// empresa, la misma persona, el mismo evento, la misma demanda, la misma movida del mercado), y ubica
// en el mapa las que no tienen ciudad. Lo que encuentra se suma a los hilos de la página.
export default defineAgent({
  description:
    "Conector de news_405. Recibe una lista numerada de noticias curadas y devuelve los grupos de noticias conectadas entre sí (con un nombre corto en castellano y en inglés) y la ciudad de las noticias que no tienen lugar.",
  model: process.env.CONECTOR_MODELO ?? "anthropic/claude-haiku-5.5",
  reasoning: "low",
  defaultTools: false,
  tool: false,
});

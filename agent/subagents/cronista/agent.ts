import { defineAgent } from "eve";

export default defineAgent({
  description:
    "Cronista de news_405. Barre las fuentes fijas gratis y los links que mandó el equipo, busca cruces entre anuncios, va a la fuente primaria y devuelve candidatos a nota con los datos verificados. Pasale el número de edición, la fecha, los temas de las últimas ediciones y cualquier pedido del equipo.",
  model: "anthropic/claude-sonnet-5.5",
  reasoning: "medium",
  defaultTools: false,
});

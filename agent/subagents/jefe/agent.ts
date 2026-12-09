import { defineAgent } from "eve";

// El jefe de redacción: ordena el recorte del día. Es la decisión que más criterio pide y corre pocas
// veces con poco texto, por eso usa un modelo más capaz que el resto.
export default defineAgent({
  description:
    "Jefe de redacción de news_405. Recibe las notas candidatas al recorte del día, ya editadas, y decide el orden: qué va arriba, qué baja porque no tiene qué contar y que no se repitan temas.",
  model: process.env.JEFE_MODELO ?? "anthropic/claude-sonnet-5.5",
  reasoning: "medium",
  defaultTools: false,
  tool: false,
});

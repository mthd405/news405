import { defineAgent } from "eve";

// El redactor de hilos: escribe el título y el artículo de cada hilo (noticias distintas que están
// conectadas), en castellano y en inglés.
export default defineAgent({
  description:
    "Redactor de hilos de news_405. Recibe las notas de un hilo y escribe un título y un artículo corto que cuenta qué pasó, en orden, en castellano y en inglés, solo con hechos.",
  model: process.env.HILOS_MODELO ?? "anthropic/claude-haiku-5.5",
  reasoning: "low",
  defaultTools: false,
  tool: false,
});

import { defineAgent } from "eve";

// El buscador: para una nota curada cuyo medio no deja leer la página (403, muro) o que trae tres
// renglones, busca en la web la fuente original (el comunicado, el blog o el changelog oficial) o la
// misma noticia en otro medio. Devuelve links; el código los lee como cualquier otra página y, si alguno
// se puede leer, la nota se arma con ese texto. Lo llama solo el armado (agent/tools/armar_diario.ts).
export default defineAgent({
  description:
    "Buscador de news_405. Recibe una noticia que no se pudo leer y devuelve links a la fuente original o a la misma noticia en otros medios.",
  model: process.env.BUSCADOR_MODELO ?? "anthropic/claude-haiku-5.5",
  reasoning: "low",
  defaultTools: false,
  tool: false,
});

// El agente editor: toma cada nota curada con el texto que se leyó de la fuente y la deja armada igual
// que todas, en castellano y en inglés: título que dice el hecho, brief de dos o tres párrafos, de cuatro
// a ocho hechos (menos si la nota es corta) y quiénes están involucrados. Solo lo que dice el texto de
// la fuente: no agrega datos, no opina, no pronostica. Si no hay modelo, queda el brief textual de
// lib/resumen.ts, en el idioma original.
//
// Se activa con EDITOR_CON_MODELO=1 y usa un modelo chico (EDITOR_MODELO). El tope es la cantidad de
// notas que edita por corrida (EDITOR_POR_CORRIDA); lo editado se guarda por URL y no se vuelve a pagar.

import type { Dueno } from "./duenos";

export interface Editada {
  titulo: string;
  brief: string[];
  hechos: string[];
  involucrados: Array<{ nombre: string; rol: string }>;
}
export interface NotaEditada {
  firma: string; // cambia si cambia el texto leído: entonces se vuelve a editar
  fecha: string;
  es: Editada;
  en: Editada;
}

// Lo que necesita de cada nota (la interfaz Nota completa vive en radar.ts).
export interface ParaEditar {
  url: string;
  titulo: string;
  fuente: string;
  brief_de?: string;
  abstract?: string;
  puntos?: string[];
  fecha?: string;
}

const CLAVE = "editor/notas-v1.json";
const CLAVE_DUENOS = "editor/duenos-en-v1.json";

function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}

export const editorActivo = () => process.env.EDITOR_CON_MODELO === "1";

// Devuelve lo editado para cada URL: lo guardado siempre; lo nuevo, solo si el editor está activo.
// `textos` es el texto leído de cada nota (los párrafos de la fuente original).
export async function editarNotas(notas: ParaEditar[], textos: Map<string, string[]>): Promise<Record<string, NotaEditada>> {
  const { leerJSON, escribirJSON } = await import("./store");
  const guardadas = (await leerJSON<Record<string, NotaEditada>>(CLAVE).catch(() => null)) ?? {};
  const out: Record<string, NotaEditada> = {};
  const pendientes: Array<{ n: ParaEditar; firma: string; texto: string[] }> = [];
  for (const n of notas) {
    const texto = textos.get(n.url) ?? [];
    const firma = hash(n.titulo + "\n" + (n.abstract ?? "") + "\n" + texto.join("\n"));
    const g = guardadas[n.url];
    if (g) out[n.url] = g;
    // Sin texto leído y sin brief no hay de dónde editar: queda como está.
    if ((!g || g.firma !== firma) && (texto.length || n.abstract)) pendientes.push({ n, firma, texto });
  }
  if (!editorActivo() || !pendientes.length) return out;

  const tope = Number(process.env.EDITOR_POR_CORRIDA ?? 40);
  const nuevas: Record<string, NotaEditada> = {};
  const cola = pendientes.slice(0, tope);
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(6, cola.length) }, async () => {
      while (i < cola.length) {
        const p = cola[i++];
        try {
          const r = await editarUna(p.n, p.texto);
          nuevas[p.n.url] = { firma: p.firma, fecha: new Date().toISOString(), ...r };
        } catch (e) {
          console.error(`[news_405] el editor no pudo con ${p.n.url}`, e);
        }
      }
    }),
  );
  Object.assign(out, nuevas);
  if (Object.keys(nuevas).length) {
    // Se relee antes de escribir: otro período pudo haber guardado en el medio. Lo de más de 40 días se va.
    const previas = (await leerJSON<Record<string, NotaEditada>>(CLAVE).catch(() => null)) ?? guardadas;
    const limite = Date.now() - 40 * 864e5;
    const todo = Object.fromEntries(Object.entries({ ...previas, ...nuevas }).filter(([, v]) => Date.parse(v.fecha) > limite));
    await escribirJSON(CLAVE, todo).catch((e) => console.error("[news_405] no se pudo guardar lo editado", e));
  }
  return out;
}

async function editarUna(n: ParaEditar, texto: string[]): Promise<{ es: Editada; en: Editada }> {
  const { generateText, Output } = await import("ai");
  const { z } = await import("zod");
  const fuente = n.brief_de ?? n.fuente.replace(/^X /, "");
  const cuerpo = (texto.length ? texto : [n.abstract ?? ""]).join("\n\n").slice(0, 9000);
  const largo = cuerpo.length;
  const hechos = largo > 5000 ? "de 6 a 8" : largo > 2500 ? "de 4 a 6" : largo > 900 ? "4" : "de 2 a 4";
  const version = z.object({
    titulo: z.string(),
    brief: z.array(z.string()).min(1).max(3),
    hechos: z.array(z.string()).min(1).max(8),
    involucrados: z.array(z.object({ nombre: z.string(), rol: z.string() })).max(5),
  });
  const { output } = await generateText({
    model: process.env.EDITOR_MODELO ?? "anthropic/claude-haiku-5.5",
    output: Output.object({ schema: z.object({ es: version, en: version }) }),
    system:
      "Sos el editor de news_405, el diario del estudio mthd_405 (diseño, dirección de arte y desarrollo web, Buenos Aires). " +
      "Te pasan una noticia: su título y el texto que se leyó de la fuente. La dejás armada con el formato del diario, en castellano y en inglés. " +
      "Regla de oro: solo lo que dice el texto. No agregues datos, contexto ni nombres que no estén ahí. Nada de opinión, adjetivos de valor, pronósticos ni futurología. " +
      "Cifras, fechas, nombres y lugares tal cual. Si el texto atribuye algo a alguien, decilo (\"según la empresa\"). " +
      "Castellano rioplatense neutro (sin voseo marcado), frases cortas, sin muletillas; inglés claro y directo. " +
      "El título: una frase que dice el hecho (quién hizo qué), sin dos puntos ni signos de pregunta, hasta 16 palabras. " +
      "El brief: dos párrafos, tres solo si el texto da para más; cada párrafo de 2 a 3 frases. El primero dice qué pasó; el segundo, cómo o con qué detalles. " +
      "Los hechos: frases sueltas que se entienden solas, cada una con un dato concreto que no esté ya dicho en el brief. " +
      "Involucrados: las empresas, instituciones o personas que hacen algo en la noticia, con su rol en pocas palabras (\"lanzó el modelo\", \"lideró la ronda\"). " +
      "No incluyas al medio que publica la nota salvo que sea parte de la noticia.",
    prompt:
      `Medio: ${n.fuente}. Fuente del texto: ${fuente}.\nTítulo original: ${n.titulo}\n` +
      `Escribí ${hechos} hechos (menos si el texto no tiene tantos datos).\n\nTexto:\n\n${cuerpo}`,
    maxOutputTokens: 3000,
  });
  return output;
}

// Los datos de quién publica cada medio están escritos en castellano: el editor los pasa al inglés una
// vez (y otra vez solo si cambian).
export async function duenosEnIngles(duenos: Record<string, Dueno>): Promise<Record<string, Dueno> | undefined> {
  const { leerJSON, escribirJSON } = await import("./store");
  const firma = hash(JSON.stringify(duenos));
  const g = await leerJSON<{ firma: string; duenos: Record<string, Dueno> }>(CLAVE_DUENOS).catch(() => null);
  if (g?.firma === firma) return g.duenos;
  if (!editorActivo()) return g?.duenos;
  try {
    const { generateText, Output } = await import("ai");
    const { z } = await import("zod");
    const campos = Object.fromEntries(Object.entries(duenos).map(([k, d]) => [k, { dueno: d.dueno, tipo: d.tipo, financiamiento: d.financiamiento, interes: d.interes, sede: d.sede }]));
    const fila = z.object({ dueno: z.string(), tipo: z.string(), financiamiento: z.string(), interes: z.string(), sede: z.string() });
    const { output } = await generateText({
      model: process.env.EDITOR_MODELO ?? "anthropic/claude-haiku-5.5",
      output: Output.object({ schema: z.object({ filas: z.array(z.object({ medio: z.string(), en: fila })) }) }),
      system: "Traducís al inglés, tal cual, datos sobre quién es dueño de cada medio. No agregues ni saques nada. Los nombres propios quedan igual; las ciudades, con su nombre en inglés. Un campo vacío queda vacío.",
      prompt: JSON.stringify(campos),
      maxOutputTokens: 12000,
    });
    const en: Record<string, Dueno> = {};
    for (const f of output.filas) if (duenos[f.medio]) en[f.medio] = { ...duenos[f.medio], ...f.en, tipo: f.en.tipo as Dueno["tipo"] };
    await escribirJSON(CLAVE_DUENOS, { firma, duenos: en }).catch(() => undefined);
    return en;
  } catch (e) {
    console.error("[news_405] el editor no pudo traducir los dueños", e);
    return g?.duenos;
  }
}

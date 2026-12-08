// Herramientas compartidas. Cada agente (editor, cronista, curador) tiene su propia carpeta tools/
// y re-exporta de acá las que usa: los subagentes de eve no heredan las del editor.

import { defineTool } from "eve/tools";
import { z } from "zod";
import type { Actividad } from "./redaccion";

type Quien = Actividad["quien"];

async function log(quien: Quien, que: string, detalle?: string) {
  const { registrar } = await import("./redaccion");
  await registrar(quien, que, detalle);
}

export const leerFuentes = (quien: Quien) =>
  defineTool({
    description:
      "Barre las fuentes fijas gratis del diario (releases de GitHub, changelogs y newsrooms por RSS, medios de diseño, arte, cultura, cripto y tecnología del mundo, Hacker News, Bluesky). Ya pasa el filtro anti slop (saca listas, patrocinado, opinión, merch, marketing, versiones alfa) y devuelve: los items que quedan, los temas calientes (lo que levantan dos o más fuentes distintas, con quién lo publicó primero) y el ranking de quién llega antes. Filtrá por tema para gastar menos.",
    inputSchema: z.object({
      horas: z.number().int().min(6).max(168).default(30).describe("Ventana hacia atrás, en horas"),
      temas: z
        .array(z.enum(["ia", "dev", "diseño", "arte", "cripto", "cultura", "mundo", "local"]))
        .optional()
        .describe("Vacío = todos"),
    }),
    label: { start: () => "Barriendo fuentes" },
    async execute({ horas, temas }) {
      const { leerTodo } = await import("./lectores");
      await log(quien, "Barriendo las fuentes fijas", temas?.length ? `temas: ${temas.join(", ")}` : "todos los temas");
      const { filtrar } = await import("./antislop");
      const { cruzar } = await import("./cruces");
      const r = await leerTodo({ horas, temas });
      const f = filtrar(r.items);
      const c = cruzar(f.pasan);
      await log(
        quien,
        `Leí ${r.items.length} items, el filtro anti slop sacó ${f.descartes.length}`,
        [
          c.temas.length ? `temas calientes: ${c.temas.slice(0, 4).map((t) => t.etiqueta).join(" / ")}` : "",
          r.errores.length ? `fallaron: ${r.errores.map((e) => e.fuente).join(", ")}` : "",
        ]
          .filter(Boolean)
          .join(" · ") || undefined,
      );
      return {
        total: r.items.length,
        temas_calientes: c.temas.slice(0, 15).map(({ items, ...t }) => ({ ...t, items: items.slice(0, 6) })),
        quien_llega_primero: c.primeros,
        items: f.pasan.slice(0, 140),
        descartados_por_el_filtro: f.porMotivo,
        fuentes_que_fallaron: r.errores,
      };
    },
  });

export const leerPagina = (quien: Quien) =>
  defineTool({
    description:
      "Abre una URL pública y devuelve su título y texto (recortado). Usala para ir a la fuente primaria antes de afirmar un dato, o para leer un link que mandó el equipo.",
    inputSchema: z.object({ url: z.string().url() }),
    label: { start: () => "Leyendo una página" },
    async execute({ url }) {
      const { leerPagina: leer } = await import("./lectores");
      await log(quien, "Abriendo fuente", url);
      try {
        return await leer(url);
      } catch (e) {
        return { url, error: `No se pudo leer: ${String((e as Error).message ?? e).slice(0, 160)}` };
      }
    },
  });

export const leerBluesky = (quien: Quien) =>
  defineTool({
    description: "Lee los últimos posteos públicos de una cuenta de Bluesky (sin login).",
    inputSchema: z.object({ handle: z.string().min(3).describe("ej. fulano.bsky.social"), horas: z.number().int().max(336).default(72) }),
    label: { start: () => "Leyendo Bluesky" },
    async execute({ handle, horas }) {
      const { blueskyFeed } = await import("./lectores");
      await log(quien, "Mirando Bluesky", handle);
      try {
        return { items: await blueskyFeed(handle, horas) };
      } catch (e) {
        return { error: String((e as Error).message ?? e).slice(0, 160) };
      }
    },
  });

export const leerBandeja = (quien: Quien) =>
  defineTool({
    description:
      "Devuelve los links que el equipo mandó al grupo de Telegram y todavía no salieron en ninguna edición, con quién los mandó y qué escribió. Es la señal más fuerte de qué le interesa al estudio.",
    inputSchema: z.object({}),
    label: { start: () => "Revisando lo que mandó el equipo" },
    async execute() {
      const { bandejaPendiente } = await import("./redaccion");
      const b = await bandejaPendiente();
      await log(quien, "Revisando lo que mandó el equipo", `${b.length} links pendientes`);
      return { links: b };
    },
  });

export const leerLecciones = (quien: Quien) =>
  defineTool({
    description:
      "Devuelve las lecciones del diario: correcciones y criterios que el equipo fue dando. Leelas siempre antes de elegir o escribir.",
    inputSchema: z.object({}),
    label: { start: () => "Repasando lecciones" },
    async execute() {
      const { lecciones } = await import("./redaccion");
      const l = await lecciones();
      await log(quien, "Repasando lecciones", `${l.length} lecciones`);
      return { lecciones: l };
    },
  });

export const arenaCanalesEstudio = (quien: Quien) =>
  defineTool({
    description:
      "Lista los canales de Are.na del estudio (mthd-405), incluidos los privados si hay token, ordenados por actividad reciente.",
    inputSchema: z.object({}),
    label: { start: () => "Abriendo el Are.na del estudio" },
    async execute() {
      const { canalesDelEstudio } = await import("./arena");
      await log(quien, "Abriendo el Are.na del estudio");
      try {
        return { canales: await canalesDelEstudio() };
      } catch (e) {
        return { error: String((e as Error).message ?? e) };
      }
    },
  });

export const arenaCanal = (quien: Quien) =>
  defineTool({
    description: "Devuelve los bloques más recientes de un canal de Are.na (título, imagen, fuente, link).",
    inputSchema: z.object({ slug: z.string().min(1), cantidad: z.number().int().min(5).max(100).default(40) }),
    label: { start: () => "Leyendo un canal de Are.na" },
    async execute({ slug, cantidad }) {
      const { bloquesDeCanal } = await import("./arena");
      await log(quien, "Leyendo canal de Are.na", slug);
      try {
        return { bloques: await bloquesDeCanal(slug, cantidad) };
      } catch (e) {
        return { error: String((e as Error).message ?? e) };
      }
    },
  });

export const arenaBuscar = (quien: Quien) =>
  defineTool({
    description: "Busca bloques públicos en todo Are.na. Usá términos concretos de estética o técnica.",
    inputSchema: z.object({ consulta: z.string().min(2), cantidad: z.number().int().min(5).max(50).default(30) }),
    label: { start: () => "Buscando en Are.na" },
    async execute({ consulta, cantidad }) {
      const { buscarArena } = await import("./arena");
      await log(quien, "Buscando en Are.na", consulta);
      try {
        return { bloques: await buscarArena(consulta, cantidad) };
      } catch (e) {
        return { error: String((e as Error).message ?? e) };
      }
    },
  });

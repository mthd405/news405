// Lectores de fuentes gratis: RSS/Atom, releases de GitHub, Hacker News, Reddit, Bluesky.
// Cada lector devuelve items compactos y nunca tira: si una fuente falla, lo anota en `errores`.

import { BLUESKY, FEEDS, REPOS, SUBREDDITS, type Tema } from "./fuentes";

export interface Item {
  fuente: string;
  tema: Tema | "varios";
  titulo: string;
  url: string;
  fecha?: string; // ISO
  resumen?: string;
  puntaje?: number; // votos, puntos o peso de la fuente
  primaria?: boolean;
}

export interface Lectura {
  items: Item[];
  errores: Array<{ fuente: string; error: string }>;
}

const UA = "news_405/1.0 (diario del estudio mthd_405; https://mthd405.xyz)";

async function traer(url: string, ms = 12000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, {
      headers: { "user-agent": UA, accept: "*/*" },
      signal: ctrl.signal,
      redirect: "follow",
    });
  } finally {
    clearTimeout(t);
  }
}

export function limpiar(texto: unknown, max = 280): string {
  const s = String(texto ?? "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

function texto(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "string") return v;
  if (typeof v === "number") return String(v);
  if (typeof v === "object" && "#text" in (v as Record<string, unknown>)) {
    return String((v as Record<string, unknown>)["#text"]);
  }
  return "";
}

function linkAtom(link: unknown): string {
  const arr = Array.isArray(link) ? link : [link];
  for (const l of arr) {
    if (typeof l === "string") return l;
    if (l && typeof l === "object") {
      const o = l as Record<string, string>;
      if (!o["@_rel"] || o["@_rel"] === "alternate") return o["@_href"] ?? "";
    }
  }
  return "";
}

// RSS 2.0 y Atom.
export async function leerFeed(
  nombre: string,
  url: string,
  tema: Item["tema"],
  opciones: { desde: Date; max?: number; puntaje?: number; primaria?: boolean },
): Promise<Item[]> {
  const res = await traer(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const xml = await res.text();
  const { XMLParser } = await import("fast-xml-parser");
  const p = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });
  const doc = p.parse(xml);
  const crudos: unknown[] = doc?.rss?.channel?.item ?? doc?.feed?.entry ?? doc?.["rdf:RDF"]?.item ?? [];
  const lista = Array.isArray(crudos) ? crudos : [crudos];
  const items: Item[] = [];
  for (const r of lista) {
    const e = r as Record<string, unknown>;
    const fechaTxt = texto(e.pubDate ?? e.published ?? e.updated ?? e["dc:date"]);
    const fecha = fechaTxt ? new Date(fechaTxt) : undefined;
    if (fecha && !Number.isNaN(fecha.getTime()) && fecha < opciones.desde) continue;
    const link = texto(e.link) || linkAtom(e.link) || texto(e.guid);
    items.push({
      fuente: nombre,
      tema,
      titulo: limpiar(texto(e.title), 200),
      url: link,
      fecha: fecha && !Number.isNaN(fecha.getTime()) ? fecha.toISOString() : undefined,
      resumen: limpiar(texto(e.description) || texto(e.summary) || texto(e.content) || texto(e["content:encoded"])),
      puntaje: opciones.puntaje,
      primaria: opciones.primaria,
    });
    if (items.length >= (opciones.max ?? 15)) break;
  }
  return items;
}

async function hackerNews(desde: Date): Promise<Item[]> {
  const ts = Math.floor(desde.getTime() / 1000);
  const url = `https://hn.algolia.com/api/v1/search?tags=story&numericFilters=created_at_i>${ts},points>120&hitsPerPage=40`;
  const res = await traer(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    hits: Array<{ title: string; url?: string; objectID: string; points: number; created_at: string; num_comments: number }>;
  };
  return data.hits.map((h) => ({
    fuente: "Hacker News",
    tema: "varios" as const,
    titulo: h.title,
    url: h.url || `https://news.ycombinator.com/item?id=${h.objectID}`,
    fecha: h.created_at,
    resumen: `${h.points} puntos, ${h.num_comments} comentarios. Discusión: https://news.ycombinator.com/item?id=${h.objectID}`,
    puntaje: h.points,
  }));
}

async function blueskyAutor(handle: string, tema: Tema, desde: Date): Promise<Item[]> {
  const url = `https://public.api.bsky.app/xrpc/app.bsky.feed.getAuthorFeed?actor=${encodeURIComponent(handle)}&limit=30&filter=posts_no_replies`;
  const res = await traer(url);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as {
    feed: Array<{
      post: {
        uri: string;
        record: { text?: string; createdAt?: string };
        embed?: { external?: { uri?: string; title?: string } };
        likeCount?: number;
        repostCount?: number;
      };
    }>;
  };
  const items: Item[] = [];
  for (const { post } of data.feed) {
    const fecha = post.record.createdAt ? new Date(post.record.createdAt) : undefined;
    if (fecha && fecha < desde) continue;
    const rkey = post.uri.split("/").pop();
    items.push({
      fuente: `Bluesky @${handle}`,
      tema,
      titulo: limpiar(post.embed?.external?.title || post.record.text, 200),
      url: post.embed?.external?.uri || `https://bsky.app/profile/${handle}/post/${rkey}`,
      fecha: fecha?.toISOString(),
      resumen: limpiar(post.record.text),
      puntaje: (post.likeCount ?? 0) + 2 * (post.repostCount ?? 0),
    });
  }
  return items;
}

export async function leerTodo(opciones: { horas: number; temas?: Tema[] }): Promise<Lectura> {
  const desde = new Date(Date.now() - opciones.horas * 3600 * 1000);
  const quiere = (t: Item["tema"]) => !opciones.temas?.length || t === "varios" || opciones.temas.includes(t as Tema);
  const tareas: Array<{ fuente: string; correr: () => Promise<Item[]> }> = [];

  for (const r of REPOS) {
    if (!quiere(r.tema)) continue;
    tareas.push({
      fuente: `GitHub ${r.repo}`,
      correr: () =>
        leerFeed(`GitHub ${r.repo}`, `https://github.com/${r.repo}/releases.atom`, r.tema, {
          desde,
          max: 5,
          puntaje: r.peso,
          primaria: true,
        }),
    });
  }
  for (const f of FEEDS) {
    if (!quiere(f.tema)) continue;
    tareas.push({
      fuente: f.nombre,
      correr: () => leerFeed(f.nombre, f.url, f.tema, { desde, max: 10, puntaje: f.peso, primaria: f.primaria }),
    });
  }
  for (const s of SUBREDDITS) {
    if (!quiere(s.tema)) continue;
    tareas.push({
      fuente: `r/${s.sub}`,
      correr: () => leerFeed(`r/${s.sub}`, `https://www.reddit.com/r/${s.sub}/top/.rss?t=day`, s.tema, { desde, max: 8 }),
    });
  }
  for (const b of BLUESKY) {
    if (!quiere(b.tema)) continue;
    tareas.push({ fuente: `Bluesky @${b.handle}`, correr: () => blueskyAutor(b.handle, b.tema, desde) });
  }
  tareas.push({ fuente: "Hacker News", correr: () => hackerNews(desde) });

  const resultados = await Promise.allSettled(tareas.map((t) => t.correr()));
  const items: Item[] = [];
  const errores: Lectura["errores"] = [];
  resultados.forEach((r, i) => {
    if (r.status === "fulfilled") items.push(...r.value.filter((x) => x.url && x.titulo));
    else errores.push({ fuente: tareas[i].fuente, error: String(r.reason?.message ?? r.reason).slice(0, 120) });
  });
  items.sort((a, b) => (b.fecha ?? "").localeCompare(a.fecha ?? ""));
  return { items, errores };
}

// Lee una página y devuelve texto plano recortado, con título y fecha si aparecen.
export async function leerPagina(url: string, max = 9000): Promise<{ url: string; titulo: string; texto: string; status: number }> {
  const res = await traer(url, 15000);
  const tipo = res.headers.get("content-type") ?? "";
  const crudo = await res.text();
  if (tipo.includes("json")) return { url: res.url, titulo: "", texto: crudo.slice(0, max), status: res.status };
  const titulo = limpiar(crudo.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "", 200);
  const cuerpo = crudo.match(/<(article|main)[\s\S]*?<\/\1>/i)?.[0] ?? crudo;
  return { url: res.url, titulo, texto: limpiar(cuerpo, max), status: res.status };
}

export async function blueskyFeed(handle: string, horas = 72) {
  return blueskyAutor(handle.replace(/^@/, ""), "ia", new Date(Date.now() - horas * 3600 * 1000));
}

// Lectores de fuentes gratis: RSS/Atom, releases de GitHub, Hacker News, Bluesky.
// Cada lector devuelve items compactos y nunca tira: si una fuente falla, lo anota en `errores`.

import { BLUESKY, FEEDS, REPOS, type Tema } from "./fuentes";

export interface Item {
  fuente: string;
  tema: Tema;
  titulo: string;
  url: string;
  fecha?: string; // ISO
  resumen?: string;
  puntaje?: number; // votos o puntos (Hacker News, Bluesky)
  primaria?: boolean;
  imagen?: string; // la imagen que trae el feed (o la og:image de la nota, si se buscó)
  imagenDe?: string; // si la imagen es pobre (el primer cuadro de un video), dónde buscar una mejor: el link del post
  under?: boolean; // lo marca quien lo lee (X); si falta, decide la curaduría por la fuente
  quien?: string; // quién lo publica, cuando la fuente es una persona o una cuenta (X)
  donde?: string; // dónde dice estar quien lo publica (la ubicación de la cuenta de X)
  ecos?: string[]; // cuentas de la red del estudio que lo levantaron
  cuerpo?: string[]; // la nota en párrafos, si el feed la trae entera: sirve cuando el sitio no deja leer la página (no va al historial)
}

export interface Lectura {
  items: Item[];
  errores: Array<{ fuente: string; error: string }>;
}

const UA = "news_405/1.0 (diario del estudio mthd_405; https://mthd405.xyz)";

// El tope de tiempo cubre también leer el cuerpo (res.text / res.json): un feed que gotea no traba
// la corrida entera.
async function traer(url: string, ms = 12000): Promise<Response> {
  return fetch(url, {
    headers: { "user-agent": UA, accept: "*/*" },
    signal: AbortSignal.timeout(ms),
    redirect: "follow",
  });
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
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&rsquo;/g, "’")
    .replace(/&lsquo;/g, "‘")
    .replace(/&ldquo;/g, "“")
    .replace(/&rdquo;/g, "”")
    .replace(/&mdash;/g, "—")
    .replace(/&ndash;/g, "–")
    .replace(/&hellip;/g, "…")
    // Letras con tilde o acento escritas como entidad (&eacute;, &egrave;, &ntilde;).
    .replace(/&([a-zA-Z])(acute|grave|circ|uml|tilde|cedil);/g, (_, l, m) => (l + ({ acute: "\u0301", grave: "\u0300", circ: "\u0302", uml: "\u0308", tilde: "\u0303", cedil: "\u0327" } as Record<string, string>)[m]).normalize("NFC"))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, " ")
    .trim();
  return s.length > max ? s.slice(0, max - 1) + "…" : s;
}

// "Google's image model", "Cora by Canva": un lanzamiento de una empresa grande. Un plugin para Figma no.
const GRANDES = /\b(by (google|canva|adobe|openai|anthropic|meta|apple|microsoft|nvidia|amazon|vercel|figma)|(google|canva|adobe|openai|anthropic|meta|apple|microsoft|nvidia|amazon|vercel)['’]s)\b/i;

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

// La imagen de un item de RSS/Atom: media:content, media:thumbnail, enclosure o la primera <img> del cuerpo.
function urlsDe(v: unknown): string[] {
  const arr = Array.isArray(v) ? v : v ? [v] : [];
  const out: string[] = [];
  for (const x of arr) {
    if (!x || typeof x !== "object") continue;
    const o = x as Record<string, unknown>;
    const tipo = String(o["@_type"] ?? o["@_medium"] ?? "image");
    if (typeof o["@_url"] === "string" && /image|jpe?g|png|webp/i.test(tipo)) out.push(o["@_url"]);
    if (o["media:thumbnail"]) out.push(...urlsDe(o["media:thumbnail"]));
    if (o["media:content"]) out.push(...urlsDe(o["media:content"]));
  }
  return out;
}

// Una URL sacada de un atributo HTML: los CMS escapan el "&" de distintas formas (&amp;, &#038;, &#x26;).
export function urlDeAtributo(u: string): string {
  return u.replace(/&(amp|#0*38|#x0*26);/gi, "&");
}

export function imagenDe(e: Record<string, unknown>): string | undefined {
  const candidatos = [
    ...urlsDe(e["media:content"]),
    ...urlsDe(e["media:group"]),
    ...urlsDe(e["media:thumbnail"]),
    ...urlsDe(e.enclosure),
  ];
  for (const campo of ["content:encoded", "content", "description", "summary"]) {
    const m = texto(e[campo]).match(/<img[^>]+src=["']([^"']+)["']/i);
    if (m) candidatos.push(m[1]);
  }
  return candidatos.map(urlDeAtributo).find((u) => /^https:\/\//.test(u) && !/(feedburner|pixel|tracking|gravatar|emoji|\.gif(\?|$))/i.test(u));
}

// Bajadas de RSS: se sacan las colas que agregan los CMS ("The post X appeared first on Y", "Read more").
function bajada(e: Record<string, unknown>): string {
  const crudo = texto(e.description) || texto(e.summary) || texto(e.content) || texto(e["content:encoded"]);
  return limpiar(
    crudo
      .replace(/<p>\s*The post[\s\S]*?appeared first on[\s\S]*?<\/p>/i, " ")
      .replace(/The post .{0,300}? appeared first on .{0,80}?\.?\s*$/i, " ")
      .replace(/(Read more|Continue reading|Leer más)[\s\S]{0,40}$/i, " "),
  );
}

// Muchos feeds traen la nota entera o sus primeros párrafos (content:encoded; algunos, como Artsy, en
// description). Son los
// párrafos que publica el propio medio: sirven cuando el sitio no deja leer la página.
function cuerpoDe(e: Record<string, unknown>): string[] | undefined {
  const html = [e["content:encoded"], e.content, e.description, e.summary].map(texto).find((h) => h.length >= 500) ?? "";
  if (html.length < 500) return undefined;
  const parrafos = [...html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)]
    // El epígrafe de una obra (título, año<br>artista<br>galería) no es texto de la nota.
    .filter((m) => !(/<br\s*\/?>/i.test(m[1]) && !/[.!?…"”]\s*$/.test(limpiar(m[1], 1500))))
    // Lo que va pegado abajo de una imagen también es un epígrafe.
    .filter((m) => !/<img\b[^>]*>(\s|<\/?(?!p\b)[a-z][^>]*>)*$/i.test(html.slice(Math.max(0, (m.index ?? 0) - 2000), m.index)))
    .map((m) => limpiar(m[1], 1500))
    .filter((t) => t.length >= 60)
    .slice(0, 12);
  return parrafos.length >= 2 ? parrafos : undefined;
}

// RSS 2.0 y Atom.
export async function leerFeed(
  nombre: string,
  url: string,
  tema: Item["tema"],
  opciones: { desde: Date; max?: number; puntaje?: number; primaria?: boolean; lanzamientos?: boolean },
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
    // De Product Hunt solo lo chico: lo de Google, Canva o Adobe ya llega por los medios (y saldría repetido).
    if (opciones.lanzamientos && GRANDES.test(`${texto(e.title)} ${texto(e.content)}`)) continue;
    const cuerpo = cuerpoDe(e);
    items.push({
      fuente: nombre,
      tema,
      // En Product Hunt cada entrada es un lanzamiento: "Nombre launches on Product Hunt: lo que hace".
      titulo: opciones.lanzamientos ? limpiar(`${texto(e.title)} launches on Product Hunt: ${limpiar(texto(e.content).match(/<p>([\s\S]*?)<\/p>/i)?.[1] ?? bajada(e), 140)}`, 200) : limpiar(texto(e.title), 200),
      url: link,
      fecha: fecha && !Number.isNaN(fecha.getTime()) ? fecha.toISOString() : undefined,
      // Si el feed trae la nota entera, la bajada es su primer párrafo (no los epígrafes de las fotos).
      resumen: cuerpo ? limpiar(cuerpo[0], 400) : bajada(e),
      puntaje: opciones.puntaje,
      primaria: opciones.primaria,
      imagen: imagenDe(e),
      cuerpo,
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
    tema: "tech" as const,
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
  const quiere = (t: Item["tema"]) => !opciones.temas?.length || opciones.temas.includes(t);
  const tareas: Array<{ fuente: string; correr: () => Promise<Item[]> }> = [];

  for (const r of REPOS) {
    if (!quiere(r.tema)) continue;
    tareas.push({
      fuente: `GitHub ${r.repo}`,
      correr: () =>
        leerFeed(`GitHub ${r.repo}`, `https://github.com/${r.repo}/releases.atom`, r.tema, {
          desde,
          max: 5,
          primaria: true,
        }),
    });
  }
  for (const f of FEEDS) {
    if (!quiere(f.tema)) continue;
    tareas.push({
      fuente: f.nombre,
      correr: () => leerFeed(f.nombre, f.url, f.tema, { desde, max: opciones.horas > 200 ? 60 : opciones.horas > 48 ? 30 : 10, primaria: f.primaria, lanzamientos: f.lanzamientos }),
    });
  }
  for (const b of BLUESKY) {
    if (!quiere(b.tema)) continue;
    tareas.push({ fuente: `Bluesky @${b.handle}`, correr: () => blueskyAutor(b.handle, b.tema, desde) });
  }
  if (quiere("tech")) tareas.push({ fuente: "Hacker News", correr: () => hackerNews(desde) });
  tareas.push({
    fuente: "X",
    correr: async () => (await import("./x")).leerX(desde).then((xs) => xs.filter((x) => quiere(x.tema))),
  });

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
  const x = await leerPostDeX(url, max);
  if (x) return x;
  const res = await traer(url, 15000);
  const tipo = res.headers.get("content-type") ?? "";
  const crudo = await res.text();
  if (tipo.includes("json")) return { url: res.url, titulo: "", texto: crudo.slice(0, max), status: res.status };
  const titulo = limpiar(crudo.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "", 200);
  const cuerpo = crudo.match(/<(article|main)[\s\S]*?<\/\1>/i)?.[0] ?? crudo;
  return { url: res.url, titulo, texto: limpiar(cuerpo, max), status: res.status };
}

export async function blueskyFeed(handle: string, horas = 72) {
  return blueskyAutor(handle.replace(/^@/, ""), "tech", new Date(Date.now() - horas * 3600 * 1000));
}

// X no deja leer posts sin login y su API es paga. Para los links de X que manda el equipo se usa
// FxTwitter (api.fxtwitter.com), un servicio público y gratis que devuelve el post como JSON.
// Trae también seguidores y fecha: sirve para ver quién lo dijo primero y con cuánto alcance.
async function leerPostDeX(url: string, max = 9000): Promise<{ url: string; titulo: string; texto: string; status: number } | null> {
  const m = url.match(/^https?:\/\/(?:www\.|mobile\.)?(?:x|twitter)\.com\/([^/]+)\/status\/(\d+)/i);
  if (!m) return null;
  try {
    const res = await traer(`https://api.fxtwitter.com/${m[1]}/status/${m[2]}`, 12000);
    const d = (await res.json()) as {
      code: number;
      tweet?: {
        url: string;
        text: string;
        created_at?: string;
        likes?: number;
        retweets?: number;
        replies?: number;
        views?: number;
        author?: { screen_name: string; name: string; followers?: number; description?: string };
        quote?: { text: string; author?: { screen_name: string } };
        media?: { all?: Array<{ type: string; url: string }> };
      };
    };
    if (d.code !== 200 || !d.tweet) return { url, titulo: "Post de X", texto: "No se pudo leer el post (borrado, privado o no existe).", status: d.code };
    const t = d.tweet;
    const a = t.author;
    const lineas = [
      `Autor: ${a?.name ?? ""} (@${a?.screen_name ?? m[1]}), ${a?.followers ?? "?"} seguidores. Bio: ${limpiar(a?.description ?? "", 160)}`,
      `Publicado: ${t.created_at ?? "?"}. ${t.likes ?? 0} me gusta, ${t.retweets ?? 0} reposts, ${t.replies ?? 0} respuestas${t.views ? `, ${t.views} vistas` : ""}.`,
      `Texto: ${t.text}`,
      t.quote ? `Cita a @${t.quote.author?.screen_name ?? "?"}: ${t.quote.text}` : "",
      t.media?.all?.length ? `Adjuntos: ${t.media.all.map((x) => `${x.type} ${x.url}`).join(" · ")}` : "",
      "Es un post en redes: lo que afirma es de quien lo escribe hasta que se confirme en una fuente primaria.",
    ].filter(Boolean);
    return { url: t.url, titulo: `Post de @${a?.screen_name ?? m[1]} en X`, texto: lineas.join("\n").slice(0, max), status: 200 };
  } catch {
    return null;
  }
}

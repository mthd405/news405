// El rastro de una noticia: abre cada nota y saca a quién cita (los links que salen del medio).
// Si tres medios citan el mismo origen, no son tres confirmaciones: es una sola fuente repetida.
// Si citan orígenes distintos, se confirman entre sí. Eso es lo que se muestra al abrir un tema.

import type { Tema } from "./cruces";
import { urlDeAtributo } from "./lectores";

const UA = "news_405/1.0 (diario del estudio mthd_405; https://mthd405.xyz)";

// Links que no son citas: compartir, publicidad, tiendas de apps, la infraestructura del sitio.
const RUIDO_DOMINIOS = new Set([
  "facebook.com", "fb.com", "linkedin.com", "pinterest.com", "whatsapp.com", "wa.me", "google.com", "googleapis.com",
  "gstatic.com", "doubleclick.net", "googletagmanager.com", "google-analytics.com", "cloudflare.com", "disqus.com",
  "gravatar.com", "wp.com", "wordpress.org", "feedburner.com", "memberful.com", "onetrust.com", "cookielaw.org",
  "creativecommons.org", "w3.org", "schema.org", "bit.ly", "amzn.to", "apple.com", "flipboard.com", "patreon.com",
  "pmc.com", "eepurl.com", "list-manage.com", "typeform.com", "spotify.com", "apps.apple.com",
]);
const RUIDO_RUTAS = /\/(intent|share|sharer|submit|subscribe|newsletter|login|signup|privacy|terms)\b|^mailto:/i;

// Dominios del mismo grupo que no cuentan como cita externa.
const MISMO_GRUPO: Record<string, string[]> = {
  "theverge.com": ["voxmedia.com", "vox.com", "polygon.com"],
  "artnews.com": ["artinamericamag.com", "pmc.com"],
  "dezeen.com": ["dezeenjobs.com", "dezeenawards.com"],
  "hypebeast.com": ["hypebae.com", "hbx.com"],
  "coindesk.com": ["bullish.com"],
  "wired.com": ["cna.st", "condenast.com"],
  "arstechnica.com": ["cna.st", "condenast.com"],
  "techcrunch.com": ["yahoo.com"],
};

const DOS_NIVELES = /\.(co|com|org|net|gov|ac|edu)\.[a-z]{2}$/;

export function dominio(url: string): string {
  try {
    const h = new URL(url).hostname.replace(/^www\./, "").toLowerCase();
    const p = h.split(".");
    return DOS_NIVELES.test(h) ? p.slice(-3).join(".") : p.slice(-2).join(".");
  } catch {
    return "";
  }
}

export interface Citas {
  dominios: Array<{ dominio: string; url: string; veces: number }>;
  leida: boolean; // false si la página no se pudo leer (muchos medios bloquean a los lectores automáticos)
  imagen?: string; // og:image de la nota, de paso
  parrafos?: string[]; // el cuerpo de la nota en párrafos de texto plano
}

async function leerHTML(url: string, ms = 8000): Promise<string | null> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    const r = await fetch(url, { headers: { "user-agent": UA, accept: "text/html" }, signal: ctrl.signal, redirect: "follow" });
    if (!r.ok || !(r.headers.get("content-type") ?? "").includes("html")) return null;
    return (await r.text()).slice(0, 2_000_000);
  } catch {
    return null;
  } finally {
    clearTimeout(t);
  }
}

// Cada nota se lee una sola vez por media hora, aunque la pidan el radar y el rastro.
const MEMO = new Map<string, { t: number; p: Promise<Citas> }>();

export function citasDe(url: string): Promise<Citas> {
  const m = MEMO.get(url);
  if (m && Date.now() - m.t < 30 * 60 * 1000) return m.p;
  if (MEMO.size > 600) MEMO.clear();
  const p = leerCitas(url);
  MEMO.set(url, { t: Date.now(), p });
  return p;
}

function ogImagen(html: string): string | undefined {
  const m =
    html.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)(?::src)?["'][^>]+content=["']([^"']+)["']/i) ??
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
  const u = m?.[1] && urlDeAtributo(m[1]);
  return u && /^https:\/\//.test(u) ? u : undefined;
}

async function leerCitas(url: string): Promise<Citas> {
  const html = await leerHTML(url);
  if (!html) return { dominios: [], leida: false };
  const propio = dominio(url);
  const excluir = new Set([propio, ...(MISMO_GRUPO[propio] ?? [])]);
  // El cuerpo de la nota: <article> si hay; si no, <main>; si no, todo sin header/nav/footer/aside.
  const cuerpo =
    html.match(/<article[\s\S]*?<\/article>/i)?.[0] ??
    html.match(/<main[\s\S]*?<\/main>/i)?.[0] ??
    html.replace(/<(header|nav|footer|aside)[\s\S]*?<\/\1>/gi, "");
  const cuenta = new Map<string, { url: string; veces: number }>();
  for (const m of cuerpo.matchAll(/<a\s[^>]*href=["']([^"'#]+)["']/gi)) {
    let href = m[1];
    try {
      href = new URL(href, url).toString();
    } catch {
      continue;
    }
    if (!/^https?:/i.test(href) || RUIDO_RUTAS.test(href)) continue;
    const d = dominio(href);
    // la tienda o los otros sitios del mismo medio (colossal.shop para Colossal) tampoco son citas
    const marca = propio.split(".")[0];
    if (!d || excluir.has(d) || RUIDO_DOMINIOS.has(d) || d.split(".")[0] === marca) continue;
    const c = cuenta.get(d) ?? { url: href, veces: 0 };
    c.veces++;
    cuenta.set(d, c);
  }
  const dominios = [...cuenta]
    .map(([d, c]) => ({ dominio: d, url: c.url, veces: c.veces }))
    .sort((a, b) => b.veces - a.veces)
    .slice(0, 10);
  // Para el brief: de todos los <article> (más <main>), el que más texto tiene en párrafos. El primero
  // muchas veces es una tarjeta de "relacionadas", no la nota.
  const textoDe = (h: string) => parrafosDe(h).reduce((s, p) => s + p.length, 0);
  const candidatos = [...html.matchAll(/<article[\s\S]*?<\/article>/gi)].map((m) => m[0]);
  const main = html.match(/<main[\s\S]*?<\/main>/i)?.[0];
  if (main) candidatos.push(main);
  const mejor = candidatos.sort((a, b) => textoDe(b) - textoDe(a))[0];
  const parrafos = mejor && textoDe(mejor) > 400 ? parrafosDe(mejor) : parrafosDe(html.replace(/<(header|nav|footer|aside)\b[\s\S]*?<\/\1>/gi, ""));
  return { dominios, leida: true, imagen: ogImagen(html), parrafos };
}

// Los párrafos del cuerpo, en texto plano, para armar el resumen punteado (ver lib/resumen.ts).
const RUIDO_TEXTO = /\b(subscribe|newsletter|sign up|log in|cookies?|advertis\w+|all rights reserved|click here|read more|follow us|getty images|photograph(ed)? by|image credit|courtesy of)\b|©/i;
function textoPlano(html: string): string {
  return html
    .replace(/<(script|style|figure|figcaption)[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&apos;|&rsquo;|&#8217;/g, "’")
    .replace(/&lsquo;|&#8216;/g, "‘")
    .replace(/&ldquo;|&#8220;/g, "“")
    .replace(/&rdquo;|&#8221;/g, "”")
    .replace(/&mdash;|&#8212;/g, "—")
    .replace(/&ndash;|&#8211;/g, "–")
    .replace(/&hellip;|&#8230;/g, "…")
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&[a-z]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
function parrafosDe(cuerpo: string): string[] {
  return [...cuerpo.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/gi)]
    .map((m) => textoPlano(m[1]))
    .filter((t) => t.length >= 60 && t.length <= 1500 && !RUIDO_TEXTO.test(t))
    .slice(0, 16);
}

// ¿La nota cita a la fuente oficial? Se considera oficial un dominio cuyo nombre aparece en el
// título (cohere.com en "Cohere lanza…", commodore.net en "Commodore vuelve…").
// El nombre del sitio sin los prefijos de sección: blog.comfy.org es "comfy", docs.figma.com es "figma".
const PREFIJOS = new Set(["www", "blog", "blogs", "docs", "news", "newsroom", "press", "help", "support", "developer", "developers",
  "changelog", "about", "engineering", "community", "research", "ai", "labs", "store", "shop", "app", "en", "es"]);
export function nombreDeSitio(dominio: string): string {
  const partes = dominio.split(".");
  return (partes.find((p, i) => i < partes.length - 1 && !PREFIJOS.has(p)) ?? partes[0]).replace(/[^a-z0-9]/g, "");
}

export function citaOficial(c: Citas, titulo: string): string | undefined {
  const t = titulo.toLowerCase().replace(/[^a-z0-9]/g, "");
  return c.dominios.find((d) => {
    const nombre = nombreDeSitio(d.dominio);
    return nombre.length >= 4 && t.includes(nombre);
  })?.dominio;
}

export interface ItemRastreado {
  fuente: string;
  fecha?: string;
  titulo: string;
  url: string;
  citas: Citas;
}

export interface Rastro {
  items: ItemRastreado[];
  comunes: string[]; // dominios que citan dos o más medios del tema
  veredicto: "fuente_unica" | "independientes" | "sin_citas" | "mixto";
}

// Hacker News no escribe notas: su link ES la cita.
function esAgregador(fuente: string) {
  return fuente === "Hacker News" || fuente.startsWith("Bluesky");
}

export async function rastrear(tema: Tema): Promise<Rastro> {
  const items: ItemRastreado[] = await Promise.all(
    tema.items.slice(0, 6).map(async (x) => {
      if (esAgregador(x.fuente)) {
        const d = dominio(x.url);
        return { ...x, citas: { dominios: d ? [{ dominio: d, url: x.url, veces: 1 }] : [], leida: true } };
      }
      return { ...x, citas: await citasDe(x.url) };
    }),
  );
  // Un dominio cuenta como "común" si lo citan dos o más medios distintos del tema.
  const quien = new Map<string, Set<string>>();
  for (const it of items) for (const d of it.citas.dominios) {
    const s = quien.get(d.dominio) ?? new Set();
    s.add(it.fuente);
    quien.set(d.dominio, s);
  }
  // también cuenta si un medio cita directamente la nota de otro medio del tema (no vale para agregadores)
  const dominiosDeLosMedios = new Set(items.filter((i) => !esAgregador(i.fuente)).map((i) => dominio(i.url)));
  const comunes = [...quien]
    .filter(([d, s]) => s.size >= 2 || (dominiosDeLosMedios.has(d) && s.size >= 1))
    .map(([d]) => d);
  const conCitas = items.filter((i) => i.citas.dominios.length);
  let veredicto: Rastro["veredicto"];
  if (conCitas.length < 2) veredicto = "sin_citas";
  else if (comunes.length && conCitas.every((i) => i.citas.dominios.some((d) => comunes.includes(d.dominio)))) veredicto = "fuente_unica";
  else if (!comunes.length) veredicto = "independientes";
  else veredicto = "mixto";
  return { items, comunes, veredicto };
}

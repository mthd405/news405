// La red del estudio en X, gratis y sin sesión. FxTwitter (api.fxtwitter.com) devuelve los últimos
// posts de una cuenta pública como JSON, sin clave. Corta si se le pide rápido, así que la red se lee
// de a una cuenta por vez, con pausa, en tareas programadas antes de la edición (agent/schedules/red-x/).
// Lo leído queda en el store (red-x.json) y el radar lo arma desde ahí, sin salir a X.
//
// De cada post se guarda quién lo publicó (su bio) y quién de la red lo levantó: un repost de una
// cuenta de la red, o un post de otra cuenta que enlaza al mismo sitio, es un eco.

import type { Tema } from "./fuentes";
import type { Item } from "./lectores";
import { leerJSON, escribirJSON } from "./store";
import { RED_X } from "./x";

interface PostRed {
  url: string;
  handle: string; // quién lo escribió
  nombre: string;
  bio: string;
  donde?: string; // la ubicación que dice la cuenta
  seguidores: number;
  texto: string;
  fecha: string;
  likes: number;
  reposts: number;
  respuesta: boolean;
  imagen?: string;
  enlace?: string; // el sitio al que apunta (tarjeta o primer link)
  enlaceUrl?: string; // ese link completo
  video?: boolean; // la imagen es el primer cuadro de un video (suele ser un cartel o negro)
  tarjeta?: string; // título de la tarjeta del link
  por: string; // en qué cuenta de la red apareció (el autor o quien lo reposteó)
  cita?: string; // el post que cita, si es una cita
}

interface Guardado {
  actualizado: string;
  cuentas: Record<string, { leido: string; ok: boolean; posts: PostRed[] }>;
}

const CLAVE = "red-x.json";
const PROPIAS = new Set(["s4nt1_405", "cifu_405", "mthd_405"]); // lo del estudio no es noticia, sus reposts sí son eco
const espera = (ms: number) => new Promise((r) => setTimeout(r, ms));

// Lee una parte de la red (o toda) y la guarda. La llaman las tareas programadas.
export async function leerRed(cuentas: string[] = RED_X, pausa = 1500): Promise<{ ok: number; mal: string[] }> {
  const g = (await leerJSON<Guardado>(CLAVE)) ?? { actualizado: "", cuentas: {} };
  const limite = Date.now() - 8 * 24 * 3.6e6; // una semana y un día, para la vista de la semana
  const mal: string[] = [];
  let ok = 0;
  for (const h of cuentas) {
    try {
      const j = await timeline(h, pausa);
      const posts = (j.results ?? []).map((t) => aPost(t, h)).filter((p) => Date.parse(p.fecha) >= limite);
      g.cuentas[h] = { leido: new Date().toISOString(), ok: true, posts };
      ok++;
    } catch (e) {
      // Si falla, queda lo de la última lectura buena.
      mal.push(`${h}: ${(e as Error).message}`);
      if (g.cuentas[h]) g.cuentas[h].ok = false;
    }
    await espera(pausa);
  }
  g.actualizado = new Date().toISOString();
  await escribirJSON(CLAVE, g);
  return { ok, mal };
}

// FxTwitter a veces contesta 404 con una cuenta que existe y a la vuelta la devuelve: hasta tres intentos.
async function timeline(h: string, pausa: number): Promise<{ results?: FxPost[] }> {
  let ultimo = "";
  for (let i = 0; i < 3; i++) {
    if (i) await espera(pausa * 2);
    try {
      const res = await fetch(`https://api.fxtwitter.com/2/profile/${h}/statuses`, {
        headers: { "user-agent": "news405-lector (+https://news405.vercel.app)" },
        signal: AbortSignal.timeout(12000),
      });
      if (res.ok) return (await res.json()) as { results?: FxPost[] };
      ultimo = String(res.status);
    } catch (e) {
      ultimo = (e as Error).message;
    }
  }
  throw new Error(ultimo);
}

interface FxPost {
  url: string;
  text?: string;
  raw_text?: { text?: string };
  created_timestamp: number;
  likes?: number;
  reposts?: number;
  replying_to?: unknown;
  reposted_by?: { screen_name?: string } | null;
  author: { screen_name: string; name: string; description?: string; followers?: number; location?: string };
  media?: { photos?: Array<{ url: string }>; videos?: Array<{ thumbnail_url?: string }> };
  embed_card?: { url?: string; title?: string } | null;
  quote?: { url?: string } | null;
}

function aPost(t: FxPost, por: string): PostRed {
  const texto = t.text ?? t.raw_text?.text ?? "";
  const link = t.embed_card?.url ?? texto.match(/https?:\/\/(?!x\.com|t\.co|twitter\.com)\S+/)?.[0];
  return {
    url: t.url,
    handle: t.author.screen_name,
    nombre: t.author.name,
    bio: (t.author.description ?? "").replace(/\s+/g, " ").trim(),
    donde: t.author.location?.trim() || undefined,
    seguidores: t.author.followers ?? 0,
    texto,
    fecha: new Date(t.created_timestamp * 1000).toISOString(),
    likes: t.likes ?? 0,
    reposts: t.reposts ?? 0,
    respuesta: Boolean(t.replying_to),
    imagen: t.media?.photos?.[0]?.url ?? t.media?.videos?.[0]?.thumbnail_url,
    enlace: link ? dominio(link) : undefined,
    enlaceUrl: link,
    video: !t.media?.photos?.length && Boolean(t.media?.videos?.length),
    tarjeta: t.embed_card?.title,
    por,
    cita: t.quote?.url,
  };
}

function dominio(u: string): string | undefined {
  try {
    return new URL(u).hostname.replace(/^www\./, "").toLowerCase();
  } catch {
    return undefined;
  }
}

// Las cuentas de arte y las de cultura; el resto se reparte entre diseño y tech por lo que dice el post.
const ARTE = new Set(["objktcom", "fx_hash_", "ClownVamp", "burkabayramart", "enigmacuration", "Xer0x_XYZ", "0x3y3", "sutu_eats_flies", "WideawakeBeets", "mentalnoise_e", "LeoTorcello", "puromay", "gendem4", "craftian_keskin"]);
const CULTURA = new Set(["realjuanruocco", "oconalf", "slatv_", "EDGLRD", "LosCirculos", "SAIA_AR"]);
const TECH = /\b(ai|model|agent|api|sdk|open source|npm|github|release[ds]?|v\d+\.\d+|cli|llm|gpu|code|coding|developer|framework|webgpu|three\.?js)\b/i;

// Alguien de la red lanza una herramienta: una librería, un plugin, una app, una fuente, una versión nueva.
const LANZA = /\b(introduc\w*|launch\w*|releas\w*|ship(s|ped)?|just (made|built|dropped|shipped)|i (made|built)|we (made|built)|open[- ]?sourc\w*|is (out|live)|out now|now (live|available)|available (now|today)|v?\d+\.\d+(\.\d+)?|lanz\w*|nuevo update|sacamos|hice)\b/i;
const HERRAMIENTA = /\b(tool|toolkit|plugin|library|lib|app|apps|extension|add-?on|template|kit|component|components|generator|editor|engine|renderer|pathtracer|linter|font|typeface|shader|package|cli|sdk|framework|preset|brush(es)?|assets?|widgets?|model|workflows?|herramienta|librería|plantilla)\b/i;

function temaDe(p: PostRed): Tema {
  if (ARTE.has(p.handle)) return "arte";
  if (CULTURA.has(p.handle)) return "cultura";
  if (LANZA.test(p.texto) && HERRAMIENTA.test(`${p.texto} ${p.tarjeta ?? ""}`)) return "tools";
  return TECH.test(p.texto) ? "tech" : "diseño";
}

const OFICIO = /\b(introduc\w*|launch\w*|releas\w*|ship(s|ped)?|open[- ]?sourc\w*|is (out|live)|now (live|available|in)|beta|v?\d+\.\d+(\.\d+)?|new (version|feature|tool|app|site|brand|identity|font|typeface)|design\w*|typeface|type ?design|font|brand\w*|identity|logo|ui|ux|interface|3d|three\.?js|webgl|webgpu|shader\w*|blender|creative coding|generative|motion|animation|render\w*|ai|model|agent\w*|api|sdk|plugin|tool|app|library|framework|engine|github|npm|exhibition|show|gallery|museum|collection|drop|mint\w*|artist|artwork|residency|festival|album|film|lanz\w*|nuev[oa]|diseñ\w*|herramienta|muestra|estudio)\b/i;

const PUBLICIDAD = /#ad\b|paid ?partnership|sponsored|giveaway|sorteo|discount|% off|promo code/i;

// Sin links, sin emojis y sin letras "de fantasía" (𝚝𝚞𝚒 → tui): el título es texto de diario.
const limpiar = (s: string) =>
  s.normalize("NFKC").replace(/https?:\/\/\S+/g, "").replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}\u{20E3}]/gu, "").replace(/\s+/g, " ").trim();

// Arma los items del radar desde lo guardado: un item por post original, con sus ecos en la red.
export async function itemsDeRed(desde: Date): Promise<Item[]> {
  const g = await leerJSON<Guardado>(CLAVE);
  if (!g) return [];
  const red = new Set(RED_X.map((h) => h.toLowerCase()));
  const todos = Object.values(g.cuentas).flatMap((c) => c.posts);

  // Ecos: quién de la red reposteó cada post, y quién de la red enlazó al mismo sitio.
  const porUrl = new Map<string, Set<string>>();
  const porSitio = new Map<string, Set<string>>();
  for (const p of todos) {
    if (!porUrl.has(p.url)) porUrl.set(p.url, new Set());
    porUrl.get(p.url)!.add(p.por);
    if (p.enlace && !/^(x|twitter|youtube|youtu|instagram|linkedin|github|t)\.(com|be|co)$/.test(p.enlace)) {
      if (!porSitio.has(p.enlace)) porSitio.set(p.enlace, new Set());
      porSitio.get(p.enlace)!.add(p.handle);
    }
  }

  const vistos = new Set<string>();
  const cands: Array<{ p: PostRed; it: Item }> = [];
  for (const p of todos.sort((a, b) => b.likes - a.likes)) {
    if (vistos.has(p.url)) continue;
    vistos.add(p.url);
    if (p.respuesta || PROPIAS.has(p.handle) || Date.parse(p.fecha) < desde.getTime()) continue;
    const texto = limpiar(p.texto);
    // Lo que arranca con una mención es una respuesta encubierta; no se entiende solo.
    if (texto.length < 25 || texto.startsWith("@") || PUBLICIDAD.test(p.texto)) continue;
    // Un repost de la red puede ser un meme: tiene que hablar del oficio o anunciar algo.
    if (!OFICIO.test(`${texto} ${p.tarjeta ?? ""}`)) continue;
    const ecos = new Set([...(porUrl.get(p.url) ?? []), ...(p.enlace ? porSitio.get(p.enlace) ?? [] : [])]);
    ecos.delete(p.handle);
    const ecosRed = [...ecos].filter((h) => red.has(h.toLowerCase()));
    // Pasa si alguien de la red lo levantó o si le fue bien para el tamaño de la cuenta.
    const pego = p.likes >= Math.max(40, p.seguidores * 0.03);
    if (!ecosRed.length && !pego) continue;
    const titulo = (texto.match(/^.{20,140}?[.!?](\s|$)/)?.[0] ?? texto.slice(0, 140)).trim();
    cands.push({
      p,
      it: {
        fuente: `X @${p.handle}`,
        tema: temaDe(p),
        titulo,
        url: p.url,
        fecha: p.fecha,
        resumen: [texto.slice(0, 400), p.tarjeta].filter(Boolean).join(" · "),
        puntaje: p.likes || undefined,
        imagen: p.imagen,
        imagenDe: p.video && p.enlaceUrl ? p.enlaceUrl : undefined,
        under: p.seguidores < 50000,
        quien: `${p.nombre}${p.bio ? `: ${p.bio}` : ""} (${p.seguidores.toLocaleString("es-AR")} seguidores en X)`,
        donde: p.donde,
        ecos: ecosRed.length ? ecosRed : undefined,
      },
    });
  }
  return agrupar(cands);
}

// Varios posts de la red sobre lo mismo (el lanzamiento, el detrás de escena, la música) son una sola
// noticia: se juntan si enlazan al mismo sitio o comparten un nombre propio raro (PortalGL, Walzer).
// Queda el post de quien lo hizo (al que los demás mencionan) y el resto suma como eco.
// Nombres propios que aparecen en cualquier post del oficio: no alcanzan para decir que es lo mismo.
const COMUNES = new Set([
  ...RED_X.map((h) => h.toLowerCase()),
  ..."webgpu webgl threejs javascript typescript github openai chatgpt youtube tiktok macos iphone ipad comfyui figma framer nextjs vscode devtools ai api ui ux nft nfts gpu llm".split(" "),
]);

function agrupar(cands: Array<{ p: PostRed; it: Item }>): Item[] {
  const padre = cands.map((_, k) => k);
  const raiz = (k: number): number => (padre[k] === k ? k : (padre[k] = raiz(padre[k])));
  const claves = new Map<string, number>();
  cands.forEach(({ p }, k) => {
    const nombres = (limpiar(p.texto).match(/\b[A-Z][a-z]+[A-Z]\w*\b|\b[A-Z]{2,}[a-z]\w*\b/g) ?? []).map((w) => w.toLowerCase()).filter((w) => !COMUNES.has(w)).map((w) => `n:${w}`);
    const sitio = p.enlace ? [`s:${p.enlace}`, `n:${p.enlace.split(".")[0]}`] : [];
    // Una cita y el post citado también juntan.
    const citas = [`u:${p.url}`, ...(p.cita ? [`u:${p.cita}`] : [])];
    for (const c of [...nombres, ...sitio, ...citas]) {
      const otro = claves.get(c);
      if (otro === undefined) claves.set(c, k);
      else padre[raiz(k)] = raiz(otro);
    }
  });
  // Una mención a la cuenta autora de otro candidato lo junta con el post más visto de esa cuenta
  // ("Music & Sound Design for PortalGL by @joyco_studio" va con el lanzamiento de JOYCO).
  const primeroDe = new Map<string, number>();
  cands.forEach(({ p }, k) => { if (!primeroDe.has(p.handle.toLowerCase())) primeroDe.set(p.handle.toLowerCase(), k); });
  cands.forEach(({ p }, k) => {
    for (const m of p.texto.matchAll(/@(\w{2,15})/g)) {
      const otro = primeroDe.get(m[1].toLowerCase());
      if (otro !== undefined && otro !== k) padre[raiz(k)] = raiz(otro);
    }
  });
  const grupos = new Map<number, Array<{ p: PostRed; it: Item }>>();
  cands.forEach((c, k) => {
    const r = raiz(k);
    if (!grupos.has(r)) grupos.set(r, []);
    grupos.get(r)!.push(c);
  });
  return [...grupos.values()].map((g) => {
    if (g.length === 1) return g[0].it;
    const mencionado = (h: string) => g.filter((c) => c.p.texto.toLowerCase().includes(`@${h.toLowerCase()}`)).length;
    const [cabeza] = [...g].sort((a, b) => mencionado(b.p.handle) - mencionado(a.p.handle) || b.p.likes - a.p.likes);
    const ecos = new Set(g.flatMap((c) => [c.p.handle, ...(c.it.ecos ?? [])]));
    ecos.delete(cabeza.p.handle);
    return { ...cabeza.it, ecos: [...ecos], puntaje: Math.max(...g.map((c) => c.p.likes)) || undefined, imagen: cabeza.it.imagen ?? g.find((c) => c.it.imagen)?.it.imagen };
  });
}

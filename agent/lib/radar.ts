// El radar: todo lo que entra de las fuentes en las últimas horas, curado y ubicado, sin pasar por
// el modelo (cuesta cero). Es lo que alimenta la portada.
//
// Pasos:
//   1. leer las fuentes (lectores.ts) y sacar duplicados;
//   2. filtro anti slop (antislop.ts): tira lo que no es noticia, con motivo;
//   3. cruce (cruces.ts): agrupa lo que publican varias fuentes sobre lo mismo;
//   4. curaduría (curaduria.ts): puntaje de relevancia; lo que pasa el umbral va a portada;
//   5. rastro (citas.ts): abre las notas de portada y los cruces, saca a quién citan y la imagen;
//   6. confirmación: oficial, varios medios, fuente repetida o una sola fuente.

import { filtrar } from "./antislop";
import { citaOficial, citasDe, rastrear, type Citas, type Rastro } from "./citas";
import { cruzar, type Tema as Cruce } from "./cruces";
import { curar, recortar, esCripto, POR_FUENTE, tamanoDe } from "./curaduria";
import { A_MANO } from "./a-mano";
import { resumir, repetidas } from "./resumen";
import type { Editada } from "./editor";
import { duenoDe, type Dueno } from "./duenos";
import { FEEDS, REPOS, type Tema } from "./fuentes";
import { leerTodo, type Item } from "./lectores";
import { CIUDADES, ORGS_GITHUB, ubicarCuenta, ubicarTexto, type Lugar } from "./lugares";

export type Confirmacion = "oficial" | "varios_medios" | "fuente_repetida" | "una_fuente";

export interface Nota {
  id: string;
  titulo: string;
  url: string;
  fuente: string;
  tema: Tema;
  fecha?: string;
  resumen?: string;
  imagen?: string;
  imagen_de?: string; // de dónde sacar una imagen mejor (se usa al armar y se borra)
  lugar?: Lugar;
  motivo_lugar?: string; // por qué está en ese lugar del mapa
  puntaje: number;
  clase: "noticia" | "color";
  razones: string[];
  portada: boolean; // está en el recorte
  ampliada?: boolean; // está en la curaduría ampliada
  under: boolean;
  quien?: string; // quién lo publica (cuentas de X)
  donde?: string; // dónde dice estar la cuenta de X (para ubicarla en el mapa)
  ecos?: string[]; // cuentas de la red del estudio que lo levantaron
  cruce?: string; // id del cruce, si varias fuentes publicaron lo mismo
  confirmacion: Confirmacion;
  oficial?: string; // dominio oficial que la confirma (la fuente misma o el que cita)
  citas?: Citas["dominios"];
  citas_leidas?: boolean;
  abstract?: string; // el brief: la bajada del medio y las primeras frases de la nota (párrafos separados por una línea en blanco)
  brief_de?: string; // de dónde salen las frases del brief, si no es de la nota misma (el blog de un post de X, otro medio del cruce)
  enlace?: string; // en un post de X: la nota de verdad (el blog, el changelog, el repo), del post o del hilo del autor
  primaria?: { url: string; sitio: string }; // la fuente original: lo que publicó quien lo hizo, para seguir leyendo
  puntos?: string[]; // hasta cuatro frases textuales de la nota (ver lib/resumen.ts)
  editada?: { es: Editada; en: Editada }; // la nota armada por el agente editor, en los dos idiomas (ver lib/editor.ts)
  titular?: { es: { titulo: string; bajada: string }; en: { titulo: string; bajada: string } }; // si no está editada: título y bajada en los dos idiomas
  largo?: number; // cuántos caracteres de texto se leyeron de la fuente: una nota de tres renglones baja
  al_final?: boolean; // poco texto o el jefe la mandó a bajar: va al final de la lista, pero sale
  curada0?: 0 | 1 | 2; // cómo la dejó la curaduría (2 recorte, 1 ampliada, 0 afuera), antes de la redacción
  puntaje0?: number; // el puntaje de la curaduría, antes del orden del jefe de redacción
}

export interface FuenteResumen {
  nombre: string;
  tema: Tema;
  leidas: number;
  pasaron: number;
  en_portada: number;
}

export interface Radar {
  generado: string;
  horas: number;
  notas: Nota[]; // ordenadas por puntaje
  cruces: Array<Cruce & { rastro?: Rastro }>;
  primeros: Array<{ fuente: string; veces: number; ventaja_media_min?: number }>;
  descartados: {
    total: number;
    porMotivo: Record<string, number>;
    muestra: Array<{ fuente: string; titulo: string; url: string; motivo: string }>;
  };
  fuentes: FuenteResumen[];
  errores: Array<{ fuente: string; error: string }>;
  duenos: Record<string, Dueno>;
  trad_en?: Record<string, string>; // los datos escritos en castellano, en inglés (los traduce el traductor)
  // El título y el artículo de cada hilo, escritos por el agente de los hilos (ver lib/hilos.ts).
  // Los hilos que encontró el conector (Haiku), además de los fijos de hilos.ts: notas por url.
  hilos_ia?: Array<{ id: string; es: string; en: string; urls: string[] }>;
  hilos_escritos?: Record<string, { es: { titulo: string; parrafos: string[] }; en: { titulo: string; parrafos: string[] } }>;
}

// Id corto y estable para cada nota (sirve de ancla en la URL: #/n/abc123).
function idDe(url: string): string {
  let h = 2166136261;
  for (let i = 0; i < url.length; i++) h = Math.imul(h ^ url.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

function sedeDeFuente(it: Item): { lugar: Lugar; motivo: string } | null {
  const feed = FEEDS.find((f) => f.nombre === it.fuente);
  // Solo la cuenta oficial pasa en su sede (Vercel anuncia en San Francisco). Un medio no: que ArchDaily
  // sea de Santiago no quiere decir que sus notas pasen ahí.
  if (feed?.primaria && feed.sede && CIUDADES[feed.sede]) return { lugar: CIUDADES[feed.sede], motivo: `sede de ${feed.nombre}` };
  const repo = REPOS.find((r) => `GitHub ${r.repo}` === it.fuente);
  const ciudad = repo && ORGS_GITHUB[repo.repo.split("/")[0]];
  if (repo && ciudad && CIUDADES[ciudad]) return { lugar: CIUDADES[ciudad], motivo: `release de ${repo.repo}` };
  return null;
}

// Dónde va en el mapa: el lugar que nombra el título; si no, la sede de la fuente; si no, lo que
// nombra la bajada (sirve para los agregadores, que no tienen casa).
export function ubicarItem(it: Item): { lugar: Lugar; motivo: string } | null {
  // En X la bajada nombra herramientas (Blender, Figma) que no dicen dónde pasó: ahí solo vale el título.
  const bajada = it.resumen && !it.fuente.startsWith("X ") ? ubicarTexto(it.resumen) : null;
  // En X, si el título no nombra un lugar: la sede o la ciudad de quien publica.
  // quien: "Nombre: bio (N seguidores en X)", o sin bio "Nombre (N seguidores en X)".
  const q = (it.quien ?? "").replace(/\s*\([\d.,]+ seguidores en X\)\s*$/, "");
  const corte = q.indexOf(": ");
  const cuenta = it.fuente.startsWith("X @") ? ubicarCuenta(it.fuente.slice(3), corte < 0 ? q : q.slice(0, corte), it.donde ?? "", corte < 0 ? "" : q.slice(corte + 2)) : null;
  return ubicarTexto(it.titulo) ?? sedeDeFuente(it) ?? cuenta ?? bajada;
}

const LOGOS: Array<{ fuente: RegExp; sitio: RegExp; imagen: string }> = [
  { fuente: /^X @v0$/i, sitio: /^https?:[/][/](www[.])?v0[.](app|dev)[/]/i, imagen: "https://pbs.twimg.com/profile_images/1955397769138667520/XoWT5Huy_400x400.jpg" },
];

// Un post de X casi nunca es la noticia: es el aviso. La nota de verdad (el blog, el changelog, el repo)
// está en la tarjeta del post, en un link del texto o, si el post no trae ninguno, en la respuesta del
// mismo autor en el hilo ("More details: blog.comfy.org/…"). Vía FxTwitter, gratis y sin sesión.
const NO_ES_NOTA = /^https?:\/\/(www\.)?(x\.com|twitter\.com|t\.co|pic\.x\.com|pbs\.twimg\.com)(\/|$)/i;
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type PostFx = any;
function linkDe(t: PostFx): string | undefined {
  const card = t?.embed_card?.url ?? t?.card?.url;
  if (typeof card === "string" && !NO_ES_NOTA.test(card)) return card;
  for (const f of t?.raw_text?.facets ?? []) {
    const u = f?.type === "url" ? f.replacement ?? f.original : undefined;
    if (typeof u === "string" && !NO_ES_NOTA.test(u)) return u;
  }
  const enTexto = String(t?.text ?? "").match(/https?:\/\/\S+/g)?.find((u) => !NO_ES_NOTA.test(u));
  return enTexto?.replace(/[).,!?]+$/, "");
}
async function linkDelPost(url: string): Promise<string | undefined> {
  const m = url.match(/x\.com\/([^/]+)\/status\/(\d+)/);
  if (!m) return undefined;
  try {
    const r = await fetch(`https://api.fxtwitter.com/2/conversation/${m[2]}`, { signal: AbortSignal.timeout(8000) });
    if (!r.ok) return undefined;
    const d: PostFx = await r.json();
    const autor = m[1].toLowerCase();
    const delAutor = (x: PostFx) => String(x?.author?.screen_name ?? "").toLowerCase() === autor;
    for (const t of [d?.status, ...(d?.thread ?? []), ...(d?.replies ?? []).filter(delAutor)]) {
      const u = linkDe(t);
      if (u) return u;
    }
  } catch {
    // sin link: queda el post
  }
  return undefined;
}
const sitioDe = (u: string) => {
  try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; }
};

// Los releases de GitHub traen el avatar del dueño a 60 px; la tarjeta del repo se ve mucho mejor.
function mejorImagen(it: Item): string | undefined {
  const gh = it.url.match(/^https:\/\/github\.com\/([^/]+)\/([^/#?]+)/);
  if (gh && (!it.imagen || /avatars\.githubusercontent\.com/.test(it.imagen))) return `https://opengraph.githubassets.com/1/${gh[1]}/${gh[2]}`;
  return it.imagen;
}

async function deA<T, R>(lista: T[], n: number, fn: (x: T, k: number) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(lista.length);
  let i = 0;
  const trabajador = async () => {
    while (i < lista.length) {
      const k = i++;
      out[k] = await fn(lista[k], k);
    }
  };
  await Promise.all(Array.from({ length: Math.min(n, lista.length) }, trabajador));
  return out;
}

const DESDE_VEREDICTO: Record<Rastro["veredicto"], Confirmacion> = {
  independientes: "varios_medios",
  mixto: "varios_medios",
  sin_citas: "varios_medios",
  fuente_unica: "fuente_repetida",
};

const cache = new Map<number, { t: number; datos: Promise<Radar> }>();

// Se arma a lo sumo cada 10 minutos por ventana (hoy: 48 h; semana: 168 h); los pedidos que llegan
// mientras se arma esperan al mismo.
export function radar(horas = 48): Promise<Radar> {
  const c = cache.get(horas);
  if (c && Date.now() - c.t < 10 * 60 * 1000) return c.datos;
  const datos = armarRadar(horas);
  cache.set(horas, { t: Date.now(), datos });
  datos.catch(() => cache.delete(horas));
  return datos;
}

// La semana y el mes tardan en armarse (leen muchas más notas): un schedule los arma cada seis horas y
// los guarda, y la página sirve lo guardado. Si no hay nada guardado o tiene más de 30 horas, se arma acá.
// Subirla cada vez que cambia cómo se cura (puntajes, Tools, ubicaciones, resumen).
const VERSION_CURADURIA = 34;

// El texto que se leyó de cada nota (los párrafos de la fuente original), para el editor. Se llena al
// armar el radar; no va en lo que se sirve.
const TEXTOS = new Map<string, string[]>();

export const PERIODOS: Record<string, number> = { hoy: 48, semana: 168, mes: 720 };

// Lo guardado se sirve al instante. Si está viejo (más de 20 min para hoy, 6 h para la semana y el mes)
// se sirve igual y se rearma en segundo plano con `fondo`, para la próxima visita. Solo se espera el
// armado cuando no hay nada guardado (o tiene más de 30 h).
export async function radarGuardado(horas: number, forzar = false, fondo?: (p: Promise<unknown>) => void, escribir = false): Promise<Radar> {
  const { leerJSON, escribirJSON } = await import("./store");
  // La versión va en la clave: cuando cambia la curaduría, lo guardado con la anterior no se sirve.
  const clave = claveRadar(horas);
  const armar = async () => {
    // La lectura de fuentes del día se marca en la cabecera ("Leyendo las fuentes").
    const { marcar } = await import("./estado");
    if (horas <= 48) await marcar("radar", { es: "leyendo las fuentes", en: "reading the sources" });
    try {
      return await armarRadar();
    } finally {
      if (horas <= 48) await marcar("radar", null, true);
    }
  };
  const armarRadar = async () => {
    // Copia: radar() guarda el suyo en caché y la redacción cambia las notas (formato, orden).
    const d = structuredClone(await radar(horas));
    // La redacción de agentes: se anotan las notas curadas que el editor todavía no hizo (las edita el
    // armado de cada 3 horas) y se aplica lo que ya hicieron: notas editadas, orden del recorte, traducciones.
    const { anotarPendientes } = await import("./editor");
    await anotarPendientes(d.notas.filter((n) => n.portada || n.ampliada), TEXTOS).catch((e) => console.error("[news_405] no se pudo anotar lo pendiente", e));
    await aplicarRedaccion(d, horas);
    // Los hilos: lo que el agente ya escribió se suma siempre; escribir hilos nuevos, solo desde el schedule.
    const { armarHilos, escribirHilos } = await import("./hilos");
    const escritos = await escribirHilos(armarHilos(d.notas, d.hilos_ia), horas, escribir).catch(() => ({}));
    d.hilos_escritos = Object.fromEntries(Object.entries(escritos).map(([id, w]) => [id, { es: w.es, en: w.en }]));
    await escribirJSON(clave, d).catch((e) => console.error(`[news_405] no se pudo guardar ${clave}`, e));
    return d;
  };
  if (!forzar) {
    const g = await leerJSON<Radar>(clave).catch(() => null);
    const edad = g ? Date.now() - Date.parse(g.generado) : Infinity;
    if (g && edad < (horas <= 48 ? 20 / 60 : 6) * 3.6e6) return g;
    if (g && edad < 30 * 3.6e6) {
      fondo?.(armar().catch((e) => console.error(`[news_405] no se pudo rearmar ${clave}`, e)));
      return g;
    }
  }
  return armar();
}

// Lo que hizo la redacción de agentes, sobre un radar ya armado. También lo usa el armado para que la
// página cambie apenas terminan, sin esperar al próximo radar.
//   - Cada nota editada lleva su versión en los dos idiomas.
//   - Todas las notas tienen el mismo formato, y ninguna se saca por eso: a la que no tiene brief de dos
//     párrafos o hechos se le arman con las frases del texto de la fuente (textuales), hasta que la edite
//     el editor de notas.
//   - Una nota con poco texto (tres renglones) no sale del recorte: queda al final.
//   - El orden del recorte de hoy lo decide el jefe de redacción; lo que manda a bajar, va al final.
export const LARGO_MINIMO = 1200;
export const frasesDe = (t: string) =>
  t.split(/(?<=[.!?…])\s+(?=[A-ZÁÉÍÓÚÑ0-9"“¿¡])/).map((x) => x.trim()).filter((x) => x.length > 1);

export function completarFormato(n: Nota): void {
  const texto = n.abstract ?? n.resumen ?? "";
  let frases = frasesDe(texto.replace(/\s*\n\n+\s*/g, " "));
  // Una sola frase con punto y coma: son dos datos, van como dos frases.
  if (frases.length === 1 && /;\s/.test(frases[0]))
    frases = frases[0].split(/;\s+/).map((f, i, a) => {
      const g = f.charAt(0).toUpperCase() + f.slice(1);
      return i < a.length - 1 && !/[.!?]$/.test(g) ? g + "." : g;
    });
  if (!n.abstract || n.abstract.split(/\n\n+/).filter(Boolean).length < 2) {
    if (frases.length >= 2) {
      const corte = Math.ceil(frases.length / 2);
      n.abstract = frases.slice(0, corte).join(" ") + "\n\n" + frases.slice(corte).join(" ");
    } else if (!n.abstract && texto) n.abstract = texto;
  }
  if (!n.puntos || n.puntos.length < 2) {
    const mas = frases.filter((f) => f.length >= 40 && !(n.puntos ?? []).includes(f)).slice(0, 5);
    n.puntos = [...(n.puntos ?? []), ...mas].slice(0, 6);
    if (!n.puntos.length && texto) n.puntos = [texto.slice(0, 400)];
  }
}

export async function aplicarRedaccion(d: Radar, horas: number): Promise<void> {
  const { leerEditadas, leerOrden, leerTraducciones, leerTitulares, hash, vozMala } = await import("./editor");
  // (vozMala: lo editado que habla como la empresa, con emojis o como publicidad no se muestra)
  const { leerConexiones } = await import("./conector");
  const [ed, orden, trad, tits, con] = await Promise.all([leerEditadas(), leerOrden(), leerTraducciones(), leerTitulares(), leerConexiones()]);
  // El conector: la ciudad de las notas que no tenían, y los hilos que encontró (con al menos dos notas del período).
  for (const n of d.notas) {
    const c = !n.lugar || n.motivo_lugar === "lo ubicó la redacción" ? con?.lugares[n.url] : undefined;
    const l = typeof c === "string" ? CIUDADES[c] : c;
    if (l) { n.lugar = l; n.motivo_lugar = "lo ubicó la redacción"; }
  }
  const urls = new Set(d.notas.filter((n) => n.portada || n.ampliada || (n.curada0 ?? 0) >= 1).map((n) => n.url));
  d.hilos_ia = (con?.hilos ?? []).map((h) => ({ ...h, urls: h.urls.filter((u) => urls.has(u)) })).filter((h) => h.urls.length >= 2);
  for (const n of d.notas) {
    // Se parte siempre de lo que decidió la curaduría: así se puede volver a aplicar sobre lo guardado.
    if (n.curada0 === undefined) n.curada0 = n.portada ? 2 : n.ampliada ? 1 : 0;
    if (n.puntaje0 === undefined) n.puntaje0 = n.puntaje;
    n.portada = n.curada0 === 2;
    n.ampliada = n.curada0 >= 1;
    n.puntaje = n.puntaje0;
    delete n.al_final;
    const e = ed[n.url];
    if (e && e.ok !== false && e.es.brief.length && e.es.hechos.length && e.en.brief.length && e.en.hechos.length && !vozMala(e)) n.editada = { es: e.es, en: e.en };
    else delete n.editada;
    // Sin editar: el título y la bajada del titulero, para que todo se lea en el idioma del lector.
    const tt = tits[n.url];
    if (!n.editada && tt && !tt.mala && tt.firma === hash(n.titulo) && tt.es.titulo && tt.en.titulo) n.titular = { es: tt.es, en: tt.en };
    else delete n.titular;
    if ((n.portada || n.ampliada) && !n.editada) completarFormato(n);
  }
  // Al final del recorte: lo de poco texto y lo que el jefe manda a bajar.
  const AL_FINAL = 1e6;
  for (const n of d.notas) {
    const largo = n.largo ?? (n.abstract ?? n.resumen ?? "").length;
    // Las Tools no: el lanzamiento de una herramienta suele ser un post corto, y alcanza con eso.
    if (n.portada && n.tema !== "tools" && (largo < LARGO_MINIMO || ed[n.url]?.alcanza === false)) {
      n.puntaje -= AL_FINAL;
      n.al_final = true;
    }
  }
  if (orden && horas <= 48 && Date.now() - Date.parse(orden.fecha) < 13 * 3.6e6) {
    const porUrl = new Map(d.notas.map((n) => [n.url, n]));
    const tope = Math.max(...d.notas.map((n) => n.puntaje)) + 1;
    orden.orden.forEach((u, i) => {
      const n = porUrl.get(u);
      // Solo reordena el recorte: no suma notas de la ampliada ni saca ninguna.
      if (n?.portada && !n.al_final) n.puntaje = tope + orden.orden.length - i;
    });
    for (const b of orden.bajar) {
      const n = porUrl.get(b.url);
      if (n?.portada && !n.al_final) {
        n.puntaje -= AL_FINAL;
        n.al_final = true;
      }
    }
  }
  // Lo de poco texto que fue al final no ocupa lugar: el recorte se completa con lo que sigue en la
  // ampliada (notas con texto, respetando el tope por medio, por tema y de cripto), para que haya
  // tantas notas completas como pide el período.
  const T = tamanoDe(horas);
  const llenas = d.notas.filter((n) => n.portada && !n.al_final);
  const porFuente = new Map<string, number>();
  const porTema = new Map<string, number>();
  const cruces = new Set<string>();
  let cripto = 0;
  const contar = (n: Nota) => {
    porFuente.set(n.fuente, (porFuente.get(n.fuente) ?? 0) + 1);
    porTema.set(n.tema, (porTema.get(n.tema) ?? 0) + 1);
    if (n.cruce) cruces.add(n.cruce);
    if (esCripto(n)) cripto++;
  };
  llenas.forEach(contar);
  let faltan = T.ideal - llenas.length;
  for (const n of [...d.notas].filter((x) => !x.portada && x.ampliada).sort((a, b) => (b.puntaje0 ?? b.puntaje) - (a.puntaje0 ?? a.puntaje))) {
    if (faltan <= 0) break;
    const largo = n.largo ?? (n.abstract ?? n.resumen ?? "").length;
    if ((largo < LARGO_MINIMO && !n.editada) || ed[n.url]?.alcanza === false) continue;
    if ((porFuente.get(n.fuente) ?? 0) >= POR_FUENTE || (porTema.get(n.tema) ?? 0) >= T.cupo[n.tema] || (n.cruce && cruces.has(n.cruce)) || (esCripto(n) && cripto >= T.cripto)) continue;
    n.portada = true;
    n.razones = [...n.razones.filter((r) => !r.startsWith("entra en lugar")), "entra en lugar de una nota con poco texto"];
    contar(n);
    faltan--;
  }
  // Lo que el estudio decide a mano (lib/a-mano.ts): va por encima de todo lo anterior.
  const arriba = Math.max(...d.notas.map((n) => n.puntaje)) + 1;
  for (const n of d.notas) {
    if (A_MANO.subir.some((r) => r.test(n.titulo)) && (n.portada || n.ampliada)) {
      n.portada = true;
      delete n.al_final;
      n.puntaje = arriba;
    } else if (A_MANO.bajar.some((r) => r.test(n.titulo))) {
      n.puntaje = Math.min(n.puntaje, n.puntaje0 ?? n.puntaje) - 500;
    }
  }
  d.notas.sort((a, b) => b.puntaje - a.puntaje);
  // Los datos en castellano, en inglés: lo fijo (ciudades, países, dueños de los medios) y lo que tradujo
  // el agente traductor. Lo que sale de una fórmula ("sede de Google") lo traduce la página.
  const { traduccionesFijas } = await import("./traducciones-fijas");
  d.trad_en = { ...traduccionesFijas(), ...trad };
}

export const claveRadar = (horas: number) => `radar/v${VERSION_CURADURIA}/${horas}.json`;
const PERIODOS_GUARDADOS = [48, 168, 720];

export async function radaresGuardados(): Promise<Array<{ horas: number; d: Radar }>> {
  const { leerJSON } = await import("./store");
  const out = await Promise.all(PERIODOS_GUARDADOS.map(async (horas) => ({ horas, d: await leerJSON<Radar>(claveRadar(horas)).catch(() => null) })));
  return out.filter((x): x is { horas: number; d: Radar } => !!x.d);
}

// Después del armado: vuelve a aplicar lo de la redacción sobre los radares guardados, para que la
// página cambie ya, sin esperar a que se rearmen.
export async function reaplicarRedaccion(): Promise<void> {
  const { escribirJSON } = await import("./store");
  const { armarHilos, escribirHilos } = await import("./hilos");
  for (const { horas, d } of await radaresGuardados()) {
    await aplicarRedaccion(d, horas);
    const escritos = await escribirHilos(armarHilos(d.notas, d.hilos_ia), horas).catch(() => ({}));
    d.hilos_escritos = Object.fromEntries(Object.entries(escritos).map(([id, w]) => [id, { es: w.es, en: w.en }]));
    await escribirJSON(claveRadar(horas), d).catch((e) => console.error(`[news_405] no se pudo guardar ${claveRadar(horas)}`, e));
  }
}

// Historial: cada día se guarda lo curado (recorte y ampliada), para que la semana y el mes no dependan
// de cuánto guarda cada feed (la mayoría tiene solo los últimos días). Lo escribe el schedule radar-largo.
export async function guardarHistorial(d: Radar): Promise<number> {
  const { leerJSON, escribirJSON, hoyBA } = await import("./store");
  const clave = `historial/${hoyBA()}.json`;
  const previos = (await leerJSON<Item[]>(clave)) ?? [];
  const nuevos: Item[] = d.notas
    .filter((n) => n.portada || n.ampliada)
    .map((n) => ({ fuente: n.fuente, tema: n.tema, titulo: n.titulo, url: n.url, fecha: n.fecha, resumen: n.resumen, imagen: n.imagen, quien: n.quien, donde: n.donde, ecos: n.ecos }));
  const todos = [...new Map([...previos, ...nuevos].map((it) => [it.url, it])).values()];
  await escribirJSON(clave, todos);
  return todos.length;
}

async function leerHistorial(horas: number): Promise<Item[]> {
  const { leerJSON, listar } = await import("./store");
  const desde = new Date(Date.now() - horas * 3.6e6).toISOString().slice(0, 10);
  const claves = (await listar("historial/")).filter((k) => k.slice(-15, -5) >= desde);
  const dias = await Promise.all(claves.map((k) => leerJSON<Item[]>(k).catch(() => null)));
  return dias.flatMap((d) => d ?? []);
}

async function armarRadar(horas: number): Promise<Radar> {
  const lectura = await leerTodo({ horas });
  const errores = lectura.errores;
  let items = lectura.items;
  // El historial va primero: si una nota está en los dos, gana la lectura de hoy (trae votos y me gusta).
  if (horas > 48) items = (await leerHistorial(horas).catch(() => [] as Item[])).concat(items);
  const unicos = [...new Map(items.map((it) => [it.url, it])).values()];
  const filtrado = filtrar(unicos);
  const { temas, primeros, temaDe } = cruzar(filtrado.pasan);
  const mediosDe = new Map(temas.map((t) => [t.id, t.fuentes.length]));

  const notas: Nota[] = filtrado.pasan.map((it) => {
    const cruce = temaDe.get(it.url);
    const medios = cruce ? mediosDe.get(cruce) ?? 1 : 1;
    const c = curar(it, { medios, horas });
    const u = ubicarItem(it);
    return {
      id: idDe(it.url),
      titulo: it.titulo,
      url: it.url,
      fuente: it.fuente,
      tema: c.tema ?? it.tema,
      fecha: it.fecha,
      resumen: it.resumen,
      imagen: mejorImagen(it),
      imagen_de: it.imagenDe,
      lugar: u?.lugar,
      motivo_lugar: u?.motivo,
      puntaje: c.puntaje,
      clase: c.clase,
      razones: c.razones,
      portada: false,
      under: c.under,
      quien: it.quien,
      donde: it.donde,
      ecos: it.ecos,
      cruce,
      confirmacion: it.primaria ? "oficial" : medios > 1 ? "varios_medios" : "una_fuente",
      oficial: it.primaria ? new URL(it.url).hostname.replace(/^www\./, "") : undefined,
    };
  });
  notas.sort((a, b) => b.puntaje - a.puntaje);
  // El recorte y la ampliada, con el tamaño del período (hoy ~9, semana ~14, mes ~24): una nota por
  // cruce, cupo por tema, máximo por fuente y lugar para el under. Ver recortar() en curaduria.ts.
  recortar(notas, horas);

  // El rastro: se abren las notas de los cruces más calientes y las de portada. citasDe recuerda lo
  // leído, así que cada nota se pide una sola vez aunque esté en un cruce y en portada.
  const cruces = temas.slice(0, 12);
  const rastros = await deA(cruces, 4, (t) => rastrear(t).catch(() => undefined));
  const aLeer = notas
    .filter((n) => (n.portada || n.ampliada) && !n.fuente.startsWith("GitHub "))
    .slice(0, horas > 200 ? 96 : horas > 48 ? 64 : 44);
  // De un post de X se lee la nota a la que lleva (el blog, el changelog), no el post.
  await deA(aLeer.filter((n) => n.fuente.startsWith("X ")), 6, async (n) => {
    const link = n.imagen_de ?? (await linkDelPost(n.url));
    if (link) n.enlace = link;
  });
  const leidas = await deA(aLeer, 8, (n) => citasDe(n.enlace ?? n.url).catch(() => undefined));
  // Si el sitio no deja leer la página pero el feed trae la nota entera, el brief sale del feed: es el
  // texto que publica el mismo medio.
  const cuerpos = new Map(unicos.filter((it) => it.cuerpo).map((it) => [it.url, it.cuerpo!]));
  aLeer.forEach((n, k) => {
    const cu = cuerpos.get(n.url);
    if (!cu || n.enlace) return;
    const c = leidas[k];
    if (!c) leidas[k] = { dominios: [], leida: false, parrafos: cu };
    else if (!c.parrafos?.length) leidas[k] = { ...c, parrafos: cu };
  });
  // Lo que encontró el buscador (agent/subagents/buscador) para las notas que no se pudieron leer: la
  // fuente original o la misma noticia en otro medio. Va si de la página y del feed salió poco.
  const { leerBuscadas } = await import("./editor");
  const buscadas = await leerBuscadas().catch(() => ({}) as Awaited<ReturnType<typeof leerBuscadas>>);
  aLeer.forEach((n, k) => {
    const alt = buscadas[n.url]?.texto;
    const c = leidas[k];
    if (!alt || (c?.parrafos ?? []).join(" ").length >= alt.parrafos.join(" ").length) return;
    leidas[k] = { ...(c ?? { dominios: [], leida: false }), parrafos: alt.parrafos };
    n.brief_de = alt.sitio;
  });

  // Imágenes pobres: un post de X con video trae el primer cuadro (un "Introducing" sobre negro). Si el
  // post linkea a un sitio, se usa la imagen de ese sitio.
  // Las notas viejas (del historial) no traen ese link: se le pregunta a FxTwitter por el post.
  const VIDEO = /(amplify_video_thumb|ext_tw_video_thumb|tweet_video_thumb)/;
  await deA(notas.filter((n) => (n.portada || n.ampliada) && (n.imagen_de || (n.imagen && VIDEO.test(n.imagen)))), 6, async (n) => {
    const link = n.enlace ?? n.imagen_de ?? (await linkDelPost(n.url));
    const c = link ? await citasDe(link).catch(() => undefined) : undefined;
    if (c?.imagen) n.imagen = c.imagen;
  });
  for (const n of notas) delete n.imagen_de;
  // Marcas cuya portada es solo un texto ("Introducing…"): va el logo. Se suma acá cuando aparece otra.
  for (const n of notas) {
    const logo = LOGOS.find((l) => l.fuente.test(n.fuente) || l.sitio.test(n.url));
    if (logo) n.imagen = logo.imagen;
  }

  // Si el medio no deja leer la nota (403, muro), el brief sale de la misma noticia en otro medio del cruce.
  const prestados = await deA(aLeer, 6, async (n, k) => {
    if (leidas[k]?.parrafos?.length || !n.cruce) return undefined;
    for (const o of notas.filter((x) => x.cruce === n.cruce && x.url !== n.url).slice(0, 4)) {
      const c = await citasDe(o.url).catch(() => undefined);
      if (c?.parrafos && c.parrafos.length >= 2) return { fuente: o.fuente, parrafos: c.parrafos };
    }
    return undefined;
  });

  // Lo que un sitio repite en todas sus páginas (el pie de cada changelog) no es de ninguna noticia.
  const porSitio = new Map<string, string[][]>();
  aLeer.forEach((n, k) => {
    const ps = leidas[k]?.parrafos;
    if (!ps?.length) return;
    const s = sitioDe(n.enlace ?? n.url);
    porSitio.set(s, [...(porSitio.get(s) ?? []), ps]);
  });
  const plantilla = new Map([...porSitio].map(([s, pp]) => [s, repetidas(pp)]));

  aLeer.forEach((n, k) => {
    const c = leidas[k];
    if (!c) return;
    if (!c.parrafos?.length && prestados[k]) { c.parrafos = prestados[k]!.parrafos; n.brief_de = prestados[k]!.fuente; }
    n.citas = c.dominios.slice(0, 6);
    n.citas_leidas = c.leida;
    // Si se leyó el blog de un post de X, el brief sale entero del blog (el texto del post queda en la bajada).
    const delEnlace = Boolean(n.enlace && (c.parrafos?.length ?? 0) >= 2);
    if (n.enlace) n.primaria = { url: n.enlace, sitio: sitioDe(n.enlace) };
    if (delEnlace) n.brief_de = n.primaria!.sitio;
    const r = resumir(n.titulo, delEnlace ? undefined : n.resumen, c.parrafos, plantilla.get(sitioDe(n.enlace ?? n.url)));
    if (c.parrafos?.length) {
      TEXTOS.set(n.url, c.parrafos);
      n.largo = c.parrafos.join(" ").length;
    }
    n.abstract = r.abstract;
    if (r.puntos.length) n.puntos = r.puntos;
    n.imagen ??= c.imagen;
    const citada = citaOficial(c, n.titulo);
    const oficial = n.confirmacion === "oficial" ? undefined : citada;
    if (oficial) Object.assign(n, { confirmacion: "oficial", oficial });
    // La fuente original de una nota de un medio: la página oficial que cita.
    const urlOficial = citada && c.dominios.find((d) => d.dominio === citada)?.url;
    if (!n.primaria && urlOficial) n.primaria = { url: urlOficial, sitio: citada! };
  });

  // Un brief de un solo párrafo no alcanza para entender la noticia: si hay fuente original y no es lo
  // que ya se leyó, se lee esa y el brief sale de ahí (con su nombre).
  const parrafosDe = (t?: string) => (t ? t.split("\n\n").length : 0);
  await deA(aLeer.filter((n) => n.primaria && n.primaria.url !== (n.enlace ?? n.url) && parrafosDe(n.abstract) < 2), 6, async (n) => {
    const c = await citasDe(n.primaria!.url).catch(() => undefined);
    if (!c?.parrafos?.length) return;
    const r = resumir(n.titulo, n.resumen, c.parrafos);
    if (parrafosDe(r.abstract) <= parrafosDe(n.abstract)) return;
    TEXTOS.set(n.url, c.parrafos);
    n.largo = c.parrafos.join(" ").length;
    n.abstract = r.abstract;
    if (r.puntos.length) n.puntos = r.puntos;
    n.brief_de = n.primaria!.sitio;
  });

  // El recorte es para entender la noticia sin salir del diario. Una nota de un medio que no se deja
  // leer (queda la bajada sola) le deja su lugar a la mejor de la ampliada del mismo tema que sí se
  // leyó; pasa a la ampliada, con su aviso. Los posts de X se quedan: ahí el post es la noticia.
  const leible = (n: Nota) => parrafosDe(n.abstract) >= 2;
  for (const n of notas.filter((x) => x.portada && !leible(x) && !x.fuente.startsWith("X "))) {
    const r = notas.find(
      (x) =>
        x.ampliada && !x.portada && x.tema === n.tema && leible(x) &&
        !(x.cruce && notas.some((y) => y.portada && y.cruce === x.cruce)) &&
        notas.filter((y) => y.portada && y.fuente === x.fuente).length < POR_FUENTE &&
        !(esCripto(x) && !esCripto(n)),
    );
    if (!r) continue;
    n.portada = false;
    n.ampliada = true;
    r.portada = true;
  }

  // Un cruce donde todos citan lo mismo es una sola fuente repetida, salvo que esa fuente sea la oficial.
  cruces.forEach((t, k) => {
    const r = rastros[k];
    if (!r) return;
    for (const n of notas) {
      if (n.cruce !== t.id || n.confirmacion === "oficial") continue;
      const oficial = citaOficial({ dominios: r.comunes.map((d) => ({ dominio: d, url: "", veces: 1 })), leida: true }, n.titulo);
      if (oficial) Object.assign(n, { confirmacion: "oficial", oficial });
      else n.confirmacion = DESDE_VEREDICTO[r.veredicto];
    }
  });

  const fuentes = new Map<string, FuenteResumen>();
  const fila = (nombre: string, tema: Tema) => {
    if (!fuentes.has(nombre)) fuentes.set(nombre, { nombre, tema, leidas: 0, pasaron: 0, en_portada: 0 });
    return fuentes.get(nombre)!;
  };
  for (const it of unicos) fila(it.fuente, it.tema).leidas++;
  for (const n of notas) {
    const r = fila(n.fuente, n.tema);
    r.pasaron++;
    if (n.portada) r.en_portada++;
  }

  const duenos: Record<string, Dueno> = {};
  for (const nombre of fuentes.keys()) {
    const d = duenoDe(nombre);
    if (d) duenos[nombre] = d;
  }

  return {
    generado: new Date().toISOString(),
    horas,
    notas,
    // Del rastro, a la página solo le sirve a quién cita cada medio: sin el texto de la nota (pesaba ~1 MB).
    cruces: cruces.map((t, k) => {
      const r = rastros[k];
      return { ...t, rastro: r && { ...r, items: r.items.map((it) => ({ ...it, citas: { dominios: it.citas.dominios, leida: it.citas.leida } })) } };
    }),
    primeros,
    descartados: { total: filtrado.descartes.length, porMotivo: filtrado.porMotivo, muestra: filtrado.descartes.slice(0, 80) },
    fuentes: [...fuentes.values()].sort((a, b) => b.en_portada - a.en_portada || b.leidas - a.leidas),
    errores,
    duenos,
  };
}

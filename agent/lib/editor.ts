// Los datos de la redacción de agentes: qué notas faltan editar, lo que editaron, el orden que decidió
// el jefe de redacción y las traducciones. Acá no hay modelo: los que escriben son los subagentes de
// eve (agent/subagents/editor, jefe, traductor y redactor), coordinados por el armado
// (agent/tools/armar_diario.ts), que corre cada 3 horas (agent/schedules/armado.ts).

export interface Editada {
  titulo: string;
  brief: string[];
  hechos: string[];
  involucrados: Array<{ nombre: string; rol: string }>;
}
export interface NotaEditada {
  firma: string; // cambia si cambia el texto leído: entonces se vuelve a editar
  fecha: string;
  alcanza: boolean; // si el texto daba para el formato completo
  ok?: boolean; // si pasó el control de formato e idioma: si no, no se publica (y no se vuelve a pagar)
  es: Editada;
  en: Editada;
}
// Una nota curada que espera al editor, con el texto que se leyó de la fuente.
export interface Pendiente {
  url: string;
  firma: string;
  titulo: string;
  fuente: string;
  sitio: string; // de dónde sale el texto (el blog de un post de X, por ejemplo)
  texto: string;
  recorte: boolean;
  visto: string;
}
export interface Orden {
  fecha: string;
  orden: string[]; // urls del recorte de hoy, de la más importante a la menos
  bajar: Array<{ url: string; motivo: string }>;
}

// Lo que encontró el buscador para una nota que no se pudo leer. Sin "texto": buscó y no hubo suerte (no
// se vuelve a buscar hasta que pase una semana).
export interface Buscada {
  fecha: string;
  texto?: { url: string; sitio: string; parrafos: string[] };
}

export const CLAVES = {
  buscadas: "editor/buscadas.json",
  pendientes: "editor/pendientes.json",
  notas: "editor/notas-v1.json",
  orden: "editor/orden.json",
  traducciones: "editor/traducciones-en.json",
  titulares: "editor/titulares-v2.json", // v2: con quién publica y en tercera persona
};

// El título y la bajada de una nota que el editor todavía no armó, en los dos idiomas (los escribe el
// titulero). La firma es la del título original: si cambia, se vuelve a pedir.
export interface Titular {
  firma: string;
  fecha: string;
  mala?: boolean; // quedó en primera persona: no se muestra; se pide de nuevo hasta dos veces
  intentos?: number;
  es: { titulo: string; bajada: string };
  en: { titulo: string; bajada: string };
}

export function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 0x01000193) >>> 0;
  return h.toString(36);
}

async function leer<T>(clave: string, vacio: T): Promise<T> {
  const { leerJSON } = await import("./store");
  return (await leerJSON<T>(clave).catch(() => null)) ?? vacio;
}
async function escribir(clave: string, v: unknown): Promise<void> {
  const { escribirJSON } = await import("./store");
  await escribirJSON(clave, v).catch((e) => console.error(`[news_405] no se pudo guardar ${clave}`, e));
}

export const leerEditadas = () => leer<Record<string, NotaEditada>>(CLAVES.notas, {});
export const leerPendientes = () => leer<Record<string, Pendiente>>(CLAVES.pendientes, {});
export const leerOrden = () => leer<Orden | null>(CLAVES.orden, null);
export const leerBuscadas = () => leer<Record<string, Buscada>>(CLAVES.buscadas, {});
export async function guardarBuscadas(nuevas: Record<string, Buscada>): Promise<void> {
  if (!Object.keys(nuevas).length) return;
  const limite = Date.now() - 30 * 864e5;
  const todo = Object.fromEntries(Object.entries({ ...(await leerBuscadas()), ...nuevas }).filter(([, v]) => Date.parse(v.fecha) > limite));
  await escribir(CLAVES.buscadas, todo);
}
export const leerTraducciones = () => leer<Record<string, string>>(CLAVES.traducciones, {});
export const leerTitulares = () => leer<Record<string, Titular>>(CLAVES.titulares, {});
export async function guardarTitulares(nuevos: Record<string, Titular>): Promise<void> {
  if (!Object.keys(nuevos).length) return;
  const limite = Date.now() - 40 * 864e5;
  const todo = Object.fromEntries(Object.entries({ ...(await leerTitulares()), ...nuevos }).filter(([, v]) => Date.parse(v.fecha) > limite));
  await escribir(CLAVES.titulares, todo);
}

// Al armar el radar: anota las notas curadas que el editor todavía no hizo (o cuyo texto cambió).
// Se suman a las que ya esperaban; lo de más de 10 días se va (el mes también se lee editado).
export async function anotarPendientes(notas: Array<{ url: string; titulo: string; fuente: string; brief_de?: string; abstract?: string; portada?: boolean }>, textos: Map<string, string[]>): Promise<void> {
  const [editadas, previas] = await Promise.all([leerEditadas(), leerPendientes()]);
  const ahora = new Date().toISOString();
  const limite = Date.now() - 10 * 864e5;
  const out: Record<string, Pendiente> = Object.fromEntries(Object.entries(previas).filter(([u, p]) => Date.parse(p.visto) > limite && (editadas[u]?.firma !== p.firma || reeditar(editadas[u]))));
  for (const n of notas) {
    const texto = (textos.get(n.url) ?? (n.abstract ? n.abstract.split(/\n\n+/) : [])).join("\n\n").slice(0, 9000);
    if (!texto) continue;
    const firma = hash(n.titulo + "\n" + texto);
    if (editadas[n.url]?.firma === firma && !reeditar(editadas[n.url])) {
      delete out[n.url];
      continue;
    }
    out[n.url] = { url: n.url, firma, titulo: n.titulo, fuente: n.fuente, sitio: n.brief_de ?? n.fuente.replace(/^X /, ""), texto, recorte: !!n.portada || !!out[n.url]?.recorte, visto: ahora };
  }
  await escribir(CLAVES.pendientes, out);
}

export async function guardarEditadas(nuevas: Record<string, NotaEditada>): Promise<void> {
  if (!Object.keys(nuevas).length) return;
  const previas = await leerEditadas();
  const limite = Date.now() - 40 * 864e5;
  const todo = Object.fromEntries(Object.entries({ ...previas, ...nuevas }).filter(([, v]) => Date.parse(v.fecha) > limite));
  await escribir(CLAVES.notas, todo);
  const pend = await leerPendientes();
  for (const u of Object.keys(nuevas)) delete pend[u];
  await escribir(CLAVES.pendientes, pend);
}

export const guardarOrden = (o: Orden) => escribir(CLAVES.orden, o);

export async function guardarTraducciones(nuevas: Record<string, string>): Promise<void> {
  if (!Object.keys(nuevas).length) return;
  await escribir(CLAVES.traducciones, { ...(await leerTraducciones()), ...nuevas });
}

// ---------- Controles del formato, en código ----------
// El editor tiene instrucciones claras, pero lo que sale se revisa igual: si no cumple, se le pide que
// la rehaga una vez; si igual no cumple, no se publica esa edición: la nota sale con el formato armado
// del texto de la fuente.

const PALABRAS_ES = /\b(el|la|los|las|de|del|que|para|con|una|por|sus|según|también|empresa)\b/gi;
const PALABRAS_EN = /\b(the|of|and|to|with|for|its|their|which|company|also|from)\b/gi;
function idioma(s: string): "es" | "en" | "?" {
  const es = (s.match(PALABRAS_ES) ?? []).length + (s.match(/[áéíóúñ¿¡]/gi) ?? []).length;
  const en = (s.match(PALABRAS_EN) ?? []).length;
  if (es + en < 3) return "?";
  return es > en * 1.5 ? "es" : en > es * 1.5 ? "en" : "?";
}

// Primera persona de quien anuncia ("our new model", "lanzamos"): el diario no habla por la empresa.
const PRIMERA = /\b(we|we're|we've|our|ours|i'm|i've|nuestr[oa]s?|nosotros|lanzamos|presentamos|sacamos|estamos)\b/i;

// Publicidad: invitaciones al lector y frases de venta. El diario es neutro.
const VENTA = /(?<!\p{L})(enjoy|check (it )?out|don't miss|game[- ]changer|disfrutá|probalo|descubrí|no te lo pierdas|imperdible)(?!\p{L})/iu;

// Emojis (no ©, ® ni ™, que vienen en los nombres de productos) y lo que está fuera de una cita.
export const EMOJI = /(?![\u00A9\u00AE\u2122])\p{Extended_Pictographic}/u;
export const fueraDeCita = (s: string) => s.replace(/“[^”]*”|"[^"]*"|«[^»]*»|‘[^’]*’/g, " ");
const vozMalaTexto = (s: string) => EMOJI.test(s) || PRIMERA.test(fueraDeCita(s)) || VENTA.test(fueraDeCita(s));

// Una nota editada que habla como la empresa ("our new model"), tiene emojis o suena a publicidad no se
// publica. Las editadas antes de este control (ok) se vuelven a editar una vez; si el editor tampoco lo
// resuelve, queda ok: false y no se vuelve a pedir (no se paga dos veces).
export function vozMala(e: { es: Editada; en: Editada }): boolean {
  return (["es", "en"] as const).some((l) => [e[l].titulo, ...e[l].brief, ...e[l].hechos].some(vozMalaTexto));
}
export const reeditar = (e: NotaEditada | undefined) => !!e && e.ok !== false && vozMala(e);

export function problemas(e: { es: Editada; en: Editada }, hechosPedidos: number): string[] {
  const p: string[] = [];
  for (const l of ["es", "en"] as const) {
    const v = e[l];
    if (!v.titulo.trim()) p.push(`${l}: falta el título`);
    if (v.brief.length < 2) p.push(`${l}: el brief tiene que tener dos párrafos, aunque sean cortos`);
    if (v.hechos.length < Math.max(2, hechosPedidos - 2)) p.push(`${l}: faltan hechos (pedí ${hechosPedidos})`);
    if (v.hechos.length > 8) p.push(`${l}: como mucho 8 hechos`);
    const fuera = fueraDeCita;
    const emoji = [v.titulo, ...v.brief, ...v.hechos].find((s) => EMOJI.test(s));
    if (emoji) p.push(`${l}: sacá los emojis ("${emoji.slice(0, 60)}")`);
    const yo = [v.titulo, ...v.brief, ...v.hechos].find((s) => PRIMERA.test(fuera(s)));
    if (yo) p.push(`${l}: está en primera persona, como si lo dijera la empresa ("${yo.slice(0, 70)}"); escribí en tercera persona quién hizo qué, o poné la frase entre comillas como cita`);
    const venta = [v.titulo, ...v.brief, ...v.hechos].find((s) => VENTA.test(fuera(s)));
    if (venta) p.push(`${l}: suena a publicidad ("${venta.slice(0, 70)}"); el diario es neutro: solo hechos, sin invitar al lector`);
    const otro = l === "es" ? "en" : "es";
    const malos = [v.titulo, ...v.brief, ...v.hechos].filter((s) => idioma(s) === otro);
    if (malos.length) p.push(`${l}: hay texto en el otro idioma: "${malos[0].slice(0, 80)}"`);
  }
  return p;
}

// Cuántos hechos pedir según el largo del texto de la fuente.
export function hechosPara(texto: string): number {
  const n = texto.length;
  return n > 6000 ? 8 : n > 4000 ? 7 : n > 2500 ? 6 : n > 1500 ? 5 : n > 700 ? 4 : 3;
}

// ---------- Lo que hay que traducir ----------
// Los datos del diario que están escritos solo en castellano. Se juntan de lo que se sirve (radares y
// ediciones) y el traductor los pasa al inglés una sola vez.
const CLAVES_TEXTO = new Set(["kicker", "motivo", "motivo_lugar", "interes", "cuando", "ciudad", "pais", "dueno", "tipo", "financiamiento", "sede", "quien"]);
const PARECE_ES = /\b(de|del|la|las|los|el|que|para|con|una|por|se|es|sus?|y)\b|[áéíóúñ¿¡]/i;

export function textosEnCastellano(raiz: unknown): string[] {
  const out = new Set<string>();
  const ver = (v: unknown, clave: string, padre: string) => {
    if (typeof v === "string") {
      const t = v.trim();
      const sirve = CLAVES_TEXTO.has(clave) || (clave === "titulo" && padre === "fuentes");
      if (sirve && t.length > 1 && t.length < 600 && (clave === "ciudad" || clave === "pais" || clave === "kicker" || PARECE_ES.test(t))) out.add(t);
      return;
    }
    if (Array.isArray(v)) return v.forEach((x) => ver(x, clave, clave));
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if ("es" in o && "en" in o) return; // ya viene en los dos idiomas
      for (const [k, x] of Object.entries(o)) ver(x, k, clave);
    }
  };
  ver(raiz, "", "");
  return [...out];
}

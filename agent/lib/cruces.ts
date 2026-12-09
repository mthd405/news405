// Cruce de fuentes sin modelo: agrupa los items que hablan de lo mismo, aunque vengan de medios
// distintos, y marca quién lo tuvo primero. Un tema es "caliente" cuando lo levantan dos o más
// fuentes independientes. Con eso se ve qué se está moviendo y quién llega antes.

import type { Item } from "./lectores";
import { SEDES_CLAVES } from "./lugares";

const VACIAS = new Set(
  `the a an and or of to in on for with from by at as is are was were be been its it this that these those
  into over after before about new how why what who when where your our their his her they you we not but
  has have had will can could would should may might just more most than then out off up down all any some
  says said say year years day days week weeks first last best top now still also only very much many
  make makes made using use uses used get gets got show shows shown launch launches launched adds add added
  2025 2026 2027 here there each every other another back like into onto via per between
  el la los las un una unos unas y o de del al en con por para sin sobre como que se su sus es son fue
  ya más menos muy este esta estos estas ese esa eso lo le les nos`
    .split(/\s+/)
    .filter(Boolean),
);

const ENTIDADES = new Set(SEDES_CLAVES.map((k) => k.toLowerCase()));

function terminos(texto: string): Set<string> {
  const out = new Set<string>();
  for (const m of texto.toLowerCase().matchAll(/[\p{L}\p{N}][\p{L}\p{N}.+-]*[\p{L}\p{N}]|[\p{L}\p{N}]/gu)) {
    const w = m[0];
    if (w.length < 3 || VACIAS.has(w) || /^\d+$/.test(w)) continue;
    out.add(w.replace(/'s$/, ""));
  }
  return out;
}

// Nombres propios del título: palabras en mayúscula que no abren la oración (Kennedy, Assad, Roblox).
// Los títulos en "Title Case" ponen todo en mayúscula, así que solo cuentan si la palabra también
// aparece en mayúscula en el otro título del par.
// Palabras que van en mayúscula pero no identifican un tema.
const PROPIOS_GENERICOS = new Set(
  "london paris new awards award wins gallery museum center centre report american british canadian european".split(" "),
);

function propios(titulo: string): Set<string> {
  const out = new Set<string>();
  const palabras = titulo.split(/\s+/).slice(1);
  for (const p of palabras) {
    const w = p.replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}]+$/gu, "").replace(/['’]s$/, "");
    if (/^\p{Lu}/u.test(w) && w.length >= 3 && !PROPIOS_GENERICOS.has(w.toLowerCase())) out.add(w.toLowerCase());
  }
  return out;
}

export interface Tema {
  id: string;
  etiqueta: string; // palabras compartidas, para nombrar el tema
  fuentes: string[]; // fuentes distintas que lo levantaron, en orden de llegada
  primero: { fuente: string; fecha?: string; titulo: string; url: string };
  ventaja_min?: number; // minutos entre el primero y el segundo medio distinto
  items: Array<{ fuente: string; fecha?: string; titulo: string; url: string }>;
  calor: number; // fuentes distintas, con un plus por votos en Hacker News
}

export interface Cruce {
  temas: Tema[];
  // Quién llega primero: cuántas veces cada fuente fue la primera en un tema caliente.
  primeros: Array<{ fuente: string; veces: number; ventaja_media_min?: number }>;
  temaDe: Map<string, string>; // url → id de tema
}

// Dos items están cerca en el tiempo si salieron con menos de 36 horas de diferencia.
function cercanos(a: Item, b: Item): boolean {
  if (!a.fecha || !b.fecha) return true;
  return Math.abs(Date.parse(a.fecha) - Date.parse(b.fecha)) < 36 * 3600 * 1000;
}

export function cruzar(items: Item[]): Cruce {
  // Solo títulos: con la bajada aparecen cruces falsos ("wall street", "house stories").
  const docs = items.map((it) => ({ it, t: terminos(it.titulo), p: propios(it.titulo) }));
  const df = new Map<string, number>();
  for (const d of docs) for (const w of d.t) df.set(w, (df.get(w) ?? 0) + 1);
  const raro = (w: string) => {
    const n = df.get(w) ?? 0;
    return n >= 2 && n <= 6;
  };

  // Pares candidatos: fuentes distintas con al menos dos términos raros en común. Una sola empresa
  // en común no alcanza ("Amazon" aparece en notas que no tienen nada que ver entre sí).
  const comunesDe = (i: number, j: number) => [...docs[i].t].filter((w) => docs[j].t.has(w) && raro(w));
  const enlazados = (i: number, j: number) => {
    if (docs[i].it.fuente === docs[j].it.fuente) return false;
    const c = comunesDe(i, j);
    // al menos un nombre propio compartido: "report finds rise" o "social posts" no son un mismo tema
    const nombre = c.some((w) => docs[i].p.has(w) && docs[j].p.has(w));
    return c.length >= 2 && nombre && (c.some((w) => ENTIDADES.has(w)) || c.length >= 3 || cercanos(docs[i].it, docs[j].it));
  };
  const pares: Array<[number, number, number]> = [];
  for (let i = 0; i < docs.length; i++)
    for (let j = i + 1; j < docs.length; j++) if (enlazados(i, j)) pares.push([i, j, comunesDe(i, j).length]);
  pares.sort((x, y) => y[2] - x[2]);

  // Se agrupan de a pares, los más parecidos primero. Dos grupos se juntan solo si al menos la mitad
  // de sus pares cruzados están enlazados: así no se encadenan temas distintos ("open source" con
  // "firmware" con "NHS") por un eslabón suelto.
  const grupoDe = docs.map((_, i) => i);
  const miembros = new Map<number, number[]>(docs.map((_, i) => [i, [i]]));
  for (const [i, j] of pares) {
    const a = grupoDe[i];
    const b = grupoDe[j];
    if (a === b) continue;
    const A = miembros.get(a)!;
    const B = miembros.get(b)!;
    let si = 0;
    for (const x of A) for (const y of B) if (enlazados(x, y)) si++;
    if (si * 2 < A.length * B.length) continue;
    for (const y of B) grupoDe[y] = a;
    A.push(...B);
    miembros.delete(b);
  }
  const grupos = miembros;

  const temas: Tema[] = [];
  const temaDe = new Map<string, string>();
  for (const idx of grupos.values()) {
    const fuentesDistintas = new Set(idx.map((i) => docs[i].it.fuente));
    if (fuentesDistintas.size < 2) continue;
    const its = idx
      .map((i) => docs[i].it)
      .sort((a, b) => (a.fecha ?? "9").localeCompare(b.fecha ?? "9"));
    // etiqueta: términos raros que aparecen en más de un item del grupo
    const cuenta = new Map<string, number>();
    for (const i of idx) for (const w of docs[i].t) if (raro(w)) cuenta.set(w, (cuenta.get(w) ?? 0) + 1);
    const etiqueta = [...cuenta]
      .filter(([, n]) => n >= 2)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([w]) => w)
      .join(" · ");
    const orden: string[] = [];
    for (const it of its) if (!orden.includes(it.fuente)) orden.push(it.fuente);
    const primero = its[0];
    const segundo = its.find((x) => x.fuente !== primero.fuente);
    const ventaja =
      primero.fecha && segundo?.fecha
        ? Math.round((Date.parse(segundo.fecha) - Date.parse(primero.fecha)) / 60000)
        : undefined;
    const hn = its.find((x) => x.fuente === "Hacker News")?.puntaje ?? 0;
    // Id estable (sale del link de la primera nota): el mismo cruce tiene el mismo id en hoy, semana y mes.
    let hash = 2166136261;
    for (let i = 0; i < primero.url.length; i++) hash = Math.imul(hash ^ primero.url.charCodeAt(i), 16777619);
    const id = `t${(hash >>> 0).toString(36)}`;
    its.forEach((x) => temaDe.set(x.url, id));
    temas.push({
      id,
      etiqueta: etiqueta || primero.titulo.slice(0, 40),
      fuentes: orden,
      primero: { fuente: primero.fuente, fecha: primero.fecha, titulo: primero.titulo, url: primero.url },
      ventaja_min: ventaja,
      items: its.map((x) => ({ fuente: x.fuente, fecha: x.fecha, titulo: x.titulo, url: x.url })),
      calor: orden.length + Math.min(2, hn / 300),
    });
  }
  temas.sort((a, b) => b.calor - a.calor);

  const prim = new Map<string, { veces: number; ventajas: number[] }>();
  for (const t of temas) {
    const p = prim.get(t.primero.fuente) ?? { veces: 0, ventajas: [] };
    p.veces++;
    if (t.ventaja_min != null) p.ventajas.push(t.ventaja_min);
    prim.set(t.primero.fuente, p);
  }
  const primeros = [...prim]
    .map(([fuente, p]) => ({
      fuente,
      veces: p.veces,
      ventaja_media_min: p.ventajas.length ? Math.round(p.ventajas.reduce((a, b) => a + b, 0) / p.ventajas.length) : undefined,
    }))
    .sort((a, b) => b.veces - a.veces);

  return { temas, primeros, temaDe };
}

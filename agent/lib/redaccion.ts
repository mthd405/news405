// La "redacción": bandeja de links del grupo, lecciones aprendidas, registro de actividad
// de los agentes y ediciones. Todo vive en el store (Vercel Blob o .data/ en local).

import { agregarALista, ahoraISO, escribirJSON, hoyBA, leerJSON, listar } from "./store";
import type { Edicion, EdicionGuardada } from "./schema";

// ---------- bandeja: lo que el equipo manda al grupo de Telegram ----------

export interface LinkBandeja {
  url: string;
  nota?: string; // lo que escribió la persona junto al link
  quien: string;
  fecha: string;
  usado_en?: number; // número de edición donde entró
}

export async function guardarLink(l: Omit<LinkBandeja, "fecha">) {
  const lista = (await leerJSON<LinkBandeja[]>("bandeja.json")) ?? [];
  if (lista.some((x) => x.url === l.url && !x.usado_en)) return { duplicado: true, total: lista.length };
  lista.push({ ...l, fecha: ahoraISO() });
  await escribirJSON("bandeja.json", lista.slice(-400));
  return { duplicado: false, total: lista.length };
}

export async function bandejaPendiente(): Promise<LinkBandeja[]> {
  const lista = (await leerJSON<LinkBandeja[]>("bandeja.json")) ?? [];
  return lista.filter((x) => !x.usado_en);
}

export async function marcarUsados(urls: string[], numero: number) {
  const lista = (await leerJSON<LinkBandeja[]>("bandeja.json")) ?? [];
  const set = new Set(urls);
  for (const x of lista) if (set.has(x.url) && !x.usado_en) x.usado_en = numero;
  await escribirJSON("bandeja.json", lista);
}

// ---------- lecciones: el criterio que el diario va aprendiendo ----------

export interface Leccion {
  n: number;
  texto: string;
  de: string; // quién la dio, o "edición 003" si salió de una corrección
  fecha: string;
}

export const LECCIONES_INICIALES: Array<Omit<Leccion, "n" | "fecha">> = [
  {
    texto:
      "Todo dato se contrasta con la fuente primaria (changelog, newsroom, repo, post del autor). Lo que solo está en fuentes secundarias va marcado como 'sin verificar en primaria'.",
    de: "edición 000",
  },
  {
    texto:
      "Las fuentes fijas son casi todas de producto y de afuera. Antes de cerrar, revisar el ecosistema local: estudios y clientes de la región (Paisanos, basement, premios, eventos de Buenos Aires).",
    de: "edición 002",
  },
  {
    texto:
      "Lo que más vale no suele estar en los changelogs: el UI SDK de Vercel apareció en un repost de shadcn antes que en cualquier changelog. Lo que manda el equipo al grupo pesa más que el barrido.",
    de: "edición 003",
  },
  {
    texto:
      "Lo viejo no es noticia. Algo de hace meses entra solo como contexto, con su fecha a la vista, nunca como novedad.",
    de: "edición 002",
  },
  {
    texto:
      "Si no se pudo leer algo (una imagen, un sitio que no carga), no se publica: va a Correcciones como pendiente hasta confirmarlo.",
    de: "edición 004",
  },
  {
    texto:
      "Los datos sin confirmar se arrastran de edición en edición en Correcciones hasta que se confirman o se caen.",
    de: "edición 001",
  },
];

export async function lecciones(): Promise<Leccion[]> {
  const guardadas = await leerJSON<Leccion[]>("lecciones.json");
  if (guardadas) return guardadas;
  const iniciales = LECCIONES_INICIALES.map((l, i) => ({ ...l, n: i + 1, fecha: "2026-12-07" }));
  await escribirJSON("lecciones.json", iniciales);
  return iniciales;
}

export async function guardarLeccion(texto: string, de: string): Promise<Leccion> {
  const lista = await lecciones();
  const n = (lista.at(-1)?.n ?? 0) + 1;
  const nueva = { n, texto, de, fecha: hoyBA() };
  lista.push(nueva);
  await escribirJSON("lecciones.json", lista);
  return nueva;
}

export async function borrarLeccion(n: number): Promise<boolean> {
  const lista = await lecciones();
  const resto = lista.filter((l) => l.n !== n);
  if (resto.length === lista.length) return false;
  await escribirJSON("lecciones.json", resto);
  return true;
}

// ---------- actividad: lo que muestra la página Redacción en vivo ----------

export interface Actividad {
  t: string;
  quien: "editor" | "cronista" | "curador" | "sistema";
  que: string;
  detalle?: string;
}

export async function registrar(quien: Actividad["quien"], que: string, detalle?: string) {
  try {
    await agregarALista<Actividad>(
      `actividad/${hoyBA()}.json`,
      { t: ahoraISO(), quien, que, detalle: detalle?.slice(0, 240) },
      800,
    );
  } catch {
    // el registro nunca frena el trabajo
  }
}

export async function actividadDe(dia = hoyBA()): Promise<Actividad[]> {
  return (await leerJSON<Actividad[]>(`actividad/${dia}.json`)) ?? [];
}

// ---------- ediciones ----------

const clave = (n: number) => `ediciones/${String(n).padStart(3, "0")}.json`;

export async function numerosDeEdiciones(): Promise<number[]> {
  const claves = await listar("ediciones/");
  return claves
    .map((c) => Number(c.match(/(\d{3,})\.json$/)?.[1]))
    .filter((n) => Number.isFinite(n))
    .sort((a, b) => a - b);
}

export async function leerEdicion(n: number): Promise<EdicionGuardada | null> {
  return leerJSON<EdicionGuardada>(clave(n));
}

export async function guardarBorrador(e: Edicion): Promise<EdicionGuardada> {
  const previa = await leerEdicion(e.numero);
  if (previa?.estado === "publicada") throw new Error(`La edición ${e.numero} ya está publicada.`);
  const g: EdicionGuardada = { estado: "borrador", creada: previa?.creada ?? ahoraISO(), edicion: e };
  await escribirJSON(clave(e.numero), g);
  return g;
}

export async function publicar(n: number): Promise<EdicionGuardada> {
  const g = await leerEdicion(n);
  if (!g) throw new Error(`No hay borrador de la edición ${n}.`);
  g.estado = "publicada";
  g.publicada = ahoraISO();
  await escribirJSON(clave(n), g);
  const urls = [...g.edicion.principal, ...g.edicion.breves].flatMap((x) => x.fuentes.map((f) => f.url));
  await marcarUsados(urls, n);
  return g;
}

// Las ediciones 000 a 004 se hicieron a mano antes del agente y se sirven tal cual.
export const ULTIMA_EDICION_MANUAL = 4;

export async function proximoNumero(): Promise<number> {
  const nums = await numerosDeEdiciones();
  const ultimaPublicada = [];
  for (const n of nums) {
    const g = await leerEdicion(n);
    if (g?.estado === "publicada") ultimaPublicada.push(n);
  }
  return Math.max(ULTIMA_EDICION_MANUAL, ...ultimaPublicada) + 1;
}

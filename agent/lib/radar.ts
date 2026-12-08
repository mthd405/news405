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
import { CUPO, curar, PORTADA_MAX, umbralDe } from "./curaduria";
import { duenoDe, type Dueno } from "./duenos";
import { FEEDS, REPOS, type Tema } from "./fuentes";
import { leerTodo, type Item } from "./lectores";
import { CIUDADES, ORGS_GITHUB, ubicarTexto, type Lugar } from "./lugares";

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
  lugar?: Lugar;
  motivo_lugar?: string; // por qué está en ese lugar del mapa
  puntaje: number;
  clase: "noticia" | "color";
  razones: string[];
  portada: boolean;
  cruce?: string; // id del cruce, si varias fuentes publicaron lo mismo
  confirmacion: Confirmacion;
  oficial?: string; // dominio oficial que la confirma (la fuente misma o el que cita)
  citas?: Citas["dominios"];
  citas_leidas?: boolean;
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
}

// Id corto y estable para cada nota (sirve de ancla en la URL: #/n/abc123).
function idDe(url: string): string {
  let h = 2166136261;
  for (let i = 0; i < url.length; i++) h = Math.imul(h ^ url.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

function sedeDeFuente(it: Item): { lugar: Lugar; motivo: string } | null {
  const feed = FEEDS.find((f) => f.nombre === it.fuente);
  if (feed?.sede && CIUDADES[feed.sede]) return { lugar: CIUDADES[feed.sede], motivo: `sede de ${feed.nombre}` };
  const repo = REPOS.find((r) => `GitHub ${r.repo}` === it.fuente);
  const ciudad = repo && ORGS_GITHUB[repo.repo.split("/")[0]];
  if (repo && ciudad && CIUDADES[ciudad]) return { lugar: CIUDADES[ciudad], motivo: `release de ${repo.repo}` };
  return null;
}

// Dónde va en el mapa: el lugar que nombra el título; si no, la sede de la fuente; si no, lo que
// nombra la bajada (sirve para los agregadores, que no tienen casa).
export function ubicarItem(it: Item): { lugar: Lugar; motivo: string } | null {
  return ubicarTexto(it.titulo) ?? sedeDeFuente(it) ?? (it.resumen ? ubicarTexto(it.resumen) : null);
}

// Corre `fn` sobre la lista con a lo sumo `n` tareas a la vez.
async function deA<T, R>(lista: T[], n: number, fn: (x: T) => Promise<R>): Promise<R[]> {
  const out: R[] = new Array(lista.length);
  let i = 0;
  const trabajador = async () => {
    while (i < lista.length) {
      const k = i++;
      out[k] = await fn(lista[k]);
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

let cache: { t: number; horas: number; datos: Promise<Radar> } | null = null;

// Se arma a lo sumo cada 10 minutos; los pedidos que llegan mientras se arma esperan al mismo.
export function radar(horas = 48): Promise<Radar> {
  if (cache && cache.horas === horas && Date.now() - cache.t < 10 * 60 * 1000) return cache.datos;
  const datos = armarRadar(horas);
  cache = { t: Date.now(), horas, datos };
  datos.catch(() => (cache = null));
  return datos;
}

async function armarRadar(horas: number): Promise<Radar> {
  const { items, errores } = await leerTodo({ horas });
  const unicos = [...new Map(items.map((it) => [it.url, it])).values()];
  const filtrado = filtrar(unicos);
  const { temas, primeros, temaDe } = cruzar(filtrado.pasan);
  const mediosDe = new Map(temas.map((t) => [t.id, t.fuentes.length]));

  const notas: Nota[] = filtrado.pasan.map((it) => {
    const cruce = temaDe.get(it.url);
    const medios = cruce ? mediosDe.get(cruce) ?? 1 : 1;
    const c = curar(it, { medios });
    const u = ubicarItem(it);
    return {
      id: idDe(it.url),
      titulo: it.titulo,
      url: it.url,
      fuente: it.fuente,
      tema: it.tema,
      fecha: it.fecha,
      resumen: it.resumen,
      imagen: it.imagen,
      lugar: u?.lugar,
      motivo_lugar: u?.motivo,
      puntaje: c.puntaje,
      clase: c.clase,
      razones: c.razones,
      portada: c.puntaje >= umbralDe(it.tema),
      cruce,
      confirmacion: it.primaria ? "oficial" : medios > 1 ? "varios_medios" : "una_fuente",
      oficial: it.primaria ? new URL(it.url).hostname.replace(/^www\./, "") : undefined,
    };
  });
  notas.sort((a, b) => b.puntaje - a.puntaje);
  // En portada va una sola nota por cruce (la de más puntaje); las demás quedan dentro del cruce.
  const cruceEnPortada = new Set<string>();
  // Cada tema tiene un cupo, para que ninguno tape al resto, y la portada tiene un máximo.
  const porTema = new Map<string, number>();
  let enPortada = 0;
  for (const n of notas) {
    if (!n.portada) continue;
    if (enPortada >= PORTADA_MAX) { n.portada = false; continue; }
    if (n.cruce && cruceEnPortada.has(n.cruce)) { n.portada = false; continue; }
    const usados = porTema.get(n.tema) ?? 0;
    if (usados >= CUPO[n.tema]) { n.portada = false; n.razones.push("− se llenó el cupo del tema"); continue; }
    porTema.set(n.tema, usados + 1);
    enPortada++;
    if (n.cruce) cruceEnPortada.add(n.cruce);
  }

  // El rastro: se abren las notas de los cruces más calientes y las de portada. citasDe recuerda lo
  // leído, así que cada nota se pide una sola vez aunque esté en un cruce y en portada.
  const cruces = temas.slice(0, 12);
  const rastros = await deA(cruces, 4, (t) => rastrear(t).catch(() => undefined));
  const aLeer = notas
    .filter((n) => n.portada && !n.fuente.startsWith("GitHub ") && n.fuente !== "Hacker News")
    .slice(0, 40);
  const leidas = await deA(aLeer, 8, (n) => citasDe(n.url).catch(() => undefined));

  aLeer.forEach((n, k) => {
    const c = leidas[k];
    if (!c) return;
    n.citas = c.dominios.slice(0, 6);
    n.citas_leidas = c.leida;
    n.imagen ??= c.imagen;
    const oficial = n.confirmacion === "oficial" ? undefined : citaOficial(c, n.titulo);
    if (oficial) Object.assign(n, { confirmacion: "oficial", oficial });
  });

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
    cruces: cruces.map((t, k) => ({ ...t, rastro: rastros[k] })),
    primeros,
    descartados: { total: filtrado.descartes.length, porMotivo: filtrado.porMotivo, muestra: filtrado.descartes.slice(0, 80) },
    fuentes: [...fuentes.values()].sort((a, b) => b.en_portada - a.en_portada || b.leidas - a.leidas),
    errores,
    duenos,
  };
}

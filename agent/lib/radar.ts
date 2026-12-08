// El radar: todo lo que entra de las fuentes en las últimas horas, ubicado en el globo sin pasar
// por el modelo (cuesta cero). Las notas de la edición son lo que el editor eligió y verificó;
// el radar es el ruido de fondo, para ver dónde se está moviendo algo.

import { filtrar } from "./antislop";
import { rastrear, type Rastro } from "./citas";
import { duenoDe, type Dueno } from "./duenos";
import { cruzar, type Tema } from "./cruces";
import { FEEDS, REPOS } from "./fuentes";
import { leerTodo, type Item } from "./lectores";
import { CIUDADES, ORGS_GITHUB, ubicarTexto, type Lugar } from "./lugares";

export interface PuntoRadar {
  titulo: string;
  url: string;
  fuente: string;
  tema: string;
  fecha?: string;
  lugar: Lugar;
  motivo: string;
  tema_id?: string; // si lo levantan varias fuentes (ver lib/cruces.ts)
}

export interface Radar {
  puntos: PuntoRadar[];
  sinLugar: number;
  temas: Array<Tema & { rastro?: Rastro }>;
  primeros: Array<{ fuente: string; veces: number; ventaja_media_min?: number }>;
  descartados: { total: number; porMotivo: Record<string, number> };
  revisados: number;
  duenos: Record<string, Dueno>; // quién está detrás de cada medio que aparece
}

function sedeDeFuente(it: Item): { lugar: Lugar; motivo: string } | null {
  const feed = FEEDS.find((f) => f.nombre === it.fuente);
  if (feed?.sede && CIUDADES[feed.sede]) {
    return { lugar: CIUDADES[feed.sede], motivo: `sede de ${feed.nombre}` };
  }
  const repo = REPOS.find((r) => `GitHub ${r.repo}` === it.fuente);
  if (repo) {
    const org = repo.repo.split("/")[0];
    const c = ORGS_GITHUB[org];
    if (c && CIUDADES[c]) return { lugar: CIUDADES[c], motivo: `release de ${repo.repo}` };
  }
  return null;
}

export function ubicarItem(it: Item): PuntoRadar | null {
  const u =
    ubicarTexto(it.titulo) ??
    sedeDeFuente(it) ??
    // El resumen solo si la fuente no tiene casa (Hacker News, agregadores): es más ruidoso.
    (it.resumen ? ubicarTexto(it.resumen) : null);
  if (!u) return null;
  return {
    titulo: it.titulo,
    url: it.url,
    fuente: it.fuente,
    tema: it.tema,
    fecha: it.fecha,
    lugar: u.lugar,
    motivo: u.motivo,
  };
}

let cache: { t: number; horas: number; datos: Radar } | null = null;

export async function radar(horas = 48): Promise<Radar> {
  if (cache && cache.horas === horas && Date.now() - cache.t < 10 * 60 * 1000) return cache.datos;
  const { items } = await leerTodo({ horas });
  const unicos = [...new Map(items.map((it) => [it.url, it])).values()];
  const f = filtrar(unicos);
  const { temas, primeros, temaDe } = cruzar(f.pasan);
  const puntos: PuntoRadar[] = [];
  let sinLugar = 0;
  for (const it of f.pasan) {
    const p = ubicarItem(it);
    if (p) puntos.push({ ...p, tema_id: temaDe.get(it.url) });
    else sinLugar++;
  }
  // El rastro (a quién cita cada nota) para los temas más calientes: lee las notas completas.
  const rastros = await Promise.all(temas.slice(0, 10).map((t) => rastrear(t).catch(() => undefined)));
  const datos: Radar = {
    puntos,
    sinLugar,
    temas: temas.map((t, i) => ({ ...t, rastro: rastros[i] })),
    primeros,
    descartados: { total: f.descartes.length, porMotivo: f.porMotivo },
    revisados: unicos.length,
    duenos: Object.fromEntries(
      [...new Set(unicos.map((i) => i.fuente))].flatMap((f) => {
        const d = duenoDe(f);
        return d ? [[f, d]] : [];
      }),
    ),
  };
  cache = { t: Date.now(), horas, datos };
  return datos;
}

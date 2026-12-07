// Are.na: canales del estudio (también los privados, con ARENA_TOKEN de la cuenta Pro)
// y búsqueda pública. API v2: https://dev.are.na
// El token se pega en las variables de entorno del proyecto, nunca en el código ni en el chat.

import { ARENA_USUARIO } from "./fuentes";
import { limpiar } from "./lectores";

const BASE = "https://api.are.na/v2";

async function arena<T>(ruta: string): Promise<T> {
  const headers: Record<string, string> = { accept: "application/json" };
  if (process.env.ARENA_TOKEN) headers.authorization = `Bearer ${process.env.ARENA_TOKEN}`;
  const res = await fetch(`${BASE}${ruta}`, { headers });
  if (!res.ok) throw new Error(`Are.na ${res.status} en ${ruta}`);
  return (await res.json()) as T;
}

interface BloqueCrudo {
  id: number;
  title?: string | null;
  class: string;
  description?: string | null;
  created_at?: string;
  connected_at?: string;
  source?: { url?: string; title?: string } | null;
  image?: { display?: { url?: string }; original?: { url?: string } } | null;
  user?: { full_name?: string; slug?: string };
}

export interface Bloque {
  id: number;
  tipo: string;
  titulo: string;
  fuente?: string;
  imagen?: string;
  descripcion?: string;
  agregado?: string;
  arena: string;
}

function compactar(b: BloqueCrudo): Bloque {
  return {
    id: b.id,
    tipo: b.class,
    titulo: limpiar(b.title || b.source?.title || "", 140),
    fuente: b.source?.url,
    imagen: b.image?.display?.url || b.image?.original?.url,
    descripcion: limpiar(b.description, 200) || undefined,
    agregado: b.connected_at || b.created_at,
    arena: `https://www.are.na/block/${b.id}`,
  };
}

export async function canalesDelEstudio(): Promise<
  Array<{ slug: string; titulo: string; estado: string; bloques: number; actualizado: string }>
> {
  const todos: Array<{ slug: string; titulo: string; estado: string; bloques: number; actualizado: string }> = [];
  for (let pagina = 1; pagina <= 5; pagina++) {
    const data = await arena<{
      channels: Array<{ slug: string; title: string; status: string; length: number; updated_at: string }>;
    }>(`/users/${ARENA_USUARIO}/channels?per=100&page=${pagina}`);
    todos.push(
      ...data.channels.map((c) => ({
        slug: c.slug,
        titulo: c.title,
        estado: c.status, // public | closed | private
        bloques: c.length,
        actualizado: c.updated_at,
      })),
    );
    if (data.channels.length < 100) break;
  }
  return todos.sort((a, b) => b.actualizado.localeCompare(a.actualizado));
}

export async function bloquesDeCanal(slug: string, cantidad = 40): Promise<Bloque[]> {
  const data = await arena<{ contents: BloqueCrudo[] }>(
    `/channels/${encodeURIComponent(slug)}/contents?per=${Math.min(cantidad, 100)}&sort=position&direction=desc`,
  );
  return data.contents.map(compactar);
}

export async function buscarArena(consulta: string, cantidad = 30): Promise<Bloque[]> {
  const data = await arena<{ blocks: BloqueCrudo[] }>(
    `/search/blocks?q=${encodeURIComponent(consulta)}&per=${Math.min(cantidad, 50)}`,
  );
  return data.blocks.map(compactar);
}

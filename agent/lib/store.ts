// Almacenamiento del diario.
// En producción usa Vercel Blob (variable BLOB_READ_WRITE_TOKEN, se crea al conectar
// un Blob store al proyecto). En local, sin esa variable, guarda en la carpeta .data/.
// Todo es JSON. Las claves son rutas tipo "ediciones/005.json".

const LOCAL_DIR = ".data";

function usaBlob(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

export async function leerJSON<T>(clave: string): Promise<T | null> {
  if (usaBlob()) {
    const { head } = await import("@vercel/blob");
    try {
      const meta = await head(clave);
      const res = await fetch(`${meta.url}?v=${Date.parse(String(meta.uploadedAt)) || Date.now()}`, {
        cache: "no-store",
      });
      if (!res.ok) return null;
      return (await res.json()) as T;
    } catch {
      return null;
    }
  }
  const { readFile } = await import("node:fs/promises");
  const { join } = await import("node:path");
  try {
    return JSON.parse(await readFile(join(LOCAL_DIR, clave), "utf8")) as T;
  } catch {
    return null;
  }
}

export async function escribirJSON(clave: string, valor: unknown): Promise<void> {
  const cuerpo = JSON.stringify(valor, null, 2);
  if (usaBlob()) {
    const { put } = await import("@vercel/blob");
    await put(clave, cuerpo, {
      access: "public",
      contentType: "application/json",
      addRandomSuffix: false,
      allowOverwrite: true,
      cacheControlMaxAge: 60,
    });
    return;
  }
  const { mkdir, writeFile } = await import("node:fs/promises");
  const { dirname, join } = await import("node:path");
  const ruta = join(LOCAL_DIR, clave);
  await mkdir(dirname(ruta), { recursive: true });
  await writeFile(ruta, cuerpo, "utf8");
}

export async function listar(prefijo: string): Promise<string[]> {
  if (usaBlob()) {
    const { list } = await import("@vercel/blob");
    const claves: string[] = [];
    let cursor: string | undefined;
    do {
      const pagina = await list({ prefix: prefijo, cursor, limit: 1000 });
      claves.push(...pagina.blobs.map((b) => b.pathname));
      cursor = pagina.hasMore ? pagina.cursor : undefined;
    } while (cursor);
    return claves.sort();
  }
  const { readdir } = await import("node:fs/promises");
  const { join } = await import("node:path");
  try {
    const archivos = await readdir(join(LOCAL_DIR, prefijo), { recursive: true });
    return archivos
      .filter((a) => a.endsWith(".json"))
      .map((a) => `${prefijo.replace(/\/$/, "")}/${a}`.replace(/\\/g, "/"))
      .sort();
  } catch {
    return [];
  }
}

// Agrega un elemento al final de una lista guardada como JSON.
// Corta la lista a `max` elementos, dejando los más nuevos.
export async function agregarALista<T>(clave: string, item: T, max = 500): Promise<T[]> {
  const actual = (await leerJSON<T[]>(clave)) ?? [];
  actual.push(item);
  const recortada = actual.slice(-max);
  await escribirJSON(clave, recortada);
  return recortada;
}

export function hoyBA(): string {
  // Fecha AAAA-MM-DD en Buenos Aires.
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Argentina/Buenos_Aires",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function ahoraISO(): string {
  return new Date().toISOString();
}

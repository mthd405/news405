// El conector (agent/subagents/conector): con Haiku, junta las noticias curadas que están conectadas
// entre sí (hilos además de los fijos de hilos.ts) y ubica las que no tienen ciudad. Lo corre el armado
// de cada 3 horas, solo si cambiaron las notas curadas; lo guardado se aplica en aplicarRedaccion.

export interface HiloIA {
  id: string;
  es: string;
  en: string;
  urls: string[];
}

export interface Conexiones {
  firma: string;
  fecha: string;
  hilos: HiloIA[];
  // url → ciudad: la clave de CIUDADES, o una ciudad nueva con sus coordenadas.
  lugares: Record<string, string | { ciudad: string; pais: string; lat: number; lon: number }>;
}

const CLAVE = "conector/conexiones.json";

export async function leerConexiones(): Promise<Conexiones | null> {
  const { leerJSON } = await import("./store");
  return leerJSON<Conexiones>(CLAVE).catch(() => null);
}

export async function guardarConexiones(c: Conexiones): Promise<void> {
  const { escribirJSON } = await import("./store");
  await escribirJSON(CLAVE, c);
}

export const slug = (s: string) =>
  "ia-" +
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);

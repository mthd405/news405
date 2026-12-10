// Qué está haciendo la redacción, para la marca de la cabecera ("Actualizado hace 12 min" o
// "Trabajando: editando 5 notas"). Dos claves separadas, así el armado y la lectura de fuentes no se pisan:
//   - estado/armado.json: el armado de los agentes (cada 3 horas), con el paso en el que va.
//   - estado/radar.json: la lectura de fuentes del día (se rearma cada 20 minutos cuando alguien entra).
// Si un armado se corta a mitad de camino, la cabecera deja de decir "trabajando" a los 40 minutos.

export interface Paso {
  inicio: string; // cuándo empezó la corrida
  fin?: string; // cuándo terminó (si falta, está trabajando)
  es?: string; // el paso en el que va, o lo que hizo al terminar
  en?: string;
}

const CLAVE = { armado: "estado/armado.json", radar: "estado/radar.json" } as const;
type Quien = keyof typeof CLAVE;

export async function marcar(quien: Quien, paso: { es: string; en: string } | null, fin = false): Promise<void> {
  const { leerJSON, escribirJSON } = await import("./store");
  const ahora = new Date().toISOString();
  const prev = await leerJSON<Paso>(CLAVE[quien]).catch(() => null);
  // Un paso nuevo sin corrida abierta empieza una corrida nueva.
  const abierta = prev && !prev.fin ? prev : null;
  const valor: Paso = {
    inicio: abierta?.inicio ?? ahora,
    ...(paso ? { es: paso.es, en: paso.en } : {}),
    ...(fin ? { fin: ahora } : {}),
  };
  await escribirJSON(CLAVE[quien], valor).catch((e) => console.error(`[news_405] no se pudo marcar ${quien}`, e));
}

export async function leerEstado(): Promise<{ armado: Paso | null; radar: Paso | null; ahora: string }> {
  const { leerJSON } = await import("./store");
  const [armado, radar] = await Promise.all([
    leerJSON<Paso>(CLAVE.armado).catch(() => null),
    leerJSON<Paso>(CLAVE.radar).catch(() => null),
  ]);
  return { armado, radar, ahora: new Date().toISOString() };
}

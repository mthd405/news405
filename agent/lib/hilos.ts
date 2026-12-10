// Hilos: noticias distintas que están conectadas entre sí. No es el cruce (la misma noticia en varios
// medios): es que dos hechos distintos tocan a la misma empresa, el mismo evento o el mismo tema. Por
// ejemplo, Nano Banana 3 y Gemini minis (Google), o los despidos de Spotify y los de Canva.
//
// La página arma los hilos de lo curado del período (recorte y ampliada): un hilo existe si al menos
// dos noticias distintas lo tocan. En el globo se dibuja como arcos entre las ciudades de sus
// noticias; si todas pasan en la misma ciudad, como un nodo.
//
// Cada hilo reconoce una nota por su título (y el kicker de la edición), sin distinguir mayúsculas.
// Las expresiones van como texto: la página las compila.

export interface Hilo {
  id: string;
  es: string;
  en: string;
  re: string;
  bajada?: boolean; // busca también en la bajada (para temas que el título no siempre nombra)
}

const P = (s: string) => String.raw`\b(` + s + String.raw`)\b`;

export const HILOS: Hilo[] = [
  // Empresas y actores grandes
  { id: "google", es: "Google", en: "Google", re: P(String.raw`google|gemini|alphabet|deepmind|nano banana`) },
  { id: "openai", es: "OpenAI", en: "OpenAI", re: P(String.raw`openai|chatgpt|sora|gpt-\d\w*`) },
  { id: "anthropic", es: "Anthropic", en: "Anthropic", re: P(String.raw`anthropic|claude`) },
  { id: "amazon", es: "Amazon", en: "Amazon", re: P(String.raw`amazon|aws`) },
  { id: "apple", es: "Apple", en: "Apple", re: P(String.raw`apple|iphone|ipad|macos|ios \d+|app store`) },
  { id: "microsoft", es: "Microsoft", en: "Microsoft", re: P(String.raw`microsoft|copilot|github`) },
  { id: "meta", es: "Meta", en: "Meta", re: P(String.raw`meta|instagram|whatsapp|threads`) },
  { id: "musk", es: "Musk: SpaceX, xAI y Tesla", en: "Musk: SpaceX, xAI and Tesla", re: P(String.raw`musk|spacex|xai|grok|tesla`) },
  { id: "nvidia", es: "Nvidia", en: "Nvidia", re: P(String.raw`nvidia`) },
  { id: "figma", es: "Figma", en: "Figma", re: P(String.raw`figma`) },
  { id: "adobe", es: "Adobe", en: "Adobe", re: P(String.raw`adobe|photoshop|firefly|illustrator|premiere`) },
  { id: "canva", es: "Canva", en: "Canva", re: P(String.raw`canva`) },
  { id: "vercel", es: "Vercel y el AI Gateway", en: "Vercel and the AI Gateway", re: P(String.raw`vercel|v0|ai gateway|next\.js|token pass`) },
  { id: "uber", es: "Uber", en: "Uber", re: P(String.raw`uber`) },
  { id: "spotify", es: "Spotify", en: "Spotify", re: P(String.raw`spotify`) },
  { id: "netflix", es: "Netflix", en: "Netflix", re: P(String.raw`netflix`) },
  { id: "lujo", es: "Lujo: LVMH, Dior y compañía", en: "Luxury: LVMH, Dior and co.", re: P(String.raw`lvmh|dior|louis vuitton|chanel|prada|gucci|hermès|hermes|perrier-jou[eë]t|kering`) },
  { id: "art-basel", es: "Art Basel", en: "Art Basel", re: P(String.raw`art basel`) },
  { id: "bienales", es: "Bienales", en: "Biennials", re: P(String.raw`biennale|biennial|bienal|venice pavilion|pabellón`) },
  // Temas
  { id: "cripto", es: "Cripto", en: "Crypto", re: P(String.raw`bitcoin|btc|ethereum|ether|solana|monero|zcash|crypto\w*|cripto\w*|blockchain|stablecoins?|tokeniz\w+`) },
  // La historia del mes: la IA encuentra fallas en la criptografía, el mercado cripto cae ("quantum
  // crash"), Binance mueve sus bitcoins, Cloudflare advierte. Son noticias distintas, una sola historia.
  { id: "criptografia", es: "IA, criptografía y cripto", en: "AI, cryptography and crypto", re: P(String.raw`cryptograph\w*|encryption|cifrado|criptograf\w+|quantum|cuántic\w+|post-quantum`), bajada: true },
  { id: "despidos", es: "Despidos", en: "Layoffs", re: P(String.raw`layoffs?|lays off|laid off|cuts? (jobs|staff)|despid\w+|recortes? de personal`) },
  { id: "rebrands", es: "Rebrandings", en: "Rebrands", re: P(String.raw`rebrand\w*|new identity|nueva identidad|rediseñ\w+|redesign\w*`) },
  { id: "ia-imagen", es: "IA para imagen y video", en: "AI for image and video", re: P(String.raw`image models?|video models?|modelo de imagen|nano banana|midjourney|runway|ai art|arte con ia|text-to-image|text-to-video|kling|veo`) },
  { id: "asistentes", es: "Asistentes y agentes de IA", en: "AI assistants and agents", re: P(String.raw`assistants?|asistentes?|agents?|agentes?|agentic`) },
  { id: "derechos", es: "Derechos de autor y demandas", en: "Copyright and lawsuits", re: P(String.raw`copyright|derechos de autor|sues|sued|lawsuit|demanda\w*|infringement`) },
  { id: "robots", es: "Robots y autos autónomos", en: "Robots and self-driving", re: P(String.raw`robots?|robotaxis?|robotics|self-driving|autonomous|autónom\w+`) },
  { id: "rondas", es: "Rondas de inversión", en: "Funding rounds", re: P(String.raw`raises \$?\d|valuation|ronda|invirtió|invests? in|series [a-e]`) },
  { id: "premios", es: "Premios", en: "Awards", re: P(String.raw`awards?|awardees|premios?|prize|lions|wins|winner`) },
  { id: "tipografia", es: "Tipografía", en: "Type", re: P(String.raw`fonts?|typefaces?|tipograf\w+|type foundry`) },
  { id: "argentina", es: "Argentina", en: "Argentina", re: P(String.raw`argentin\w+|buenos aires|f\.inc`) },
];

// ---------- Los hilos del período, del lado del servidor, y su artículo ----------
// La página los arma igual (con las notas de la edición del día además); acá se arman para que un
// agente escriba el título y el artículo de cada hilo. Se guarda por hilo y por las notas que tiene:
// si el hilo no cambia, no se vuelve a escribir (y no se vuelve a gastar).

export interface NotaHilo {
  id: string;
  url?: string;
  titulo: string;
  fuente: string;
  fecha?: string;
  resumen?: string;
  abstract?: string;
  cruce?: string;
  clase: string;
  puntaje: number;
  portada?: boolean;
  ampliada?: boolean;
  lugar?: { ciudad: string };
}

export interface HiloArmado {
  id: string;
  notas: NotaHilo[];
}

export interface HiloEscrito {
  notas: string; // las notas con las que se escribió (ids ordenados): si cambian, se reescribe
  es: { titulo: string; parrafos: string[] };
  en: { titulo: string; parrafos: string[] };
}

// extra: los hilos que encontró el conector (agent/lib/conector.ts), con sus notas por url.
export function armarHilos(todas: NotaHilo[], extra: Array<{ id: string; es: string; en: string; urls: string[] }> = []): HiloArmado[] {
  const curadas = todas.filter((n) => n.portada || n.ampliada);
  const ids = new Set(curadas.map((n) => n.id));
  const resto = todas.filter((n) => !ids.has(n.id) && n.clase === "noticia" && n.puntaje >= 2).sort((a, b) => b.puntaje - a.puntaje);
  const out: Array<HiloArmado & { c: number }> = [];
  for (const h of HILOS) {
    const rx = new RegExp(h.re, "i");
    const toca = (n: NotaHilo) => rx.test(n.titulo + (h.bajada ? " " + (n.resumen ?? "") : ""));
    const historias = new Set<string>();
    const sumar = (n: NotaHilo, a: NotaHilo[]) => {
      const c = n.cruce ?? n.id;
      if (historias.has(c) || !toca(n)) return;
      historias.add(c);
      a.push(n);
    };
    const mias: NotaHilo[] = [];
    const otras: NotaHilo[] = [];
    curadas.forEach((n) => sumar(n, mias));
    if (!mias.length || (curadas.length > 10 && mias.length > curadas.length * 0.4)) continue;
    resto.forEach((n) => otras.length < 4 && sumar(n, otras));
    if (mias.length < 2 && mias.length + otras.length < 3) continue;
    mias.sort((a, b) => b.puntaje - a.puntaje);
    out.push({ id: h.id, notas: [...mias, ...otras].slice(0, 10), c: mias.length });
  }
  // Los del conector: con al menos dos notas curadas, y que no repitan un hilo fijo (todas sus notas ya
  // están juntas en otro hilo).
  const porUrl = new Map(curadas.filter((n) => n.url).map((n) => [n.url as string, n]));
  for (const h of extra) {
    const notas = h.urls.map((u) => porUrl.get(u)).filter((n): n is NotaHilo => !!n);
    if (notas.length < 2) continue;
    const ids = new Set(notas.map((n) => n.id));
    if (out.some((o) => [...ids].every((id) => o.notas.some((n) => n.id === id)))) continue;
    out.push({ id: h.id, notas: notas.sort((a, b) => b.puntaje - a.puntaje), c: notas.length });
  }
  return out
    .sort((a, b) => b.c - a.c || b.notas.length - a.notas.length)
    .slice(0, 24)
    .map(({ id, notas }) => ({ id, notas }));
}

// Los hilos escritos: los escribe el redactor de hilos (agent/subagents/redactor), desde el armado de
// cada 3 horas (agent/tools/armar_diario.ts). Acá se lee lo guardado: se muestra lo que ya está escrito,
// y si el hilo sumó o perdió alguna nota, se muestra lo anterior hasta que el redactor lo reescriba.
export const firmaHilo = (h: HiloArmado) => h.notas.map((n) => n.id).sort().join(",");

export async function escribirHilos(hilos: HiloArmado[], horas: number, _escribir?: boolean): Promise<Record<string, HiloEscrito>> {
  const { leerJSON } = await import("./store");
  const guardados = (await leerJSON<Record<string, HiloEscrito>>(`hilos-escritos/${horas}.json`).catch(() => null)) ?? {};
  return Object.fromEntries(hilos.filter((h) => guardados[h.id]).map((h) => [h.id, guardados[h.id]]));
}

// Los hilos que el redactor tiene que escribir o reescribir, con el mensaje para él.
export async function hilosPendientes(hilos: HiloArmado[], horas: number, nombres?: Record<string, { es: string }>): Promise<Array<{ id: string; firma: string; mensaje: string }>> {
  const { leerJSON } = await import("./store");
  const guardados = (await leerJSON<Record<string, HiloEscrito>>(`hilos-escritos/${horas}.json`).catch(() => null)) ?? {};
  return hilos
    .filter((h) => guardados[h.id]?.notas !== firmaHilo(h))
    .map((h) => {
      const def = HILOS.find((x) => x.id === h.id) ?? nombres?.[h.id];
      const notas = [...h.notas]
        .sort((a, b) => Date.parse(a.fecha ?? "0") - Date.parse(b.fecha ?? "0"))
        .map((n, i) => `${i + 1}. [${(n.fecha ?? "").slice(0, 10)} · ${n.fuente}${n.lugar ? " · " + n.lugar.ciudad : ""}] ${n.titulo}\n${(n.abstract ?? n.resumen ?? "").slice(0, 1200)}`)
        .join("\n\n");
      const parrafos = Math.min(5, Math.max(2, Math.ceil(h.notas.length / 2)));
      return {
        id: h.id,
        firma: firmaHilo(h),
        mensaje: `Hilo: ${def?.es ?? h.id}. Escribí ${parrafos} párrafo${parrafos > 1 ? "s" : ""}.\n\nNotas:\n\n${notas}`,
      };
    });
}

export async function guardarHilos(horas: number, nuevos: Record<string, HiloEscrito>): Promise<void> {
  if (!Object.keys(nuevos).length) return;
  const { leerJSON, escribirJSON } = await import("./store");
  const clave = `hilos-escritos/${horas}.json`;
  const guardados = (await leerJSON<Record<string, HiloEscrito>>(clave).catch(() => null)) ?? {};
  await escribirJSON(clave, { ...guardados, ...nuevos }).catch((e) => console.error("[news_405] no se pudo guardar los hilos", e));
}

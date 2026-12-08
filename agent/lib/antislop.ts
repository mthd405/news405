// Filtro anti slop: reglas fijas, sin modelo, que sacan lo que no es noticia antes de que llegue
// al globo o a los agentes. Cada descarte guarda el motivo, así se puede auditar qué se tiró y por qué.
// Las reglas se editan acá. Si una regla tira algo bueno, se afloja acá mismo.

import type { Item } from "./lectores";

interface Regla {
  motivo: string;
  re: RegExp;
  solo?: (it: Item) => boolean; // la regla aplica solo a estos items
}

const REGLAS: Regla[] = [
  { motivo: "opinión o columna", re: /\b(opinion|op-ed|column|essay|editorial|i think|why i\b|my take|hot take|opinión|columna)\b/i },
  { motivo: "lista o resumen del año", re: /(^|\s)(the\s)?\d+\s(best|top|things|ways|reasons|tips)\b|\bbest\b.*\bof\s20\d\d\b|\bin review\b|\broundup\b|\bgift guide\b|\bwhat to (watch|read|buy)\b|\blo mejor de|\bmorning links\b|\bthe week in\b|\bissue (features|is out)\b|\band more:|\b(selects|picks|chooses) \d+\b|\b\d+ (innovative|standout|favourite|favorite) |\bstandout (works|designs|pieces|projects)\b/i },
  { motivo: "patrocinado o showroom", re: /\b(sponsored|partner content|promoted|presented by|in partnership with|dezeen showroom|advertorial)\b/i },
  { motivo: "oferta o descuento", re: /\d+% off|\b(best|today'?s|top) deals?\b|\b(discount code|coupon|black friday|cyber monday|price drop|on sale now)\b/i },
  { motivo: "memes o vibes", re: /\b(memes?|vibe check|vibes)\b/i },
  {
    motivo: "lanzamiento de producto de moda",
    re: /\b(sneakers?|colorways?|capsule|collab|restock|release date|loafer|air jordan|air force 1|new balance|dunk|yeezy|mittens|limited-edition|drop(s|ped)?)\b/i,
    solo: (it) => it.tema === "cultura",
  },
  { motivo: "trailer o entretenimiento", re: /\b(official trailer|teaser|trailer|box office|celebrity)\b/i },
  { motivo: "lenguaje de marketing", re: /\b(game[- ]changer|revolutionary|biggest leap|you need to|must-see|mind-blowing|insane|unbelievable|the future of)\b/i },
  { motivo: "pregunta abierta, no es noticia", re: /^(ask hn|tell hn)\b/i },
  { motivo: "noticia vieja", re: /\((19|20)\d\d\)\s*$/ },
  {
    motivo: "versión de prueba",
    re: /\b(alpha|beta|rc\d*|canary|nightly|preview|pre-release)\b/i,
    solo: (it) => it.fuente.startsWith("GitHub "),
  },
];

export interface Veredicto {
  pasa: boolean;
  motivo?: string;
}

export function revisar(it: Item): Veredicto {
  const texto = it.titulo;
  for (const r of REGLAS) {
    if (r.solo && !r.solo(it)) continue;
    if (r.re.test(texto)) return { pasa: false, motivo: r.motivo };
  }
  return { pasa: true };
}

export interface Filtrado {
  pasan: Item[];
  descartes: Array<{ fuente: string; titulo: string; url: string; motivo: string }>;
  porMotivo: Record<string, number>;
}

export function filtrar(items: Item[]): Filtrado {
  const pasan: Item[] = [];
  const descartes: Filtrado["descartes"] = [];
  const porMotivo: Record<string, number> = {};
  for (const it of items) {
    const v = revisar(it);
    if (v.pasa) pasan.push(it);
    else {
      descartes.push({ fuente: it.fuente, titulo: it.titulo, url: it.url, motivo: v.motivo! });
      porMotivo[v.motivo!] = (porMotivo[v.motivo!] ?? 0) + 1;
    }
  }
  return { pasan, descartes, porMotivo };
}

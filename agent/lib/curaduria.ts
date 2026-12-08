// Curaduría sin modelo. No alcanza con que algo sea noticia: tiene que importarle a un estudio de
// diseño y desarrollo. Cada item recibe un puntaje con sus razones, en tres capas:
//
//   1. ¿pasó algo?          NOTICIA suma (murió, lanzó, compró, demandó, abrió, ganó) y COLOR resta
//                           (perfiles, homenajes, nostalgia, "cómo X hizo Y").
//   2. ¿nos importa?        AFINIDAD suma lo que toca al oficio: herramientas, IA, plataformas,
//                           derechos, instituciones y mercado del arte y del diseño, industria cultural.
//                           AFUERA resta lo que no es para este diario: campañas, peleas partidarias,
//                           celebridades, crimen, deportes.
//   3. ¿cuánto pesa?        varios medios que lo confirman, fuente oficial y, sobre todo, que sea de
//                           ahora: un acontecimiento de las últimas horas, no un ensayo ni una guía.
//
// En la portada entra lo que pasa el umbral de su tema, con un cupo por tema para que ninguno tape
// al resto. Mundo tiene el umbral más alto: entra lo de escala histórica, no la agenda diaria.
// Las listas se editan acá; el criterio en palabras está en CRITERIO y en agent/instructions.md.

import type { Tema } from "./fuentes";
import type { Item } from "./lectores";

export interface Curado {
  puntaje: number;
  clase: "noticia" | "color";
  razones: string[]; // en castellano, para mostrar
}

// El criterio, para mostrarlo en la página.
export const CRITERIO = {
  es: "news_405 es el diario de un estudio de diseño y desarrollo. Entra lo que le cambia algo a quien diseña, programa, hace arte o trabaja en cultura: herramientas, IA y plataformas; derechos de autor, privacidad y regulación; instituciones, mercado y eventos del arte, la arquitectura y el diseño; la industria de la música, el cine y la moda. Del mundo, solo lo de escala histórica: guerras, catástrofes, cambios de gobierno. No entran campañas ni candidaturas, peleas partidarias, celebridades, crimen, deportes, curiosidades ni notas de color.",
  en: "news_405 is the paper of a design and development studio. It runs what changes something for people who design, code, make art or work in culture: tools, AI and platforms; copyright, privacy and regulation; the institutions, market and events of art, architecture and design; the music, film and fashion industries. From the world, only what is historic in scale: wars, disasters, changes of government. No campaigns or candidacies, partisan fights, celebrities, crime, sports, oddities or human-interest pieces.",
};

type Senal = [RegExp, string];

// 1. Señales de que pasó algo concreto.
const NOTICIA: Senal[] = [
  [/\b(dies|died|dead at|obituary)\b/i, "murió alguien"],
  [/\b(appoint(s|ed)?|names? .{0,40}(director|ceo|curator|head|editor)|hires|steps? down|resigns?|fired|ousted|new (director|ceo|curator))\b/i, "cambio de cargo"],
  [/\b(sells?|sold|auction(s|ed)?|record price|hammer price|sotheby'?s|christie'?s|phillips)\b/i, "venta o subasta"],
  [/\b(acquir(es|ed|ing)|buys|bought|merger|merges|takeover|deal to|agrees to buy)\b/i, "compra o fusión"],
  [/\b(raises?|funding|valuation|series [a-e]\b|ipo|seed round)\b/i, "inversión o valuación"],
  [/\b(launch(es|ed)?|releas(es|ed)|unveil(s|ed)?|announc(es|ed)|introduc(es|ed)|ships|rolls? out|open-?sourc(es|ed)|now available|generally available)\b/i, "lanzamiento o anuncio"],
  [/\b(opens|opened|reopens?|reopened|closes|closed|closing|shut(s|ting)? down|cancel(s|led)?|postpone(s|d)?|scrap(s|ped))\b/i, "abre, cierra o se cancela"],
  [/\b(sues?|sued|lawsuit|court|judge|ruling|verdict|settle(s|ment)?|fine[sd]?|antitrust|investigat(es|ion))\b/i, "justicia o investigación"],
  [/\b(bans|banned|ban on|regulat(es|ion|ors?)|new law|bill|european commission|policy)\b/i, "regulación"],
  [/\b(strike|boycott|open letter|walk ?out|layoffs?|lays off|cuts? (jobs|staff)|union)\b/i, "conflicto laboral o del sector"],
  [/\b(wins?|won|award(s|ed)?|prize|shortlist(ed)?)\b/i, "premio"],
  [/\b(report|study|data|survey|finds|found that)\b/i, "dato o estudio"],
  // Castellano (fuentes de Argentina y El País)
  [/\b(murió|muere|falleció|designad[oa]|nombrad[oa]|renunci[aó]|asume|despidos)\b/i, "cambio de cargo o muerte"],
  [/\b(subasta|vendió|compr[aó]|adquiere|lanz[aó]|anunci[aó]|inaugura|abre|cierra|cancela)\b/i, "anuncio, venta o apertura"],
  [/\b(demanda|juicio|fallo|tribunal|ley|decreto|paro|huelga)\b/i, "justicia, regulación o conflicto"],
  [/\b(premio|gan[aó])\b/i, "premio"],
];

// 1. Señales de nota de color, perfil, reseña o relleno.
const COLOR: Senal[] = [
  [/^(how|why|what|meet|inside|behind|a look|the story|in conversation|interview)\b/i, "título de nota de color"],
  [/\b(remembers?|looks? back|nostalgi\w*|’?'?\d0s|throwback|anniversary|ten years of|\d+ years of)\b/i, "nostalgia o aniversario"],
  [/\b(profile|portrait of|in conversation|interview|q&a|review:?|reviewed|critic'?s pick)\b/i, "perfil o reseña"],
  [/\b(ethereal|dreamy|whimsical|playful|stunning|beautiful|delightful|charming|mesmeri[sz]ing|poetic|spectral|surreal)\b/i, "adjetivos de color"],
  [/\b(tribute|homage|honou?rs|celebrat(es|ing)|ode to|pays respect)\b/i, "homenaje"],
  [/\b(stories behind|growing up|childhood|best-kept secret|feel(s)? like|made .{0,30} bloom|dispatches from)\b/i, "relato personal"],
  [/\b(designs?|completes?|creates?|transforms?|renovates?)\b.{0,60}\b(house|home|apartment|villa|cabin|residence|interiors?|showroom|office|store)\b/i, "proyecto de arquitectura o interior"],
  [/^(show hn|thank you hn|ask hn)\b|^(i|my|we)\b/i, "post personal"],
  [/^[“"«]/, "título que es una cita"],
  [/\b(calls|says)\b.{0,60}[“"‘']/i, "declaración entre comillas"],
  [/\b(years? after|years? on|a year after|one year on|años después)\b/i, "aniversario o balance"],
  [/\b(the week|this week|weekly|newsletter|podcast|episode|morning links|gift guide|best of \d{4})\b/i, "resumen, lista o podcast"],
  [/\b(guide to|explainer|essay|opinion|analysis|the history of|a brief history|special report|guía|ensayo|opinión|análisis|crónica|la historia de)\b|^[^:]{3,40}:\s/i, "ensayo, guía o análisis: no es un acontecimiento"],
];

// 2. Lo que toca al oficio del estudio.
const AFINIDAD: Senal[] = [
  [/\b(ai|a\.i\.|llm|model|gpt|claude|gemini|grok|chatbot|agents?|machine learning|neural|inference|open weights?)\b/i, "IA"],
  [/\b(open source|developers?|api|sdk|framework|javascript|typescript|python|rust|browser|compiler|database|github|npm|programming|software|chip|gpu|nvidia)\b/i, "desarrollo"],
  [/\b(apple|google|meta|microsoft|amazon|openai|anthropic|figma|adobe|vercel|cloudflare|spotify|tiktok|youtube|instagram|x\.com|bluesky|substack|netflix|samsung|nintendo)\b/i, "plataformas"],
  [/\b(copyright|licens(e|ing)|trademark|privacy|data protection|gdpr|antitrust|monopoly|content moderation|deepfake|surveillance|encryption)\b/i, "derechos y regulación digital"],
  [/\b(design(er|ers)?|typeface|typography|font|branding|logo|identity|ux|ui|interface|product design|graphic|illustrat(ion|or))\b/i, "diseño"],
  [/\b(architect(ure|s)?|urban|city plan\w*|pavilion|housing|skyscraper|masterplan|landscape architect)\b/i, "arquitectura y ciudad"],
  [/\b(museum|gallery|galleries|curator|exhibition|biennale|biennial|triennial|documenta|art basel|frieze|manifesta|art fair|collection|artist|venice)\b/i, "arte e instituciones"],
  [/\b(salone|design week|design miami|fashion week|met gala|couture|luxury|lvmh|kering|chanel|prada|gucci|fashion)\b/i, "moda y diseño de producto"],
  [/\b(music|album|label|streaming|royalt(y|ies)|record(ing)? industry|concert|tour|festival|film|cinema|box office|studio|publishing|publisher|magazine|newspaper|media)\b/i, "industria cultural"],
  [/\b(creator|internet culture|meme|platform|subscription|newsletter economy|games?|gaming|video game)\b/i, "cultura de internet"],
  [/\b(argentin\w*|buenos aires|latin america|latinoam\w*|milei)\b/i, "cerca nuestro"],
  // Castellano
  [/\b(inteligencia artificial|diseño|arquitectura|museo|bienal|muestra|exposición|artista|galería|editorial|música|cine|moda|tecnolog\w+)\b/i, "afinidad (castellano)"],
];

// 2. Lo que no es para este diario.
const AFUERA: Senal[] = [
  [/\b(running for|runs for|run for|campaign(s|ing)?|candidate|candidacy|primar(y|ies)|polls?|polling|endorse(s|d|ment)?|rally|bid for|senate run|re-?election|midterms?|caucus)\b/i, "campaña o candidatura"],
  [/\b(democrats?|republicans?|gop|maga|tories|tory|labour leader|partisan|speaker of the house|filibuster)\b/i, "pelea partidaria"],
  [/\b(kardashian|royal family|prince|princess|king charles|duchess|red carpet|dating|divorce|engaged|wedding|pregnan\w+|outfit|spotted)\b/i, "celebridades"],
  [/\b(murder(ed)?|shooting|shot dead|stabb(ed|ing)|arrested|police|homicide|kidnap\w*|trial of|sentenced)\b/i, "crimen"],
  [/\b(nfl|nba|mlb|nhl|premier league|champions league|world cup|olympics?|super bowl|playoffs?|quarterback|striker|goalkeeper|tennis|golf|formula (one|1)|f1)\b/i, "deportes"],
  [/\b(candidatura|precandidat\w+|campaña electoral|encuestas?|internas|reelección)\b/i, "campaña o candidatura"],
  [/\b(squirrels?|cats?|dogs?|puppies|kittens?|banksy|viral|goes viral|fans react|internet reacts|horoscope|recipe|diet)\b/i, "curiosidad o viral"],
];

// 3. Del mundo entra lo de escala histórica.
const ESCALA: Senal[] = [
  [/\b(war|invasion|invades?|ceasefire|truce|missile|airstrikes?|bombing|offensive|troops|coup|genocide|famine|refugees?)\b/i, "guerra o crisis humanitaria"],
  [/\b(earthquake|tsunami|hurricane|typhoon|cyclone|floods?|wildfires?|eruption|pandemic|outbreak)\b/i, "catástrofe"],
  [/\b(takes power|seizes power|sworn in|wins (the )?(election|presidency|vote)|elected president|prime minister (resigns|ousted)|government collapses|falls|regime|referendum)\b/i, "cambio de gobierno"],
  [/\b(climate|emissions|cop\d+|treaty|sanctions|tariffs?|trade war|recession|inflation|central bank|interest rates?)\b/i, "economía o clima global"],
  [/\b(guerra|invasión|alto el fuego|terremoto|inundaci\w+|golpe de estado|asume la presidencia|aranceles|inflación)\b/i, "escala (castellano)"],
];

// Fuentes que publican sobre todo color: arrancan un poco más abajo.
const FUENTE_COLOR = new Set(["It's Nice That", "designboom", "Dazed"]);

// Umbral y cupo de portada por tema.
export const UMBRAL = 4.4;
const UMBRAL_TEMA: Partial<Record<Tema, number>> = { mundo: 6 };
export const CUPO: Record<Tema, number> = { mundo: 3, tech: 7, diseño: 4, arte: 4, cultura: 3 };
export const PORTADA_MAX = 21;
export const umbralDe = (tema: Tema) => UMBRAL_TEMA[tema] ?? UMBRAL;

function senales(lista: Senal[], texto: string, max: number): string[] {
  const out: string[] = [];
  for (const [re, r] of lista) if (out.length < max && re.test(texto)) out.push(r);
  return out;
}

export function curar(it: Item, extra: { medios?: number } = {}): Curado {
  const t = it.titulo;
  const contexto = `${t} ${it.resumen ?? ""}`;
  const razones: string[] = [];
  let p = it.puntaje && it.fuente !== "Hacker News" ? Math.min(it.puntaje, 3) : 1;

  // 1. ¿pasó algo?
  const noticia = senales(NOTICIA, t, 3);
  const color = senales(COLOR, t, 3);
  p += noticia.length * 1.4 - color.length * 1.8;
  razones.push(...noticia, ...color.map((r) => `− ${r}`));

  // 2. ¿nos importa? La afinidad se busca también en la bajada; lo que queda afuera, solo en el título.
  const afinidad = it.tema === "mundo" ? [] : senales(AFINIDAD, contexto, 2);
  const afuera = senales(AFUERA, t, 2);
  p += afinidad.length * 1.2 - afuera.length * 3;
  razones.push(...afinidad.map((r) => `toca al oficio: ${r}`), ...afuera.map((r) => `− fuera de línea: ${r}`));
  if (it.tema === "mundo") {
    const escala = senales(ESCALA, contexto, 2);
    p += escala.length * 1.5;
    razones.push(...escala.map((r) => `escala: ${r}`));
  }

  // 3. ¿cuánto pesa?
  if (it.primaria) { p += 1; razones.push("fuente oficial"); }
  // Releases: cuentan las versiones del paquete principal, no los parches ni los paquetes secundarios.
  if (it.fuente.startsWith("GitHub ")) {
    if (/^@|\/.+@/.test(t)) { p -= 3; razones.push("− paquete secundario"); }
    if (/\bv?\d+\.\d+\.[1-9]\d*\b/.test(t)) { p -= 2; razones.push("− versión de parche"); }
  }
  if (it.fuente === "Hacker News" && it.puntaje) {
    const hn = Math.min(2, it.puntaje / 400);
    p += hn;
    if (hn >= 1) razones.push(`${it.puntaje} votos en Hacker News`);
  }
  if (FUENTE_COLOR.has(it.fuente)) p -= 0.8;

  // Que varios medios lo publiquen suma mucho, salvo que sea color: un homenaje viral en tres medios
  // sigue siendo un homenaje viral.
  const medios = extra.medios ?? 1;
  const clase = noticia.length > color.length || (noticia.length === color.length && color.length === 0 && medios > 1) ? "noticia" : "color";
  if (medios > 1) {
    p += (clase === "noticia" ? 2 : 0.8) * Math.min(medios - 1, 3);
    razones.push(`lo publicaron ${medios} medios`);
  }
  // Actualidad: lo de las últimas horas suma; lo de ayer o antes resta.
  if (it.fecha) {
    const h = (Date.now() - Date.parse(it.fecha)) / 3.6e6;
    if (h >= 0 && h < 30) p += 1.5 * (1 - h / 30);
    else if (h >= 30) { p -= 1; razones.push("− no es de hoy"); }
  }
  return { puntaje: Math.round(p * 10) / 10, clase, razones };
}

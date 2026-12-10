// Curaduría sin modelo. No alcanza con que algo sea noticia: tiene que importarle a un estudio de
// diseño y desarrollo. Cada item recibe un puntaje con sus razones, en tres capas:
//
//   1. ¿pasó algo?          NOTICIA suma (murió, lanzó, compró, demandó, abrió, ganó) y COLOR resta
//                           (perfiles, homenajes, nostalgia, preguntas, opinión, "cómo X hizo Y").
//   2. ¿nos importa?        AFINIDAD suma lo que toca al oficio; lo de diseño suma más que el resto.
//                           AFUERA resta lo que no es para este diario: política, campañas,
//                           celebridades, crimen, deportes.
//   3. ¿es de ahora?        varios medios que lo confirman, fuente oficial y que sea de las últimas horas.
//
// Ningún medio pesa más que otro: lo que decide es la noticia. El recorte son las mejores (9 por día,
// 14 por semana, 24 por mes; ver TAMANOS), con un cupo por tema (diseño primero), máximo dos por
// fuente, cripto dentro de Tech con tope y lugar para el under: lo que lanza alguien que nadie conoce
// y pega igual. La curaduría ampliada son las que siguen (hasta 36, 60 o 90 en total).
// Las listas se editan acá; el criterio en palabras está en CRITERIO y en agent/instructions.md.

import { FEEDS, type Tema } from "./fuentes";
import type { Item } from "./lectores";

export interface Curado {
  tema?: Tema; // "tools" si es el lanzamiento de una herramienta; si no, el de la fuente
  puntaje: number;
  clase: "noticia" | "color";
  razones: string[]; // en castellano, para mostrar
  under: boolean; // lo publica alguien chico o independiente, no una empresa ni un medio grande
}

// El criterio, para mostrarlo en la página.
export const CRITERIO = {
  es: "news_405 es un filtro de noticias. Lee más de 150 fuentes (medios, blogs oficiales, releases de GitHub, Hacker News y X) y se queda con lo que nos importa: diseño primero (también dirección de arte, campañas y motion), después herramientas, tecnología y startups, arte y cultura. Qué entra lo deciden reglas fijas: solo hechos con fuente, como un lanzamiento, una compra, una demanda, un cierre o una apertura. No entran opinión, listas, ofertas, notas patrocinadas, política, guerras, celebridades, crimen ni deportes. Si varios medios cuentan lo mismo, es una sola noticia y se ve quién la publicó primero. Después, los agentes editan cada nota con lo que dice la fuente, la traducen, la ubican en el mapa y la conectan con las noticias relacionadas en hilos, para seguir cada historia en el tiempo. Arriba va lo que le cambia algo a más gente del oficio; debajo, lo chico o independiente que la comunidad levantó. Argentina y la región suman, pero no pasan adelante de algo más grande. Tres vistas: hoy (las últimas 48 horas), la semana y el mes. Cada nota lleva a su fuente original.",
  en: "news_405 is a news filter. It reads more than 150 sources (outlets, official blogs, GitHub releases, Hacker News and X) and keeps what we care about: design first (art direction, campaigns and motion included), then tools, technology and startups, art and culture. Fixed rules decide what gets in: only facts with a source, like a launch, an acquisition, a lawsuit, a closing or an opening. No opinion, lists, deals, sponsored posts, politics, wars, celebrities, crime or sports. When several outlets tell the same story, it is one story and you can see who published it first. Then the agents edit each story from what the source says, translate it, place it on the map and connect it with related stories into threads, so each story can be followed over time. On top goes what changes something for more people in the craft; below, the small or independent work the community picked up. Argentina and the region count, but they do not jump ahead of something bigger. Three views: today (the last 48 hours), the week and the month. Every story leads back to its original source.",
};

type Senal = [RegExp, string];

// 1. Señales de que pasó algo concreto.
const NOTICIA: Senal[] = [
  [/\b(dies|died|dead at|obituary)\b/i, "murió alguien"],
  [/\b(appoint(s|ed)?|nam(e|es|ed) .{0,40}(director|ceo|curator|head|editor)s?|co-directors?|directorship|takes the helm|to (lead|head|run) the|hires|steps? down|resigns?|fired|ousted|new (director|ceo|curator)|leadership team|adds senior|(will|to) represent)\b/i, "cambio de cargo"],
  [/\b(sells?|sold|auction(s|ed)?|record price|hammer price|sotheby'?s|christie'?s|phillips)\b/i, "venta o subasta"],
  [/\b(acquir(es|ed|ing)|buys|bought|merger|merges|takeover|deal to|agrees to buy)\b/i, "compra o fusión"],
  [/\b(raises?|funding|valuation|series [a-e]\b|ipo|seed round)\b/i, "inversión o valuación"],
  [/\b(launch(es|ed)?|releas(es|ed)|unveil(s|ed)?|announc(es|ed)|introduc(es|ed)|ships|rolls? out|open-?sourc(es|ed)|now available|generally available|redesign(s|ed)?|rebrand(s|ed)?|names|reveals|of the year|price (hike|increase)|doubles .{0,20}prices?)\b/i, "lanzamiento o anuncio"],
  [/\b(opens|opened|reopens?|reopened|closes|closed|closing|shut(s|ting)? down|cancel(s|led)?|postpone(s|d)?|scrap(s|ped))\b/i, "abre, cierra o se cancela"],
  [/\b(sues?|sued|lawsuit|court|judge|ruling|verdict|settle(s|ment)?|fine[sd]?|antitrust|investigat(es|ion))\b/i, "justicia o investigación"],
  [/\b(bans|banned|ban on|regulat(es|ion|ors?)|new law|bill|european commission|policy)\b/i, "regulación"],
  [/\b(strike|boycott|open letter|walk ?out|layoffs?|lays off|cuts? (jobs|staff)|union)\b/i, "conflicto laboral o del sector"],
  [/\b(wins?|won|award(s|ed)?|prize|shortlist(ed)?)\b/i, "premio"],
  [/\b(report|study|data|survey|finds|found that)\b/i, "dato o estudio"],
  // Mercados y cripto: lo que se movió (una caída, un máximo, una venta grande, una votación).
  [/\b(plunge[sd]?|tumble[sd]?|slump(s|ed)?|crash(es|ed)?|sell-?off|falls?|fell|drops?|dropped|sinks?|sank|surge[sd]?|soars?|soared|rebound(s|ed)?|hits? .{0,20}\b(low|high)|tops \$|record (low|high)|inflows?|outflows?|exits|liquidat\w+|goes live|vote[sd]?|approv(es|ed)|finaliz(es|ed)|propos(es|ed)|moves? \$[\d.]+|transfers? \$[\d.]+|backs?|throws? weight behind|hack(ed)?|exploit(ed)?|drain(s|ed)?|halts?|freez(es|e)|froze|underwater|paper loss(es)?|wip(es|ed) out|tests \$[\d.]+)\b/i, "movimiento de mercado o decisión"],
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
  [/^(thank you hn|ask hn|tell hn)\b|^(i|my|we)\b/i, "post personal"],
  [/\?\s*$|^(could|can|should|will|would|is|are|does|do|did|has|have|was|were)\b/i, "pregunta u opinión: no es un hecho"],
  [/\b(may|might|could) (launch|arrive|come|ship|release|debut)|\b(reportedly|rumou?red|rumou?rs?|leak(ed|s)?|is said to|tipped to)\b/i, "rumor o especulación: no es un hecho"],
  // Pronósticos: "Bitcoin probablemente tocó piso", "podría llegar a", "el fin de semana va a valer".
  // No es un hecho: después puede no pasar. El hecho es cuánto vale, cuánto cayó, cuánto se liquidó.
  [/\b(likely|unlikely|could|may|might|expected to|poised to|on track to|set for|predicts?|predictions?|forecasts?|outlook|bets? on|warns?|warning|bottom(ed|s)?|cycle (low|high|top|bottom)|bull run|bear market|next (leg|week|month|year)|price targets?|targets? \$|eyes \$|road to \$|what'?s next|is coming|odds)\b/i, "pronóstico o futurología: no es un hecho"],
  [/\b(says|said|claims?|argues?|thinks|believes|according to)\b/i, "declaración de alguien: no es un hecho"],
  [/\b(ceremony|lecture|panel|keynote) (video|recording|livestream)\b/i, "video de un evento que ya pasó"],
  [/\b(op-?ed|commentary|column|viewpoint|perspective|the case for|the case against|we need to|why we should)\b/i, "opinión"],
  [/^[“"«]/, "título que es una cita"],
  [/\b(lowest price|best price|on sale|deals?|discount|% off|black friday|cyber monday|gift(s|ing)? (guide|ideas)|takeaway|recipe|desserts?|cakes?|cookies|yule log|panettone|holiday season)\b/i, "oferta o consumo"],
  [/\b(selects|picks|chooses|rounds up)\b|^(unpacking|\d+ )|\b\d+ (ways|things|reasons|tips|ideas|archetypes|favourite|favorite|best)\b|\b(highlights|roundup|round-up|picks)\b/i, "lista o selección"],
  [/\b(years? ago|i asked|my (story|journey)|lessons learned)\b/i, "relato personal"],
  [/\b(calls|says)\b.{0,60}[“"‘']/i, "declaración entre comillas"],
  [/\b(years? after|years? on|a year after|one year on|años después)\b/i, "aniversario o balance"],
  [/\b(the week|this week|weekly|newsletter|podcast|episode|morning links|gift guide|best of \d{4})\b/i, "resumen, lista o podcast"],
  [/\b(guide to|explainer|essay|opinion|analysis|the history of|a brief history|special report|guía|ensayo|opinión|análisis|crónica|la historia de)\b|^[^:]{3,40}:\s/i, "ensayo, guía o análisis: no es un acontecimiento"],
];

// 2. Lo que toca al oficio del estudio.
const AFINIDAD: Senal[] = [
  [/\b(art direct(ion|or|ors)|creative direct(ion|or|ors)|ad campaign|campaign|commercial|music video|title sequence|motion design|motion graphics|key visual|lookbook|brand film|cgi|vfx|animation studio)\b/i, "dirección de arte"],
  [/\b(startups?|raises|seed round|series [a-d]|y combinator|yc-backed|accelerator|unicorn|valuation)\b/i, "startups"],
  [/\b(ai|a\.i\.|llm|model|gpt|claude|gemini|grok|chatbot|agents?|machine learning|neural|inference|open weights?)\b/i, "IA"],
  [/\b(open source|developers?|api|sdk|framework|javascript|typescript|python|rust|browser|compiler|database|github|npm|programming|software|chip|gpu|nvidia)\b/i, "desarrollo"],
  [/\b(apple|google|meta|microsoft|amazon|openai|anthropic|figma|adobe|vercel|cloudflare|spotify|tiktok|youtube|instagram|x\.com|bluesky|substack|netflix|samsung|nintendo)\b/i, "plataformas"],
  [/\b(copyright|licens(e|ing)|trademark|privacy|data protection|gdpr|antitrust|monopoly|content moderation|deepfake|surveillance|encryption)\b/i, "derechos y regulación digital"],
  [/\b(design(er|ers)?|typeface|typography|font|branding|logo|identity|ux|ui|interface|product design|graphic|illustrat(ion|or)|colou?r of the year|pantone)\b/i, "diseño"],
  [/\b(architect(ure|s)?|urban|city plan\w*|pavilion|housing|skyscraper|masterplan|landscape architect)\b/i, "arquitectura y ciudad"],
  [/\b(museum|gallery|galleries|curator|exhibition|biennale|biennial|triennial|documenta|art basel|frieze|manifesta|art fair|collection|artist|venice)\b/i, "arte e instituciones"],
  [/\b(salone|design week|design miami|fashion week|met gala|couture|luxury|lvmh|kering|chanel|prada|gucci|fashion)\b/i, "moda y diseño de producto"],
  [/\b(music|album|label|streaming|royalt(y|ies)|record(ing)? industry|concert|tour|festival|film|cinema|box office|studio|publishing|publisher|magazine|newspaper|media)\b/i, "industria cultural"],
  [/\b(creator|internet culture|meme|platform|subscription|newsletter economy|games?|gaming|video game)\b/i, "cultura de internet"],
  [/\b(bitcoin|btc|ethereum|ether|solana|monero|zcash|bnb|crypto|cripto\w*|blockchain|stablecoins?|tokeniz\w+|etfs?|cryptograph\w*|post-quantum|quantum)\b/i, "cripto y criptografía"],
  // Castellano
  [/\b(inteligencia artificial|diseño|arquitectura|museo|bienal|muestra|exposición|artista|galería|editorial|música|cine|moda|tecnolog\w+)\b/i, "afinidad (castellano)"],
];

// Lo que se puede ir a ver: muestras, bienales, ferias, pabellones.
const MUESTRA = /\b(exhibition|exhibit|retrospective|survey show|biennale|biennial|triennial|documenta|art basel|frieze|manifesta|art fair|pavilions?|on view|show opens|muestra|bienal|exposición|retrospectiva|feria)\b/i;

// Artistas y temas que el equipo no quiere en el diario, aunque los cubran todos los medios.
// objkt (mercado de NFT): tampoco.
const VETADOS = /\b(banksy|objkt(com)?)\b/i;

// Notas puntuales que el equipo ya rechazó (o que la redacción no pudo verificar): no vuelven ni al
// recorte, ni a la ampliada, ni al recorte de cada lector.
const DESCARTES: RegExp[] = [
  /\bvevo\b.*\bshut/i, // el cierre de Vevo
  /\bnigeria\b.*\bdesign system/i, // el sistema de diseño del gobierno de Nigeria
  /\bleckey\b.*\b(rep|represent\w*|biennale|venice)\b/i, // quién representa al Reino Unido en Venecia
  /\brenault\b.*\blogo\b/i, // no hay anuncio de logo nuevo en diciembre de 2026; el de Landor es de 2021
];

// Los actores grandes del oficio: lo que hacen mueve a toda la industria del diseño, el arte y la tecnología.
const GRANDES = /\b(Canva|Figma|Adobe|Apple|Google|OpenAI|Anthropic|Microsoft|Meta|Nvidia|Autodesk|Blender|ComfyUI|Midjourney|Runway|Framer|Webflow|Vercel|GitHub|Pantone|Spotify|Netflix|Samsung|Sony|Nintendo|Amazon|TikTok|YouTube|Instagram|Shopify|Unity|Epic Games|Christie'?s|Sotheby'?s|Art Basel|Pritzker|LVMH|Prada|IKEA|Pentagram|Wolff Olins|Landor)\b/;

// Cripto: lo que mueve a Bitcoin o Ethereum, y la criptografía frente a la IA y la computación cuántica
// (el tema caliente de diciembre de 2026), suma como un actor grande.
const CRIPTO_GRANDE = /\b(bitcoin|btc|ethereum|ether)\b/i;
const CRIPTOGRAFIA = /\b(cryptograph\w*|encryption|post-quantum|quantum)\b/i;

// Tools: el lanzamiento de una herramienta de diseño o creativa (casi siempre con IA, no siempre).
// Pasa a su propio tema, aparte de diseño y tech.
// Que la gente ya puede usar: se lanzó, se publicó, está disponible, se abrió.
const DISPONIBLE = /\b(show hn|free (tool|plugin|add-?on|script|asset|font|texture|material)s?|launch(es|ed)?|releas(es|ed)|unveil(s|ed)?|introduc(es|ed)|ships|rolls? out|open-?sourc(es|ed|ing)|now available|generally available|available|opens|debuts?|drops)\b/i;
const TOOLS = /\b(open-?source|librar(y|ies)|sdk|api|plugins?|tools?|plug-ins?|add-?ons?|extensions?|apps?|generators?|editors?|templates?|mock-?ups?|design systems?|figma|framer|webflow|canva|photoshop|illustrator|premiere|after effects|lightroom|firefly|indesign|midjourney|runway|comfyui|krea|spline|rive|blender|cinema 4d|houdini|touchdesigner|cursor|v0|lovable|replit|image model|video model|nano banana|sora|veo|kling|stable diffusion|flux|agents?|three\.js|webgl|shaders?|fonts?|typefaces?|interface|desktop|model trained)\b/i;

// Las palabras genéricas (app, API, agente, extensión, open source) no alcanzan solas: tiene que ser algo
// para diseñar o crear. Un rediseño de la app de Discord es tech, no Tools.
const CREATIVO = /\b(design\w*|creative|creators?|artists?|images?|photo\w*|video|3d|fonts?|type|typefaces?|typograph\w*|illustrat\w*|animat\w*|motion|ui|ux|interfaces?|render\w*|shaders?|webgl|webgpu|three\.js|music|audio|art|drawing|sketch\w*|logos?|brand\w*|colou?rs?|vector|svg|css|canvas|generative|textures?|sprites?|pixel\w*|mock-?ups?|prototyp\w*|splats?|vfx|cg|materials?|layouts?|websites?|portfolio|figma|framer|webflow|canva|photoshop|illustrator|premiere|after effects|lightroom|firefly|indesign|midjourney|runway|comfyui|krea|spline|rive|blender|cinema 4d|houdini|touchdesigner|nuke|maya|zbrush|unreal|unity|geometry nodes|pbr|v0|lovable|image model|video model|nano banana|sora|veo|kling|stable diffusion|flux|product hunt|model trained)\b/i;

const ES_HERRAMIENTA = /\b(add-?ons?|plugins?|plug-ins?|tools?|toolkits?|scripts?|librar(y|ies)|textures?|materials?|assets?|unwrappers?|generators?|editors?|apps?|renderers?|releases?|released|beta|v?\d+\.\d+(\.\d+)?)\b/i;
const FUENTES_TOOLS = new Set(["Product Hunt Diseño", "CG Channel"]);

// Argentina y la región: suma aparte, no compite con la afinidad por oficio.
const ARGENTINA = /\b(argentin\w*|buenos aires|córdoba|rosario|mendoza|montevideo|uruguay\w*|latin america|latam|latinoam\w*)\b/i;
const FUENTES_AR = new Set(FEEDS.filter((f) => f.sede === "Buenos Aires").map((f) => f.nombre));

// 2. Lo que no es para este diario.
const AFUERA: Senal[] = [
  [/\b(running for|runs for|run for|campaign(s|ing)?|candidate|candidacy|primar(y|ies)|polls?|polling|endorse(s|d|ment)?|rally|bid for|senate run|re-?election|midterms?|caucus)\b/i, "campaña o candidatura"],
  [/\b(democrats?|republicans?|gop|maga|tories|tory|labour leader|partisan|speaker of the house|filibuster|trump|biden|putin|zelensky|netanyahu|kremlin|white house|parliament|congress)\b/i, "política"],
  [/\b(war|invasion|ceasefire|missiles?|airstrikes?|troops|military|mercenar\w+|hamas|hezbollah|ukraine|russia|gaza|sudan)\b/i, "guerra o geopolítica"],
  [/\b(kardashian|royal family|prince|princess|king charles|duchess|red carpet|dating|divorce|engaged|wedding|pregnan\w+|outfit|spotted)\b/i, "celebridades"],
  [/\b(murder(ed)?|shooting|shot dead|stabb(ed|ing)|arrested|police|homicide|kidnap\w*|trial of|sentenced)\b/i, "crimen"],
  [/\b(nfl|nba|mlb|nhl|premier league|champions league|world cup|olympics?|super bowl|playoffs?|quarterback|striker|goalkeeper|tennis|golf|formula (one|1)|f1)\b/i, "deportes"],
  [/\b(candidatura|precandidat\w+|campaña electoral|encuestas?|internas|reelección)\b/i, "campaña o candidatura"],
  [/\b(squirrels?|cats?|dogs?|puppies|kittens?|banksy|viral|goes viral|fans react|internet reacts|horoscope|recipe|diet)\b/i, "curiosidad o viral"],
];

// Lo que toca al diseño suma más: es lo primero del diario.
// La arquitectura es parte del diseño, pero pesa como cualquier otro tema: no suma extra.
const DISENO = new Set(["diseño", "moda y diseño de producto", "dirección de arte"]);
const ARQ = "toca al oficio: arquitectura y ciudad";

// Fuentes chicas o independientes: lo que publican cuenta como under. No suman puntaje: se les
// guarda lugar en el recorte para que no todo sea lo que dicen las empresas y los medios grandes.
// Fuentes de dirección de arte y motion: publican piezas, no noticias.
const ARTE_DIR = new Set(["Motionographer", "Stash"]);
const UNDER = new Set(["Hacker News", "Sidebar", "Codrops", "Creative Boom", "Nada Respetable", "421", "Gràffica"]);
const esUnder = (it: Item) =>
  it.under ?? (UNDER.has(it.fuente) || it.fuente.startsWith("Bluesky"));

// El recorte y la curaduría ampliada, por período. El recorte no es un número fijo: `ideal` es a lo
// que apunta (si hay poco bueno, quedan menos) y solo una nota excepcional (UMBRAL + EXTRA) lo
// estira hasta `max`. El cupo por tema reparte el ideal: diseño primero.
export interface Tamano {
  ideal: number;
  max: number;
  ampliada: number;
  minimo: number; // notas que cada sección tiene aseguradas en el recorte (sus mejores)
  under: number; // lugares guardados para el under
  arq: number; // máximo de arquitectura
  cripto: number; // máximo de cripto en el recorte: es parte de Tech, no una sección
  cupo: Record<Tema, number>;
  tools: number; // Tools que el recorte busca tener (sobre todo del under: alguien lanzó una herramienta)
}
export const TAMANOS: Record<"hoy" | "semana" | "mes", Tamano> = {
  // Tools en el recorte: pocas y las más relevantes (2 en el día, 4 o 5 en la semana, 6 o 7 en el mes, sobre todo
  // del under). El resto va a la ampliada, donde sí entran muchas (pedido del estudio, 10/12/2026).
  hoy: { ideal: 9, max: 15, ampliada: 36, minimo: 1, under: 2, arq: 1, cripto: 1, tools: 2, cupo: { diseño: 4, tech: 3, tools: 2, arte: 2, cultura: 1 } },
  semana: { ideal: 16, max: 22, ampliada: 60, minimo: 2, under: 3, arq: 2, cripto: 2, tools: 4, cupo: { diseño: 5, tech: 4, tools: 5, arte: 3, cultura: 2 } },
  mes: { ideal: 30, max: 36, ampliada: 90, minimo: 3, under: 4, arq: 3, cripto: 3, tools: 6, cupo: { diseño: 8, tech: 7, tools: 7, arte: 5, cultura: 3 } },
};
export const tamanoDe = (horas: number): Tamano => (horas > 200 ? TAMANOS.mes : horas > 48 ? TAMANOS.semana : TAMANOS.hoy);
export const EXTRA = 3; // puntos sobre el umbral para pasar el ideal
export const POR_FUENTE = 2; // en el recorte, máximo por fuente
export const POR_FUENTE_AMPLIADA = 4;
export const UMBRAL = 5.5; // para entrar al recorte: mejor menos notas que relleno
export const UMBRAL_AMPLIADA = 2.8;

function senales(lista: Senal[], texto: string, max: number): string[] {
  const out: string[] = [];
  for (const [re, r] of lista) if (out.length < max && re.test(texto)) out.push(r);
  return out;
}

export function curar(it: Item, extra: { medios?: number; horas?: number } = {}): Curado {
  const t = it.titulo;
  const contexto = `${t} ${it.resumen ?? ""}`;
  const razones: string[] = [];
  // Lo publica alguien chico (una cuenta, un estudio, una fuente independiente): sirve para los me gusta.
  const chico = esUnder(it);
  let p = 1;

  // En las fuentes de herramientas (Product Hunt, CG Channel) y en los posts de X que lanzan una herramienta, cada entrada es una
  // herramienta nueva: "Nombre: qué hace" ya dice qué pasó, no es un ensayo.
  // Una obra hecha con Blender no es una herramienta: tiene que ser un add-on, un plugin, una versión nueva.
  const herramienta = (FUENTES_TOOLS.has(it.fuente) && (it.tema === "tools" || (ES_HERRAMIENTA.test(t) && CREATIVO.test(t)))) || (it.fuente.startsWith("X @") && it.tema === "tools");

  // 1. ¿pasó algo?
  const noticia = senales(NOTICIA, t, 3);
  const color = senales(COLOR, t, 3).filter((r) => !(herramienta && r.startsWith("ensayo, guía")));
  p += noticia.length * 1.4 - color.length * 1.8;
  // La futurología no entra: aunque diga "cae" o "sube", si es un pronóstico no es un hecho.
  if (color.includes("pronóstico o futurología: no es un hecho")) p -= 4;
  razones.push(...noticia, ...color.map((r) => `− ${r}`));

  // Un título que no dice qué pasó ("El infierno está vacío", "3 viajes de ida") no sirve en la
  // portada: el que lee no sabe si es una película, un libro o una muestra.
  // En las fuentes de dirección de arte, cada nota es una pieza nueva (una campaña, un video, unos
  // títulos): "Estudio | Proyecto" ya dice qué pasó, y entra como trabajo publicado.
  const pieza = (ARTE_DIR.has(it.fuente) || herramienta) && !color.length;
  if (pieza) {
    p += 1.5;
    razones.push(herramienta ? "herramienta nueva" : "pieza nueva de dirección de arte");
  } else if (!noticia.length) {
    p -= 1.5;
    razones.push("− el título no dice qué pasó");
    if (t.split(/\s+/).length < 7) p -= 1;
  }

  // 2. ¿nos importa? La afinidad se busca también en la bajada; lo que queda afuera, solo en el título.
  const afinidad = senales(AFINIDAD, contexto, 2);
  const afuera = senales(AFUERA, t, 2);
  p += afinidad.reduce((s, r) => s + (DISENO.has(r) ? 1.8 : 1.2), 0) - afuera.length * 3;
  razones.push(...afinidad.map((r) => `toca al oficio: ${r}`), ...afuera.map((r) => `− fuera de línea: ${r}`));
  if (it.tema === "diseño") { p += 0.8; razones.push("diseño va primero"); }
  // Lo que pasa en Argentina y la región, y lo que lanza un estudio o alguien independiente
  // (el caso JOYCO con PortalGL), es lo que más le interesa al equipo.
  if (!afuera.length && (ARGENTINA.test(`${contexto} ${it.quien ?? ""}`) || FUENTES_AR.has(it.fuente))) { p += 0.7; razones.push("Argentina o la región"); }
  // Relevancia: lo que hace un actor grande del oficio le cambia algo a todo el mundo que trabaja en
  // esto. Un lanzamiento, una compra o un despido de Canva, Figma o Adobe pesa más que el de un estudio.
  const grande = GRANDES.exec(t);
  // Under es un lanzamiento creativo o de una startup de alguien chico: una herramienta nueva, un
  // proyecto, un producto. No es under una nota de un medio chico ni un post sobre una empresa grande.
  const under = chico && !grande && (it.tema === "diseño" || it.tema === "tech" || it.tema === "tools") && (noticia.includes("lanzamiento o anuncio") || herramienta) && !color.length;
  if (grande && noticia.length && !color.length) { p += 1.8; razones.push(`relevancia: lo hace ${grande[1]}`); }
  if (!grande && noticia.length && !color.length && CRIPTO_GRANDE.test(t)) { p += 1.6; razones.push("relevancia: mueve a Bitcoin o Ethereum"); }
  // El dato del mercado (cuánto vale, cuánto cayó, cuánto se perdió) es el hecho que buscamos en cripto.
  if (!color.length && CRIPTO_GRANDE.test(t) && noticia.includes("movimiento de mercado o decisión") && /\$[\d.,]+ ?(billion|million|trillion|[bmk])?\b|\d+(\.\d+)?%/i.test(t)) {
    p += 1.4; razones.push("dato del mercado: cuánto vale o cuánto se movió");
  }
  if (noticia.length && !color.length && CRIPTOGRAFIA.test(t)) { p += 1; razones.push("tema del mes: criptografía, IA y computación cuántica"); }
  if (under && noticia.includes("lanzamiento o anuncio")) { p += 1.2; razones.push("lo lanza un estudio o alguien independiente"); }
  // Un obituario solo importa si es de alguien del oficio (diseño, arquitectura, moda).
  if (noticia.includes("murió alguien") && !afinidad.some((r) => DISENO.has(r))) { p -= 6; razones.push("− obituario fuera del diseño"); }
  // Arte: importa lo que se puede ir a ver (una muestra, una bienal, una feria, un pabellón), no quién
  // dirige qué museo. Los nombramientos restan salvo que sean de una empresa grande del oficio.
  // Quién dirige, cura o representa a un país en una bienal no es la muestra: no suma como muestra.
  const cargo = noticia.includes("cambio de cargo") || noticia.includes("cambio de cargo o muerte");
  if (MUESTRA.test(t) && !cargo) { p += 1.6; razones.push("muestra, bienal o feria"); }
  if (cargo && !grande) {
    p -= 6;
    razones.push("− nombramiento: no le cambia nada al oficio");
  }
  // Vetados por el equipo. Banksy: no nos interesa su obra, no entra al diario.
  if (VETADOS.test(contexto)) { p -= 99; razones.push("− vetado por el equipo"); }
  if (DESCARTES.some((re) => re.test(t))) { p -= 99; razones.push("− descartada por el equipo"); }

  // 3. ¿es de ahora y está confirmado?
  if (it.primaria) { p += 1; razones.push("fuente oficial"); }
  // Releases: cuentan las versiones del paquete principal, no los parches ni los paquetes secundarios.
  if (it.fuente.startsWith("GitHub ")) {
    if (/^@|\/.+@/.test(t)) { p -= 3; razones.push("− paquete secundario"); }
    if (/\bv?\d+\.\d+\.[1-9]\d*\b/.test(t)) { p -= 2; razones.push("− versión de parche"); }
  }
  // Under: un lanzamiento chico que la gente levanta (votos en Hacker News, likes en Bluesky o X).
  if (/^show hn\b/i.test(t)) { p += 1.2; razones.push("lanzamiento independiente"); }
  if (it.puntaje && (it.fuente === "Hacker News" || it.fuente.startsWith("Bluesky") || it.fuente.startsWith("X"))) {
    const tope = it.fuente === "Hacker News" ? 400 : 2000;
    // Los me gusta empujan al under; a una empresa grande con muchos seguidores le suman poco.
    const eco = Math.min(chico ? 1.2 : 0.6, it.puntaje / tope);
    p += eco;
    if (eco >= 0.5) razones.push(it.fuente === "Hacker News" ? `${it.puntaje} votos en Hacker News` : `${it.puntaje} me gusta`);
  }
  if (under) razones.push("under");

  // Que varios medios lo publiquen suma mucho, salvo que sea color: un homenaje viral en tres medios
  // sigue siendo un homenaje viral.
  // Las cuentas de la red del estudio que lo levantaron cuentan como medios que lo confirman.
  const ecos = it.ecos?.length ?? 0;
  if (ecos) razones.push(`lo levantaron ${ecos} cuenta${ecos > 1 ? "s" : ""} de la red`);
  // Los ecos de la red suman aparte y menos que un medio: la red del estudio es chica y está muy
  // concentrada en Buenos Aires, así que no puede pesar como la cobertura de medios de todo el mundo.
  const medios = extra.medios ?? 1;
  const clase = noticia.length > color.length || (noticia.length === color.length && color.length === 0 && (medios > 1 || ecos > 1)) ? "noticia" : "color";
  if (medios > 1) {
    p += (clase === "noticia" ? 2 : 0.8) * Math.min(medios - 1, 3);
    razones.push(`lo publicaron ${medios} medios`);
  }
  if (ecos) p += Math.min(ecos, 4) * 0.2;
  // Actualidad: lo de las últimas horas suma; lo de ayer o antes resta.
  if (it.fecha) {
    const h = (Date.now() - Date.parse(it.fecha)) / 3.6e6;
    // En la semana, lo de los siete días compite parejo y lo reciente suma un poco.
    const ventana = (extra.horas ?? 48) > 48 ? extra.horas! : 30;
    if (h >= 0 && h < ventana) p += (ventana > 30 ? 0.5 : 1.5) * (1 - h / ventana);
    else if (h >= ventana) { p -= 1; razones.push(ventana > 200 ? "− es de antes de este mes" : ventana > 30 ? "− es de antes de esta semana" : "− no es de hoy"); }
  }
  // Tools: un lanzamiento (no un despido ni una demanda) de algo que se usa para diseñar o crear.
  // Basta con que ya se pueda usar (ComfyUI Desktop, PortalGL de JOYCO, un plugin, un generador). No
  // entra lo que es de arte o cultura, ni un despido o una demanda.
  const tool = (herramienta && !color.length) || TOOLS.test(t) && CREATIVO.test(t) && DISPONIBLE.test(t) && (it.tema === "diseño" || it.tema === "tech") && !color.length &&
    !noticia.includes("conflicto laboral o del sector") && !noticia.includes("justicia o investigación") && !noticia.includes("inversión o valuación");
  if (tool) razones.push("es una herramienta: va a Tools");
  return { tema: tool ? "tools" : it.tema, puntaje: Math.round(p * 10) / 10, clase, razones, under };
}

// Arma el recorte y la ampliada sobre notas ya ordenadas por puntaje. Marca cada una y devuelve
// por qué quedó afuera la que pasaba el umbral pero no entró.
// Cripto: una nota es de cripto si el título habla de monedas, exchanges o tokens (no por el medio:
// Decrypt también cubre IA, como el lanzamiento de Nano Banana 3).
const TITULO_CRIPTO = new RegExp(String.raw`\b(bitcoin|btc|ethereum|ether|eth|crypto|cripto|stablecoins?|solana|binance|coinbase|blockchain|tokens?|defi|nfts?|xrp|ripple|tether|usdc|zcash|monero|bitmine|memecoins?|etfs? de bitcoin|spot bitcoin)\b`, "i");
export const esCripto = (x: { titulo?: string }) => TITULO_CRIPTO.test(x.titulo ?? "");

export function recortar<N extends { tema: Tema; fuente: string; titulo?: string; puntaje: number; under: boolean; cruce?: string; razones: string[]; portada: boolean; ampliada?: boolean }>(notas: N[], horas = 48): void {
  const T = tamanoDe(horas);
  const cruces = new Set<string>();
  const porTema = new Map<Tema, number>();
  const porFuente = new Map<string, number>();
  let n = 0;
  let u = 0; // notas del under que entraron
  const entra = (x: N) => {
    x.portada = true;
    if (x.under) u++;
    x.razones = x.razones.filter((r) => r !== "− se llenó el cupo del tema");
    n++;
    porTema.set(x.tema, (porTema.get(x.tema) ?? 0) + 1);
    porFuente.set(x.fuente, (porFuente.get(x.fuente) ?? 0) + 1);
    if (x.cruce) cruces.add(x.cruce);
    if (x.razones.includes(ARQ)) arq++;
    if (esCripto(x)) cripto++;
  };
  let arq = 0;
  let cripto = 0;
  const libre = (x: N, umbral: number, maxFuente: number, maxArq = T.arq, maxCripto = T.cripto) =>
    !x.portada && x.puntaje >= umbral && !(x.cruce && cruces.has(x.cruce)) && (porFuente.get(x.fuente) ?? 0) < maxFuente &&
    !(x.razones.includes(ARQ) && arq >= maxArq) && !(esCripto(x) && cripto >= maxCripto);
  for (const x of notas) x.portada = false;

  // Primero lo más relevante de cada sección (Diseño, Tech, Tools, Arte, Cultura): sus mejores notas
  // entran aunque otra sección venga más fuerte, siempre que pasen un mínimo.
  for (const tema of Object.keys(T.cupo) as Tema[]) {
    for (const x of notas) {
      if ((porTema.get(tema) ?? 0) >= Math.min(T.minimo, T.cupo[tema])) break;
      if (x.tema === tema && libre(x, UMBRAL - 1, POR_FUENTE)) entra(x);
    }
  }
  // Tools tiene su piso: lo que lanza alguien (un estudio, un usuario en X, Product Hunt) entra con un
  // umbral más bajo, hasta llegar a las Tools que pide el período.
  // Primero las del under (un usuario en X que lanzó algo), después las demás.
  for (const x of [...notas.filter((n) => n.under), ...notas.filter((n) => !n.under)]) {
    if ((porTema.get("tools") ?? 0) >= T.tools) break;
    if (x.tema === "tools" && libre(x, UMBRAL - 2.5, POR_FUENTE)) entra(x);
  }
  // Después el under, para que tenga su lugar; después por tema con cupo; después lo que sobre.
  for (const x of notas) if (u < T.under && n < T.ideal && x.under && libre(x, UMBRAL, POR_FUENTE) && (porTema.get(x.tema) ?? 0) < T.cupo[x.tema]) entra(x);
  for (const x of notas) {
    if (n >= T.ideal || !libre(x, UMBRAL, POR_FUENTE)) continue;
    if ((porTema.get(x.tema) ?? 0) >= T.cupo[x.tema]) { x.razones.push("− se llenó el cupo del tema"); continue; }
    entra(x);
  }
  // Si un tema no llenó su cupo, lo fuerte de otro tema ocupa ese lugar (sin pasar el ideal).
  // Tools nunca pasa su cupo en el recorte: lo que sobra va a la ampliada.
  const toolsLleno = (x: N) => x.tema === "tools" && (porTema.get("tools") ?? 0) >= T.cupo.tools;
  for (const x of notas) if (n < T.ideal && libre(x, UMBRAL + 1, POR_FUENTE) && !toolsLleno(x)) entra(x);
  // Pasar el ideal, hasta el máximo, solo con lo excepcional.
  for (const x of notas) if (n < T.max && libre(x, UMBRAL + EXTRA, POR_FUENTE) && !toolsLleno(x)) { entra(x); x.razones.push("excepcional: pasa el ideal del recorte"); }

  // La ampliada: las que siguen, con más lugar por fuente.
  let a = 0;
  for (const x of notas) {
    if (n + a >= T.ampliada) break;
    if (!libre(x, UMBRAL_AMPLIADA, POR_FUENTE_AMPLIADA, T.arq + 3, T.cripto * 3)) continue;
    x.ampliada = true;
    a++;
    if (x.razones.includes(ARQ)) arq++;
    if (esCripto(x)) cripto++;
    porFuente.set(x.fuente, (porFuente.get(x.fuente) ?? 0) + 1);
    if (x.cruce) cruces.add(x.cruce);
  }
}

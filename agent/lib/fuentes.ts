// Fuentes fijas del diario. Todas son gratis y públicas.
// Se editan acá: agregar o sacar una fuente no requiere tocar nada más. Ninguna fuente pesa más que
// otra: lo que decide si algo entra es la noticia misma (ver lib/curaduria.ts).
// `npm run probar-fuentes` las prueba una por una y avisa cuáles fallan.
//
// tema: tech | diseño | arte | cultura (tech incluye IA, desarrollo y cripto). Hay un quinto tema,
// tools, que no sale de la fuente sino de la nota: el lanzamiento de una herramienta de diseño o
// creativa (ver TOOLS en lib/curaduria.ts). No hay "mundo": el
// diario cubre el mundo del diseño, la tecnología, el arte y la cultura, no la agenda general.
// sede: ciudad de la fuente (ver lib/lugares.ts). El radar del globo la usa cuando el título
// no nombra ningún lugar ni empresa conocida.

export type Tema = "tech" | "diseño" | "tools" | "arte" | "cultura";
export const TEMAS: Tema[] = ["diseño", "tech", "tools", "arte", "cultura"];

export interface FuenteFeed {
  nombre: string;
  url: string; // RSS o Atom
  tema: Tema;
  primaria?: boolean; // es la fuente original (changelog, newsroom, repo)
  sede?: string; // ciudad de lib/lugares.ts; sin sede, el radar solo ubica lo que el título nombra
  // Product Hunt titula solo con el nombre: el título se arma con el nombre y la bajada del lanzamiento.
  lanzamientos?: boolean;
}

// Releases de GitHub: la fuente primaria más confiable para herramientas.
export const REPOS: Array<{ repo: string; tema: Tema }> = [
  { repo: "anthropics/claude-code", tema: "tech" },
  { repo: "vercel/eve", tema: "tech" },
  { repo: "vercel/ai", tema: "tech" },
  { repo: "vercel/next.js", tema: "tech" },
  { repo: "vercel-labs/ui", tema: "tech" },
  { repo: "shadcn-ui/ui", tema: "tech" },
  { repo: "mrdoob/three.js", tema: "tech" },
  { repo: "pmndrs/react-three-fiber", tema: "tech" },
  { repo: "supabase/supabase-js", tema: "tech" },
  { repo: "comfyanonymous/ComfyUI", tema: "tech" },
  { repo: "openai/codex", tema: "tech" },
];

export const FEEDS: FuenteFeed[] = [
  // Tech: fuentes primarias (la empresa misma)
  { nombre: "Vercel", url: "https://vercel.com/atom", tema: "tech", primaria: true, sede: "San Francisco" },
  { nombre: "OpenAI", url: "https://openai.com/news/rss.xml", tema: "tech", primaria: true, sede: "San Francisco" },
  { nombre: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", tema: "tech", primaria: true, sede: "Nueva York" },
  { nombre: "Supabase", url: "https://supabase.com/rss.xml", tema: "tech", primaria: true, sede: "Singapur" },
  // Tech: medios
  { nombre: "Simon Willison", url: "https://simonwillison.net/atom/everything/", tema: "tech" },
  { nombre: "The Verge", url: "https://www.theverge.com/rss/index.xml", tema: "tech", sede: "Nueva York" },
  { nombre: "TechCrunch", url: "https://techcrunch.com/feed/", tema: "tech", sede: "San Francisco" },
  // Startups: rondas, lanzamientos y aceleradoras.
  { nombre: "TechCrunch Startups", url: "https://techcrunch.com/category/startups/feed/", tema: "tech", sede: "San Francisco" },
  { nombre: "Sifted", url: "https://sifted.eu/feed", tema: "tech", sede: "Londres" },
  { nombre: "Y Combinator", url: "https://www.ycombinator.com/blog/rss", tema: "tech", primaria: true, sede: "San Francisco" },
  { nombre: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", tema: "tech", sede: "Nueva York" },
  { nombre: "WIRED", url: "https://www.wired.com/feed/rss", tema: "tech", sede: "San Francisco" },
  { nombre: "404 Media", url: "https://www.404media.co/rss/", tema: "tech" },
  { nombre: "The Register", url: "https://www.theregister.com/headlines.atom", tema: "tech", sede: "Londres" },
  { nombre: "MIT Technology Review", url: "https://www.technologyreview.com/feed/", tema: "tech", sede: "Boston" },
  { nombre: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", tema: "tech", sede: "Nueva York" },
  { nombre: "The Block", url: "https://www.theblock.co/rss.xml", tema: "tech", sede: "Nueva York" },
  { nombre: "Decrypt", url: "https://decrypt.co/feed", tema: "tech", sede: "Nueva York" },
  { nombre: "Rest of World", url: "https://restofworld.org/feed/latest", tema: "tech", sede: "Nueva York" },
  // Diseño y arquitectura
  { nombre: "Dezeen", url: "https://www.dezeen.com/feed/", tema: "diseño", sede: "Londres" },
  { nombre: "ArchDaily", url: "http://feeds.feedburner.com/Archdaily", tema: "diseño", sede: "Santiago" },
  { nombre: "The Architect's Newspaper", url: "https://www.archpaper.com/feed/", tema: "diseño", sede: "Nueva York" },
  { nombre: "Wallpaper*", url: "https://www.wallpaper.com/rss", tema: "diseño", sede: "Londres" },
  { nombre: "designboom", url: "https://www.designboom.com/feed/", tema: "diseño", sede: "Milán" },
  { nombre: "It's Nice That", url: "http://feeds2.feedburner.com/itsnicethat/SlXC", tema: "diseño", sede: "Londres" },
  { nombre: "Codrops", url: "https://tympanus.net/codrops/feed/", tema: "diseño" },
  // Herramientas: lanzamientos de herramientas de diseño, 3D y creativas, también las chicas (el under).
  { nombre: "Figma", url: "https://www.figma.com/blog/feed/atom.xml", tema: "diseño", primaria: true, sede: "San Francisco" },
  { nombre: "Product Hunt Diseño", url: "https://www.producthunt.com/feed?category=design-tools", tema: "tools", lanzamientos: true },
  { nombre: "CG Channel", url: "https://www.cgchannel.com/feed/", tema: "diseño" },
  { nombre: "BlenderNation", url: "https://www.blendernation.com/feed/", tema: "diseño" },
  { nombre: "Show HN", url: "https://hnrss.org/show?points=80", tema: "tech" },
  { nombre: "Sidebar", url: "https://sidebar.io/feed.xml", tema: "diseño" },
  { nombre: "Design Week", url: "https://www.designweek.co.uk/feed/", tema: "diseño", sede: "Londres" },
  { nombre: "Creative Boom", url: "https://www.creativeboom.com/feed/", tema: "diseño", sede: "Manchester" },
  { nombre: "Fast Company Co.Design", url: "https://www.fastcompany.com/co-design/rss", tema: "diseño", sede: "Nueva York" },
  // Dirección de arte, motion y campañas.
  { nombre: "Motionographer", url: "https://motionographer.com/feed/", tema: "diseño", sede: "Nueva York" },
  { nombre: "Stash", url: "https://www.stashmedia.tv/feed/", tema: "diseño", sede: "Londres" },
  { nombre: "Adweek", url: "https://www.adweek.com/feed/", tema: "diseño", sede: "Nueva York" },
  { nombre: "Gràffica", url: "https://graffica.info/feed/", tema: "diseño", sede: "Valencia" },
  // Arte: noticias del sector (instituciones, mercado, cargos, bienales), no notas de color
  { nombre: "The Art Newspaper", url: "https://www.theartnewspaper.com/rss.xml", tema: "arte", sede: "Londres" },
  { nombre: "ArtReview", url: "https://artreview.com/rss.xml", tema: "arte", sede: "Londres" },
  { nombre: "Artnet News", url: "https://news.artnet.com/feed", tema: "arte", sede: "Nueva York" },
  { nombre: "Artforum", url: "https://www.artforum.com/feed/", tema: "arte", sede: "Nueva York" },
  { nombre: "Artsy", url: "https://www.artsy.net/rss/news", tema: "arte", sede: "Nueva York" },
  { nombre: "NYT Arte y Diseño", url: "https://rss.nytimes.com/services/xml/rss/nyt/ArtandDesign.xml", tema: "arte", sede: "Nueva York" },
  // Cultura: música, moda, cine, medios
  { nombre: "Business of Fashion", url: "https://www.businessoffashion.com/arc/outboundfeeds/rss/", tema: "cultura", sede: "Londres" },
  { nombre: "Pitchfork", url: "https://pitchfork.com/rss/news/", tema: "cultura", sede: "Nueva York" },
  { nombre: "Variety", url: "https://variety.com/v/biz/feed/", tema: "cultura", sede: "Los Ángeles" },
  { nombre: "Dazed", url: "https://www.dazeddigital.com/rss", tema: "cultura", sede: "Londres" },
  // Argentina
  { nombre: "421", url: "https://www.421.news/es/rss/", tema: "cultura", sede: "Buenos Aires" },
  { nombre: "Nada Respetable", url: "https://nadarespetable.com/feed", tema: "cultura", sede: "Buenos Aires" },
  { nombre: "La Nación Cultura", url: "https://www.lanacion.com.ar/arc/outboundfeeds/rss/category/cultura/?outputType=xml", tema: "cultura", sede: "Buenos Aires" },
  { nombre: "Revista Ñ", url: "https://www.clarin.com/rss/revista-enie/", tema: "arte", sede: "Buenos Aires" },
];

// Cuentas de Bluesky para mirar (handle, sin @). Se leen con la API pública, sin login.
// La lista arranca vacía a propósito: la completan ustedes con gente que sigan de verdad.
// Desde Telegram también se puede pedir: "sumá a fulano.bsky.social a las fuentes".
export const BLUESKY: Array<{ handle: string; tema: Tema }> = [];

// Ecosistema local: estudios y clientes de la región que conviene revisar antes de cerrar
// (lección de la edición 002: salió sin los Premios Tech.la por mirar solo fuentes de afuera).
export const LOCAL: Array<{ nombre: string; url: string }> = [
  { nombre: "Paisanos", url: "https://paisanos.io" },
  { nombre: "basement.studio", url: "https://basement.studio" },
];

// Usuario de Are.na del estudio (para el curador de inspiración).
export const ARENA_USUARIO = "mthd-405";

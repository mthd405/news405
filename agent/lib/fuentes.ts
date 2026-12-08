// Fuentes fijas del diario. Todas son gratis y públicas.
// Se editan acá: agregar, sacar o cambiar el peso de una fuente no requiere tocar nada más.
// `npm run probar-fuentes` las prueba una por una y avisa cuáles fallan.
//
// tema: mundo | tech | diseño | arte | cultura (tech incluye IA, desarrollo y cripto)
// sede: ciudad de la fuente (ver lib/lugares.ts). El radar del globo la usa cuando el título
// no nombra ningún lugar ni empresa conocida.
// peso: 1 (ruido de fondo) a 3 (casi siempre importa)

export type Tema = "mundo" | "tech" | "diseño" | "arte" | "cultura";
export const TEMAS: Tema[] = ["mundo", "tech", "diseño", "arte", "cultura"];

export interface FuenteFeed {
  nombre: string;
  url: string; // RSS o Atom
  tema: Tema;
  peso: 1 | 2 | 3;
  primaria?: boolean; // es la fuente original (changelog, newsroom, repo)
  sede?: string; // ciudad de lib/lugares.ts; sin sede, el radar solo ubica lo que el título nombra
}

// Releases de GitHub: la fuente primaria más confiable para herramientas.
export const REPOS: Array<{ repo: string; tema: Tema; peso: 1 | 2 | 3 }> = [
  { repo: "anthropics/claude-code", tema: "tech", peso: 3 },
  { repo: "vercel/eve", tema: "tech", peso: 3 },
  { repo: "vercel/ai", tema: "tech", peso: 2 },
  { repo: "vercel/next.js", tema: "tech", peso: 2 },
  { repo: "vercel-labs/ui", tema: "tech", peso: 2 },
  { repo: "shadcn-ui/ui", tema: "tech", peso: 2 },
  { repo: "mrdoob/three.js", tema: "tech", peso: 2 },
  { repo: "pmndrs/react-three-fiber", tema: "tech", peso: 1 },
  { repo: "supabase/supabase-js", tema: "tech", peso: 1 },
  { repo: "comfyanonymous/ComfyUI", tema: "tech", peso: 2 },
  { repo: "openai/codex", tema: "tech", peso: 2 },
];

export const FEEDS: FuenteFeed[] = [
  // Tech: fuentes primarias (la empresa misma)
  { nombre: "Vercel", url: "https://vercel.com/atom", tema: "tech", peso: 3, primaria: true, sede: "San Francisco" },
  { nombre: "OpenAI", url: "https://openai.com/news/rss.xml", tema: "tech", peso: 2, primaria: true, sede: "San Francisco" },
  { nombre: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", tema: "tech", peso: 1, primaria: true, sede: "Nueva York" },
  { nombre: "Supabase", url: "https://supabase.com/rss.xml", tema: "tech", peso: 1, primaria: true, sede: "Singapur" },
  // Tech: medios
  { nombre: "Simon Willison", url: "https://simonwillison.net/atom/everything/", tema: "tech", peso: 2 },
  { nombre: "The Verge", url: "https://www.theverge.com/rss/index.xml", tema: "tech", peso: 1, sede: "Nueva York" },
  { nombre: "TechCrunch", url: "https://techcrunch.com/feed/", tema: "tech", peso: 1, sede: "San Francisco" },
  { nombre: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", tema: "tech", peso: 1, sede: "Nueva York" },
  { nombre: "WIRED", url: "https://www.wired.com/feed/rss", tema: "tech", peso: 1, sede: "San Francisco" },
  { nombre: "404 Media", url: "https://www.404media.co/rss/", tema: "tech", peso: 2 },
  { nombre: "The Register", url: "https://www.theregister.com/headlines.atom", tema: "tech", peso: 1, sede: "Londres" },
  { nombre: "MIT Technology Review", url: "https://www.technologyreview.com/feed/", tema: "tech", peso: 2, sede: "Boston" },
  { nombre: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", tema: "tech", peso: 1, sede: "Nueva York" },
  { nombre: "The Block", url: "https://www.theblock.co/rss.xml", tema: "tech", peso: 1, sede: "Nueva York" },
  // Mundo
  { nombre: "BBC World", url: "https://feeds.bbci.co.uk/news/world/rss.xml", tema: "mundo", peso: 2, sede: "Londres" },
  { nombre: "The Guardian", url: "https://www.theguardian.com/world/rss", tema: "mundo", peso: 1, sede: "Londres" },
  { nombre: "Al Jazeera", url: "https://www.aljazeera.com/xml/rss/all.xml", tema: "mundo", peso: 1, sede: "Doha" },
  { nombre: "France 24", url: "https://www.france24.com/en/rss", tema: "mundo", peso: 1, sede: "París" },
  { nombre: "NPR", url: "https://feeds.npr.org/1004/rss.xml", tema: "mundo", peso: 1, sede: "Washington" },
  { nombre: "El País América", url: "https://feeds.elpais.com/mrss-s/pages/ep/site/elpais.com/section/america/portada", tema: "mundo", peso: 1, sede: "Madrid" },
  { nombre: "Rest of World", url: "https://restofworld.org/feed/latest", tema: "mundo", peso: 2, sede: "Nueva York" },
  // Diseño y arquitectura
  { nombre: "Dezeen", url: "https://www.dezeen.com/feed/", tema: "diseño", peso: 2, sede: "Londres" },
  { nombre: "ArchDaily", url: "http://feeds.feedburner.com/Archdaily", tema: "diseño", peso: 1, sede: "Santiago" },
  { nombre: "The Architect's Newspaper", url: "https://www.archpaper.com/feed/", tema: "diseño", peso: 1, sede: "Nueva York" },
  { nombre: "Wallpaper*", url: "https://www.wallpaper.com/rss", tema: "diseño", peso: 1, sede: "Londres" },
  { nombre: "designboom", url: "https://www.designboom.com/feed/", tema: "diseño", peso: 1, sede: "Milán" },
  { nombre: "It's Nice That", url: "http://feeds2.feedburner.com/itsnicethat/SlXC", tema: "diseño", peso: 1, sede: "Londres" },
  { nombre: "Codrops", url: "https://tympanus.net/codrops/feed/", tema: "diseño", peso: 1 },
  { nombre: "Sidebar", url: "https://sidebar.io/feed.xml", tema: "diseño", peso: 1 },
  // Arte: noticias del sector (instituciones, mercado, cargos, bienales), no notas de color
  { nombre: "The Art Newspaper", url: "https://www.theartnewspaper.com/rss.xml", tema: "arte", peso: 3, sede: "Londres" },
  { nombre: "ArtReview", url: "https://artreview.com/rss.xml", tema: "arte", peso: 2, sede: "Londres" },
  { nombre: "Artnet News", url: "https://news.artnet.com/feed", tema: "arte", peso: 2, sede: "Nueva York" },
  { nombre: "Artforum", url: "https://www.artforum.com/feed/", tema: "arte", peso: 2, sede: "Nueva York" },
  { nombre: "Artsy", url: "https://www.artsy.net/rss/news", tema: "arte", peso: 1, sede: "Nueva York" },
  { nombre: "NYT Arte y Diseño", url: "https://rss.nytimes.com/services/xml/rss/nyt/ArtandDesign.xml", tema: "arte", peso: 1, sede: "Nueva York" },
  // Cultura: música, moda, cine, medios
  { nombre: "Business of Fashion", url: "https://www.businessoffashion.com/arc/outboundfeeds/rss/", tema: "cultura", peso: 2, sede: "Londres" },
  { nombre: "Pitchfork", url: "https://pitchfork.com/rss/news/", tema: "cultura", peso: 1, sede: "Nueva York" },
  { nombre: "Music Business Worldwide", url: "https://www.musicbusinessworldwide.com/feed/", tema: "cultura", peso: 2, sede: "Londres" },
  { nombre: "Variety", url: "https://variety.com/v/biz/feed/", tema: "cultura", peso: 1, sede: "Los Ángeles" },
  { nombre: "Dazed", url: "https://www.dazeddigital.com/rss", tema: "cultura", peso: 1, sede: "Londres" },
  // Argentina
  { nombre: "421", url: "https://www.421.news/es/rss/", tema: "cultura", peso: 2, sede: "Buenos Aires" },
  { nombre: "La Nación Cultura", url: "https://www.lanacion.com.ar/arc/outboundfeeds/rss/category/cultura/?outputType=xml", tema: "cultura", peso: 1, sede: "Buenos Aires" },
  { nombre: "Revista Ñ", url: "https://www.clarin.com/rss/revista-enie/", tema: "arte", peso: 1, sede: "Buenos Aires" },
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

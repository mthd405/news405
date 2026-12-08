// Fuentes fijas del diario. Todas son gratis y públicas.
// Se editan acá: agregar, sacar o cambiar el peso de una fuente no requiere tocar nada más.
// `npm run probar-fuentes` las prueba una por una y avisa cuáles fallan.
//
// tema: ia | dev | diseño | arte | cripto | cultura | mundo | local
// sede: ciudad de la fuente (ver lib/lugares.ts). El radar del globo la usa cuando el título
// no nombra ningún lugar ni empresa conocida.
// peso: 1 (ruido de fondo) a 3 (casi siempre importa)

export type Tema = "ia" | "dev" | "diseño" | "arte" | "cripto" | "cultura" | "mundo" | "local";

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
  { repo: "anthropics/claude-code", tema: "ia", peso: 3 },
  { repo: "vercel/eve", tema: "ia", peso: 3 },
  { repo: "vercel/ai", tema: "dev", peso: 2 },
  { repo: "vercel/next.js", tema: "dev", peso: 2 },
  { repo: "vercel-labs/ui", tema: "dev", peso: 2 },
  { repo: "shadcn-ui/ui", tema: "dev", peso: 2 },
  { repo: "mrdoob/three.js", tema: "dev", peso: 2 },
  { repo: "pmndrs/react-three-fiber", tema: "dev", peso: 1 },
  { repo: "supabase/supabase-js", tema: "dev", peso: 1 },
  { repo: "comfyanonymous/ComfyUI", tema: "ia", peso: 2 },
  { repo: "openai/codex", tema: "ia", peso: 2 },
];

export const FEEDS: FuenteFeed[] = [
  // IA y herramientas
  { nombre: "Vercel", url: "https://vercel.com/atom", tema: "dev", peso: 3, primaria: true, sede: "San Francisco" },
  { nombre: "OpenAI", url: "https://openai.com/news/rss.xml", tema: "ia", peso: 2, primaria: true, sede: "San Francisco" },
  { nombre: "Supabase", url: "https://supabase.com/rss.xml", tema: "dev", peso: 2, primaria: true, sede: "Singapur" },
  { nombre: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", tema: "ia", peso: 1, primaria: true, sede: "Nueva York" },
  { nombre: "Simon Willison", url: "https://simonwillison.net/atom/everything/", tema: "ia", peso: 3 },
  // Tecnología en el mundo (no solo Silicon Valley)
  { nombre: "Rest of World", url: "https://restofworld.org/feed/latest", tema: "mundo", peso: 2 },
  { nombre: "The Verge", url: "https://www.theverge.com/rss/index.xml", tema: "ia", peso: 1 },
  { nombre: "TechCrunch", url: "https://techcrunch.com/feed/", tema: "ia", peso: 1 },
  { nombre: "Ars Technica", url: "https://feeds.arstechnica.com/arstechnica/index", tema: "ia", peso: 1 },
  { nombre: "WIRED", url: "https://www.wired.com/feed/rss", tema: "ia", peso: 1 },
  { nombre: "404 Media", url: "https://www.404media.co/rss/", tema: "ia", peso: 2 },
  // Diseño y desarrollo web
  { nombre: "Codrops", url: "https://tympanus.net/codrops/feed/", tema: "diseño", peso: 2 },
  { nombre: "Sidebar", url: "https://sidebar.io/feed.xml", tema: "diseño", peso: 2 },
  { nombre: "It's Nice That", url: "https://feeds.feedburner.com/itsnicethat/SlXC", tema: "diseño", peso: 1, sede: "Londres" },
  { nombre: "Dezeen", url: "https://www.dezeen.com/feed/", tema: "diseño", peso: 1, sede: "Londres" },
  { nombre: "designboom", url: "https://www.designboom.com/feed/", tema: "diseño", peso: 1, sede: "Milán" },
  // Arte
  { nombre: "Colossal", url: "https://www.thisiscolossal.com/feed/", tema: "arte", peso: 1, sede: "Chicago" },
  { nombre: "ARTnews", url: "https://www.artnews.com/feed/", tema: "arte", peso: 1, sede: "Nueva York" },
  { nombre: "Hyperallergic", url: "https://hyperallergic.com/rss/", tema: "arte", peso: 1, sede: "Nueva York" },
  // Cripto
  { nombre: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", tema: "cripto", peso: 1 },
  { nombre: "The Defiant", url: "https://thedefiant.io/api/feed", tema: "cripto", peso: 1 },
  // Cultura y moda
  { nombre: "Highsnobiety", url: "https://www.highsnobiety.com/feed/", tema: "cultura", peso: 1, sede: "Berlín" },
  { nombre: "Hypebeast", url: "https://hypebeast.com/feed", tema: "cultura", peso: 1, sede: "Hong Kong" },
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

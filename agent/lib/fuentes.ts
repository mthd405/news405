// Fuentes fijas del diario. Todas son gratis y públicas.
// Se editan acá: agregar, sacar o cambiar el peso de una fuente no requiere tocar nada más.
// `npm run probar-fuentes` las prueba una por una y avisa cuáles fallan.
//
// tema: ia | dev | diseño | cripto | cultura | local
// peso: 1 (ruido de fondo) a 3 (casi siempre importa)

export type Tema = "ia" | "dev" | "diseño" | "cripto" | "cultura" | "local";

export interface FuenteFeed {
  nombre: string;
  url: string; // RSS o Atom
  tema: Tema;
  peso: 1 | 2 | 3;
  primaria?: boolean; // es la fuente original (changelog, newsroom, repo)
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
  { nombre: "Vercel", url: "https://vercel.com/atom", tema: "dev", peso: 3, primaria: true },
  { nombre: "OpenAI", url: "https://openai.com/news/rss.xml", tema: "ia", peso: 2, primaria: true },
  { nombre: "Supabase", url: "https://supabase.com/rss.xml", tema: "dev", peso: 2, primaria: true },
  { nombre: "Hugging Face", url: "https://huggingface.co/blog/feed.xml", tema: "ia", peso: 1, primaria: true },
  { nombre: "Simon Willison", url: "https://simonwillison.net/atom/everything/", tema: "ia", peso: 3 },
  // Diseño y desarrollo web
  { nombre: "Codrops", url: "https://tympanus.net/codrops/feed/", tema: "diseño", peso: 2 },
  { nombre: "Sidebar", url: "https://sidebar.io/feed.xml", tema: "diseño", peso: 2 },
  { nombre: "Brand New", url: "https://www.underconsideration.com/brandnew/index.xml", tema: "diseño", peso: 2 },
  { nombre: "It's Nice That", url: "https://www.itsnicethat.com/rss", tema: "diseño", peso: 1 },
  // Cripto
  { nombre: "CoinDesk", url: "https://www.coindesk.com/arc/outboundfeeds/rss/", tema: "cripto", peso: 1 },
  { nombre: "The Defiant", url: "https://thedefiant.io/api/feed", tema: "cripto", peso: 1 },
  // Cultura y moda
  { nombre: "Highsnobiety", url: "https://www.highsnobiety.com/feed/", tema: "cultura", peso: 1 },
  { nombre: "Hypebeast", url: "https://hypebeast.com/feed", tema: "cultura", peso: 1 },
];

// Subreddits: experiencia de gente que lo usa de verdad. Se leen por RSS.
export const SUBREDDITS: Array<{ sub: string; tema: Tema }> = [
  { sub: "ClaudeAI", tema: "ia" },
  { sub: "LocalLLaMA", tema: "ia" },
  { sub: "webdev", tema: "dev" },
  { sub: "web_design", tema: "diseño" },
  { sub: "threejs", tema: "dev" },
  { sub: "graphic_design", tema: "diseño" },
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

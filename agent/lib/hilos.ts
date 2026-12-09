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

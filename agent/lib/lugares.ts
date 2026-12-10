// Dónde pasa cada noticia.
// Regla del diario: si la noticia pasa en un lugar físico, va ahí. Si es digital, va a la sede de
// la empresa, el estudio o la persona de la que se habla (Vercel → San Francisco, Mercado Libre →
// Buenos Aires). Las notas de la edición las ubica el editor; el radar (lo que entra de las fuentes
// sin pasar por el modelo) se ubica con este diccionario: primero lo que nombra el título, después
// la sede de la fuente.

export interface Lugar {
  ciudad: string;
  pais: string;
  lat: number;
  lon: number;
}

// Ciudades. La clave es como se escribe en castellano en el diario.
export const CIUDADES: Record<string, Lugar> = {
  "San Francisco": { ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42 },
  "Mountain View": { ciudad: "Mountain View", pais: "EE.UU.", lat: 37.39, lon: -122.08 },
  "Menlo Park": { ciudad: "Menlo Park", pais: "EE.UU.", lat: 37.45, lon: -122.18 },
  Cupertino: { ciudad: "Cupertino", pais: "EE.UU.", lat: 37.32, lon: -122.03 },
  "Santa Clara": { ciudad: "Santa Clara", pais: "EE.UU.", lat: 37.35, lon: -121.96 },
  "San José": { ciudad: "San José", pais: "EE.UU.", lat: 37.34, lon: -121.89 },
  "Palo Alto": { ciudad: "Palo Alto", pais: "EE.UU.", lat: 37.44, lon: -122.14 },
  "Los Ángeles": { ciudad: "Los Ángeles", pais: "EE.UU.", lat: 34.05, lon: -118.24 },
  Seattle: { ciudad: "Seattle", pais: "EE.UU.", lat: 47.61, lon: -122.33 },
  Redmond: { ciudad: "Redmond", pais: "EE.UU.", lat: 47.67, lon: -122.12 },
  Austin: { ciudad: "Austin", pais: "EE.UU.", lat: 30.27, lon: -97.74 },
  Chicago: { ciudad: "Chicago", pais: "EE.UU.", lat: 41.88, lon: -87.63 },
  "Nueva York": { ciudad: "Nueva York", pais: "EE.UU.", lat: 40.71, lon: -74.01 },
  Boston: { ciudad: "Boston", pais: "EE.UU.", lat: 42.36, lon: -71.06 },
  Washington: { ciudad: "Washington", pais: "EE.UU.", lat: 38.91, lon: -77.04 },
  Miami: { ciudad: "Miami", pais: "EE.UU.", lat: 25.76, lon: -80.19 },
  "Las Vegas": { ciudad: "Las Vegas", pais: "EE.UU.", lat: 36.17, lon: -115.14 },
  Toronto: { ciudad: "Toronto", pais: "Canadá", lat: 43.65, lon: -79.38 },
  Montreal: { ciudad: "Montreal", pais: "Canadá", lat: 45.5, lon: -73.57 },
  Vancouver: { ciudad: "Vancouver", pais: "Canadá", lat: 49.28, lon: -123.12 },
  "Ciudad de México": { ciudad: "Ciudad de México", pais: "México", lat: 19.43, lon: -99.13 },
  Bogotá: { ciudad: "Bogotá", pais: "Colombia", lat: 4.71, lon: -74.07 },
  Medellín: { ciudad: "Medellín", pais: "Colombia", lat: 6.24, lon: -75.58 },
  Lima: { ciudad: "Lima", pais: "Perú", lat: -12.05, lon: -77.04 },
  Santiago: { ciudad: "Santiago", pais: "Chile", lat: -33.45, lon: -70.67 },
  "São Paulo": { ciudad: "São Paulo", pais: "Brasil", lat: -23.55, lon: -46.63 },
  "Río de Janeiro": { ciudad: "Río de Janeiro", pais: "Brasil", lat: -22.91, lon: -43.17 },
  Montevideo: { ciudad: "Montevideo", pais: "Uruguay", lat: -34.9, lon: -56.16 },
  "Buenos Aires": { ciudad: "Buenos Aires", pais: "Argentina", lat: -34.6, lon: -58.38 },
  Córdoba: { ciudad: "Córdoba", pais: "Argentina", lat: -31.42, lon: -64.18 },
  Rosario: { ciudad: "Rosario", pais: "Argentina", lat: -32.95, lon: -60.65 },
  Londres: { ciudad: "Londres", pais: "Reino Unido", lat: 51.51, lon: -0.13 },
  Manchester: { ciudad: "Manchester", pais: "Reino Unido", lat: 53.48, lon: -2.24 },
  Dublín: { ciudad: "Dublín", pais: "Irlanda", lat: 53.35, lon: -6.26 },
  París: { ciudad: "París", pais: "Francia", lat: 48.86, lon: 2.35 },
  Ámsterdam: { ciudad: "Ámsterdam", pais: "Países Bajos", lat: 52.37, lon: 4.9 },
  Eindhoven: { ciudad: "Eindhoven", pais: "Países Bajos", lat: 51.44, lon: 5.47 },
  Bruselas: { ciudad: "Bruselas", pais: "Bélgica", lat: 50.85, lon: 4.35 },
  Berlín: { ciudad: "Berlín", pais: "Alemania", lat: 52.52, lon: 13.4 },
  Múnich: { ciudad: "Múnich", pais: "Alemania", lat: 48.14, lon: 11.58 },
  Hamburgo: { ciudad: "Hamburgo", pais: "Alemania", lat: 53.55, lon: 9.99 },
  Zúrich: { ciudad: "Zúrich", pais: "Suiza", lat: 47.37, lon: 8.54 },
  Basilea: { ciudad: "Basilea", pais: "Suiza", lat: 47.56, lon: 7.59 },
  Ginebra: { ciudad: "Ginebra", pais: "Suiza", lat: 46.2, lon: 6.14 },
  Milán: { ciudad: "Milán", pais: "Italia", lat: 45.46, lon: 9.19 },
  Venecia: { ciudad: "Venecia", pais: "Italia", lat: 45.44, lon: 12.32 },
  Roma: { ciudad: "Roma", pais: "Italia", lat: 41.9, lon: 12.5 },
  Madrid: { ciudad: "Madrid", pais: "España", lat: 40.42, lon: -3.7 },
  Barcelona: { ciudad: "Barcelona", pais: "España", lat: 41.39, lon: 2.17 },
  Valencia: { ciudad: "Valencia", pais: "España", lat: 39.47, lon: -0.38 },
  Lisboa: { ciudad: "Lisboa", pais: "Portugal", lat: 38.72, lon: -9.14 },
  Copenhague: { ciudad: "Copenhague", pais: "Dinamarca", lat: 55.68, lon: 12.57 },
  Estocolmo: { ciudad: "Estocolmo", pais: "Suecia", lat: 59.33, lon: 18.07 },
  Oslo: { ciudad: "Oslo", pais: "Noruega", lat: 59.91, lon: 10.75 },
  Helsinki: { ciudad: "Helsinki", pais: "Finlandia", lat: 60.17, lon: 24.94 },
  Viena: { ciudad: "Viena", pais: "Austria", lat: 48.21, lon: 16.37 },
  Praga: { ciudad: "Praga", pais: "Chequia", lat: 50.08, lon: 14.44 },
  Varsovia: { ciudad: "Varsovia", pais: "Polonia", lat: 52.23, lon: 21.01 },
  Kiev: { ciudad: "Kiev", pais: "Ucrania", lat: 50.45, lon: 30.52 },
  Estambul: { ciudad: "Estambul", pais: "Turquía", lat: 41.01, lon: 28.98 },
  "Tel Aviv": { ciudad: "Tel Aviv", pais: "Israel", lat: 32.09, lon: 34.78 },
  Dubái: { ciudad: "Dubái", pais: "Emiratos Árabes", lat: 25.2, lon: 55.27 },
  "Abu Dabi": { ciudad: "Abu Dabi", pais: "Emiratos Árabes", lat: 24.45, lon: 54.38 },
  Riad: { ciudad: "Riad", pais: "Arabia Saudita", lat: 24.71, lon: 46.68 },
  "El Cairo": { ciudad: "El Cairo", pais: "Egipto", lat: 30.04, lon: 31.24 },
  Lagos: { ciudad: "Lagos", pais: "Nigeria", lat: 6.52, lon: 3.38 },
  Nairobi: { ciudad: "Nairobi", pais: "Kenia", lat: -1.29, lon: 36.82 },
  Johannesburgo: { ciudad: "Johannesburgo", pais: "Sudáfrica", lat: -26.2, lon: 28.05 },
  "Ciudad del Cabo": { ciudad: "Ciudad del Cabo", pais: "Sudáfrica", lat: -33.92, lon: 18.42 },
  Bombay: { ciudad: "Bombay", pais: "India", lat: 19.08, lon: 72.88 },
  Bangalore: { ciudad: "Bangalore", pais: "India", lat: 12.97, lon: 77.59 },
  "Nueva Delhi": { ciudad: "Nueva Delhi", pais: "India", lat: 28.61, lon: 77.21 },
  Singapur: { ciudad: "Singapur", pais: "Singapur", lat: 1.35, lon: 103.82 },
  Yakarta: { ciudad: "Yakarta", pais: "Indonesia", lat: -6.21, lon: 106.85 },
  Bangkok: { ciudad: "Bangkok", pais: "Tailandia", lat: 13.76, lon: 100.5 },
  Manila: { ciudad: "Manila", pais: "Filipinas", lat: 14.6, lon: 120.98 },
  "Hong Kong": { ciudad: "Hong Kong", pais: "China", lat: 22.32, lon: 114.17 },
  Shenzhen: { ciudad: "Shenzhen", pais: "China", lat: 22.54, lon: 114.06 },
  Hangzhou: { ciudad: "Hangzhou", pais: "China", lat: 30.27, lon: 120.16 },
  Shanghái: { ciudad: "Shanghái", pais: "China", lat: 31.23, lon: 121.47 },
  Pekín: { ciudad: "Pekín", pais: "China", lat: 39.9, lon: 116.41 },
  Taipéi: { ciudad: "Taipéi", pais: "Taiwán", lat: 25.03, lon: 121.57 },
  Hsinchu: { ciudad: "Hsinchu", pais: "Taiwán", lat: 24.8, lon: 120.97 },
  Seúl: { ciudad: "Seúl", pais: "Corea del Sur", lat: 37.57, lon: 126.98 },
  Tokio: { ciudad: "Tokio", pais: "Japón", lat: 35.68, lon: 139.69 },
  Kioto: { ciudad: "Kioto", pais: "Japón", lat: 35.01, lon: 135.77 },
  Osaka: { ciudad: "Osaka", pais: "Japón", lat: 34.69, lon: 135.5 },
  Sídney: { ciudad: "Sídney", pais: "Australia", lat: -33.87, lon: 151.21 },
  Melbourne: { ciudad: "Melbourne", pais: "Australia", lat: -37.81, lon: 144.96 },
  Auckland: { ciudad: "Auckland", pais: "Nueva Zelanda", lat: -36.85, lon: 174.76 },
};

// Cómo aparecen las ciudades en títulos en inglés o en español.
const NOMBRES_CIUDAD: Record<string, string> = {
  Doha: "Doha", Qatar: "Doha", Catar: "Doha", Antwerp: "Antwerp", Amberes: "Antwerp",
  "Art Basel Miami": "Miami", "Miami Beach": "Miami", Dakar: "Dakar", Philadelphia: "Filadelfia", Filadelfia: "Filadelfia",
  "Kennedy Center": "Washington", "Lincoln Memorial": "Washington", "White House": "Washington", "Casa Blanca": "Washington",
  Yale: "New Haven", Arizona: "Phoenix", Phoenix: "Phoenix",
  "San Francisco": "San Francisco", "Bay Area": "San Francisco", "Silicon Valley": "Palo Alto",
  "Los Angeles": "Los Ángeles", "Los Ángeles": "Los Ángeles", Seattle: "Seattle", Austin: "Austin",
  Chicago: "Chicago", "New York": "Nueva York", "Nueva York": "Nueva York", NYC: "Nueva York", Brooklyn: "Nueva York",
  Boston: "Boston", "Las Vegas": "Las Vegas", Miami: "Miami", Toronto: "Toronto", Montreal: "Montreal",
  Vancouver: "Vancouver", "Mexico City": "Ciudad de México", "Ciudad de México": "Ciudad de México", CDMX: "Ciudad de México",
  Bogotá: "Bogotá", Bogota: "Bogotá", Medellín: "Medellín", Lima: "Lima", "São Paulo": "São Paulo", "Sao Paulo": "São Paulo",
  "Rio de Janeiro": "Río de Janeiro", "Río de Janeiro": "Río de Janeiro", Montevideo: "Montevideo",
  "Buenos Aires": "Buenos Aires", Rosario: "Rosario", London: "Londres", Londres: "Londres", Dublin: "Dublín",
  Paris: "París", París: "París", Amsterdam: "Ámsterdam", Ámsterdam: "Ámsterdam", Eindhoven: "Eindhoven",
  Brussels: "Bruselas", Berlin: "Berlín", Berlín: "Berlín", Munich: "Múnich", Hamburg: "Hamburgo", Zurich: "Zúrich",
  Zürich: "Zúrich", Basel: "Basilea", "Art Basel": "Basilea", Geneva: "Ginebra", Milan: "Milán", Milán: "Milán",
  Venice: "Venecia", Venecia: "Venecia", Rome: "Roma", Madrid: "Madrid", Barcelona: "Barcelona", Lisbon: "Lisboa",
  Lisboa: "Lisboa", Copenhagen: "Copenhague", Stockholm: "Estocolmo", Oslo: "Oslo", Helsinki: "Helsinki",
  Vienna: "Viena", Prague: "Praga", Warsaw: "Varsovia", Kyiv: "Kiev", Istanbul: "Estambul", "Tel Aviv": "Tel Aviv",
  Dubai: "Dubái", "Abu Dhabi": "Abu Dabi", Riyadh: "Riad", Cairo: "El Cairo", Lagos: "Lagos", Nairobi: "Nairobi",
  Johannesburg: "Johannesburgo", "Cape Town": "Ciudad del Cabo", Mumbai: "Bombay", Bangalore: "Bangalore",
  Bengaluru: "Bangalore", Delhi: "Nueva Delhi", Singapore: "Singapur", Jakarta: "Yakarta", Bangkok: "Bangkok",
  Manila: "Manila", "Hong Kong": "Hong Kong", Shenzhen: "Shenzhen", Hangzhou: "Hangzhou", Shanghai: "Shanghái",
  Beijing: "Pekín", Taipei: "Taipéi", Seoul: "Seúl", Tokyo: "Tokio", Tokio: "Tokio", Kyoto: "Kioto", Osaka: "Osaka",
  Sydney: "Sídney", Melbourne: "Melbourne", Auckland: "Auckland",
  // países: van a la capital o al centro más obvio para el tema
  Argentina: "Buenos Aires", Brazil: "São Paulo", Brasil: "São Paulo", Mexico: "Ciudad de México", México: "Ciudad de México",
  Chile: "Santiago", Colombia: "Bogotá", Peru: "Lima", Uruguay: "Montevideo", Japan: "Tokio", Japón: "Tokio",
  China: "Pekín", Chinese: "Pekín", Korea: "Seúl", Korean: "Seúl", India: "Nueva Delhi", Indian: "Nueva Delhi",
  Taiwan: "Taipéi", Germany: "Berlín", German: "Berlín", France: "París", French: "París", UK: "Londres",
  Britain: "Londres", British: "Londres", Italy: "Roma", Spain: "Madrid", Nigeria: "Lagos", Kenya: "Nairobi",
  Indonesia: "Yakarta", Australia: "Sídney", Canada: "Toronto", Ukraine: "Kiev", Israel: "Tel Aviv",
  Athens: "Atenas", Atenas: "Atenas", Bristol: "Bristol", Japanese: "Tokio", Mexican: "Ciudad de México",
  Brazilian: "São Paulo", Argentine: "Buenos Aires", Argentinian: "Buenos Aires", Italian: "Roma", Danish: "Copenhague",
  Swedish: "Estocolmo", Dutch: "Ámsterdam", Swiss: "Zúrich", Nigerian: "Lagos", Kenyan: "Nairobi", Colombian: "Bogotá",
  Chilean: "Santiago", Peruvian: "Lima", Greek: "Atenas", Turkish: "Estambul", Egyptian: "El Cairo", Taiwanese: "Taipéi",
  Greece: "Atenas", Turkey: "Estambul", Egypt: "El Cairo", Denmark: "Copenhague", Sweden: "Estocolmo", Norway: "Oslo",
  Netherlands: "Ámsterdam", Switzerland: "Zúrich", Portugal: "Lisboa", Poland: "Varsovia", Austria: "Viena",
  "European Union": "Bruselas", EU: "Bruselas", Europe: "Bruselas",
};

// Empresas, estudios e instituciones → su sede.
const SEDES: Record<string, string> = {
  ComfyUI: "San Francisco", "Comfy Agent": "San Francisco", Kodak: "Rochester", "New Museum": "Nueva York", GameStop: "Grapevine",
  Vercel: "San Francisco", "Next.js": "San Francisco", v0: "San Francisco", OpenAI: "San Francisco", ChatGPT: "San Francisco",
  Sora: "San Francisco", Codex: "San Francisco", Anthropic: "San Francisco", Claude: "San Francisco", Figma: "San Francisco",
  GitHub: "San Francisco", Stripe: "San Francisco", Airbnb: "San Francisco", Uber: "San Francisco", Discord: "San Francisco",
  Cloudflare: "San Francisco", Salesforce: "San Francisco", Slack: "San Francisco", Notion: "San Francisco",
  Webflow: "San Francisco", Framer: "Ámsterdam", Replit: "San Francisco", Anysphere: "San Francisco", Perplexity: "San Francisco", Midjourney: "San Francisco", "Hugging Face": "Nueva York", Pika: "Palo Alto", Luma: "Palo Alto", Higgsfield: "San Francisco",
  ElevenLabs: "Nueva York", Supabase: "Singapur", Netlify: "San Francisco", Shopify: "Toronto", Coinbase: "San Francisco",
  Google: "Mountain View", Gemini: "Mountain View", DeepMind: "Londres", YouTube: "San José", Android: "Mountain View",
  Apple: "Cupertino", iPhone: "Cupertino", Meta: "Menlo Park", Instagram: "Menlo Park", WhatsApp: "Menlo Park",
  Facebook: "Menlo Park", Nvidia: "Santa Clara", NVIDIA: "Santa Clara", Intel: "Santa Clara",
  AMD: "Santa Clara", Adobe: "San José", Photoshop: "San José", Microsoft: "Redmond", Copilot: "Redmond",
  Amazon: "Seattle", AWS: "Seattle", Tesla: "Austin", xAI: "Palo Alto", Grok: "Palo Alto", X: "San Francisco",
  Bluesky: "San Francisco", Netflix: "Los Ángeles", Disney: "Los Ángeles", Spotify: "Estocolmo",
  Klarna: "Estocolmo", Mojang: "Estocolmo", Minecraft: "Estocolmo", Mistral: "París", Ubisoft: "París", LVMH: "París",
  "Louis Vuitton": "París", Chanel: "París", Hermès: "París", Balenciaga: "París", Dior: "París", Gucci: "Milán",
  Prada: "Milán", Ferrari: "Milán", Nike: "Portland", "Air Jordan": "Portland", Adidas: "Múnich", adidas: "Múnich",
  "New Balance": "Boston", "Rick Owens": "París", Pokémon: "Tokio", "Rolls-Royce": "Londres", Banksy: "Bristol", SAP: "Berlín", Siemens: "Múnich",
  "Stability AI": "Londres", Revolut: "Londres", "Black Forest Labs": "Berlín",
  DeepL: "Berlín", Zalando: "Berlín", "Aleph Alpha": "Berlín", Ableton: "Berlín", Spline: "San Francisco",
  Blender: "Ámsterdam", Booking: "Ámsterdam", ASML: "Eindhoven", Philips: "Ámsterdam", Lovable: "Estocolmo",
  Samsung: "Seúl", Naver: "Seúl", Kakao: "Seúl", "Hyundai": "Seúl", Sony: "Tokio", Nintendo: "Kioto", Toyota: "Tokio",
  SoftBank: "Tokio", Uniqlo: "Tokio", TSMC: "Hsinchu", Foxconn: "Taipéi", DeepSeek: "Hangzhou", Alibaba: "Hangzhou",
  Qwen: "Hangzhou", Tencent: "Shenzhen", Huawei: "Shenzhen", BYD: "Shenzhen", DJI: "Shenzhen", ByteDance: "Pekín",
  TikTok: "Los Ángeles", Kling: "Pekín", Kuaishou: "Pekín", Xiaomi: "Pekín", Baidu: "Pekín", Moonshot: "Pekín",
  Kimi: "Pekín", Binance: "Dubái",
  "Mercado Libre": "Buenos Aires", MercadoLibre: "Buenos Aires", "Mercado Pago": "Buenos Aires", Globant: "Buenos Aires",
  Ualá: "Buenos Aires", Despegar: "Buenos Aires", Rappi: "Bogotá", Nubank: "São Paulo", iFood: "São Paulo",
  Kavak: "Ciudad de México", Paisanos: "Buenos Aires", "basement.studio": "Buenos Aires", Flipkart: "Bangalore", Infosys: "Bangalore", Reliance: "Bombay", "Rest of World": "Nueva York", MoMA: "Nueva York", Guggenheim: "Nueva York", "The Met": "Nueva York", Tate: "Londres",
  "Serpentine": "Londres", "V&A": "Londres", "Design Museum": "Londres", Louvre: "París", "Centre Pompidou": "París",
  Pompidou: "París", Biennale: "Venecia", "Salone del Mobile": "Milán", "Milan Design Week": "Milán", Documenta: "Kassel",
  "Ars Electronica": "Linz", "Sónar": "Barcelona", "Art Basel Miami": "Miami", "Miami Art Week": "Miami",
  Canva: "Sídney", Cohere: "Toronto", Ideogram: "Toronto", "Product Hunt": "San Francisco", Artsy: "Nueva York",
  "D&AD": "Londres", "Design Bridge": "Londres", Okta: "San Francisco", "Ryo Lu": "San Francisco",
  "Federal Reserve": "Washington", "U.S. CPI": "Washington", "U.S. Senate": "Washington", "U.S. Congress": "Washington",
  Lummis: "Washington", Shadertoy: "San Francisco", "Krea AI": "San Francisco",
  "Frieze": "Londres", Awwwards: "Barcelona", "Pentagram": "Londres", "Wolff Olins": "Londres", "Wieden+Kennedy": "Portland", "Smithsonian": "Washington", NASA: "Washington", SpaceX: "Los Ángeles",
};

const EXTRA: Record<string, Lugar> = {
  Portland: { ciudad: "Portland", pais: "EE.UU.", lat: 45.52, lon: -122.68 },
  Kassel: { ciudad: "Kassel", pais: "Alemania", lat: 51.31, lon: 9.48 },
  Linz: { ciudad: "Linz", pais: "Austria", lat: 48.31, lon: 14.29 },
  Atenas: { ciudad: "Atenas", pais: "Grecia", lat: 37.98, lon: 23.73 },
  Bristol: { ciudad: "Bristol", pais: "Reino Unido", lat: 51.45, lon: -2.59 },
  Doha: { ciudad: "Doha", pais: "Catar", lat: 25.29, lon: 51.53 },
  "São Paulo": { ciudad: "São Paulo", pais: "Brasil", lat: -23.55, lon: -46.63 },
  Antwerp: { ciudad: "Amberes", pais: "Bélgica", lat: 51.22, lon: 4.4 },
  Dakar: { ciudad: "Dakar", pais: "Senegal", lat: 14.72, lon: -17.47 },
  Filadelfia: { ciudad: "Filadelfia", pais: "EE.UU.", lat: 39.95, lon: -75.17 },
  "New Haven": { ciudad: "New Haven", pais: "EE.UU.", lat: 41.31, lon: -72.92 },
  Rochester: { ciudad: "Rochester", pais: "EE.UU.", lat: 43.16, lon: -77.61 },
  Phoenix: { ciudad: "Phoenix", pais: "EE.UU.", lat: 33.45, lon: -112.07 },
  Grapevine: { ciudad: "Grapevine", pais: "EE.UU.", lat: 32.93, lon: -97.08 },
};
Object.assign(CIUDADES, EXTRA);

export function ciudad(nombre: string): Lugar {
  const l = CIUDADES[nombre];
  if (!l) throw new Error(`Ciudad sin coordenadas: ${nombre}`);
  return l;
}

// Organizaciones de GitHub → sede, para los releases.
export const ORGS_GITHUB: Record<string, string> = {
  anthropics: "San Francisco", vercel: "San Francisco", "vercel-labs": "San Francisco", "shadcn-ui": "San Francisco",
  mrdoob: "San Francisco", pmndrs: "Berlín", supabase: "Singapur", comfyanonymous: "San Francisco", openai: "San Francisco",
};

function escRe(s: string) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Diccionario único, de la clave más larga a la más corta, para que "Mercado Libre" gane sobre "Libre".
const CLAVES: Array<{ re: RegExp; ciudad: string; tipo: "lugar" | "sede"; nombre: string }> = [
  ...Object.entries(NOMBRES_CIUDAD).map(([k, v]) => ({ k, v, tipo: "lugar" as const })),
  ...Object.entries(SEDES).map(([k, v]) => ({ k, v, tipo: "sede" as const })),
]
  .filter(({ k }) => k.length > 1)
  .sort((a, b) => b.k.length - a.k.length)
  .map(({ k, v, tipo }) => ({
    // Distingue mayúsculas: "Meta" la empresa, no "meta" la palabra.
    re: new RegExp(`(^|[^\\p{L}\\p{N}])${escRe(k)}(?=$|[^\\p{L}\\p{N}])`, "u"),
    ciudad: v,
    tipo,
    nombre: k,
  }));

export interface Ubicacion {
  lugar: Lugar;
  motivo: string; // "menciona Vercel", "pasa en Milán", "sede de Dezeen"
}

// Busca en el texto dónde pasa: primero un lugar nombrado ("in Brazil", "Milan Design Week"),
// y si no hay, la primera empresa o institución conocida, que va a su sede.
export function ubicarTexto(texto: string): Ubicacion | null {
  return buscar(texto, "lugar") ?? buscar(texto, "sede");
}

function buscar(texto: string, tipo: "lugar" | "sede"): Ubicacion | null {
  let mejor: { pos: number; largo: number; c: (typeof CLAVES)[number] } | null = null;
  for (const c of CLAVES) {
    if (c.tipo !== tipo) continue;
    const m = c.re.exec(texto);
    if (!m) continue;
    const pos = m.index + m[1].length;
    if (!mejor || pos < mejor.pos || (pos === mejor.pos && c.nombre.length > mejor.largo)) {
      mejor = { pos, largo: c.nombre.length, c };
    }
  }
  if (!mejor) return null;
  const lugar = CIUDADES[mejor.c.ciudad];
  if (!lugar) return null;
  return {
    lugar,
    motivo: mejor.c.tipo === "lugar" ? `pasa en ${lugar.ciudad}` : `${mejor.c.nombre} tiene sede en ${lugar.ciudad}`,
  };
}

export const SEDES_CLAVES = Object.keys(SEDES);

// Un post de X: la sede de quien lo publica (por su nombre o su cuenta: @midjourney → Midjourney) o el
// lugar que dice su perfil ("Buenos Aires", "London"). En la bio solo vale un lugar: las herramientas
// que nombra (Blender, Figma) no dicen dónde está.
const SEDE_MINUS = new Map(Object.entries(SEDES).map(([k, v]) => [k.toLowerCase().replace(/[^a-z0-9]/g, ""), { k, v }]));
export function ubicarCuenta(handle: string, nombre: string, donde: string, bio: string): Ubicacion | null {
  const porNombre = SEDE_MINUS.get(nombre.toLowerCase().replace(/[^a-z0-9]/g, "")) ?? SEDE_MINUS.get(handle.toLowerCase().replace(/[^a-z0-9]/g, ""));
  if (porNombre && CIUDADES[porNombre.v]) return { lugar: CIUDADES[porNombre.v], motivo: `${porNombre.k} tiene sede en ${CIUDADES[porNombre.v].ciudad}` };
  const l = buscar(donde, "lugar") ?? buscar(bio, "lugar");
  return l ? { lugar: l.lugar, motivo: `quien lo publica está en ${l.lugar.ciudad}` } : null;
}

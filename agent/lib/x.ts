// X (Twitter). Tres caminos (el 0 es el de todos los días y es gratis):
//
//   0. La red del estudio (RED_X), leída por FxTwitter de madrugada: ver agent/lib/redx.ts.
//
//   1. La toma del día (TOMA_X): posts leídos a mano desde un navegador con sesión, con las mismas
//      búsquedas que usa el lector automático. Se guardan acá con su link, su fecha y sus me gusta, y
//      el radar los cura con las mismas reglas que al resto. Vencen solos: el radar no mira más
//      atrás que su ventana.
//   2. La API (leerX): si existe X_BEARER_TOKEN, busca lo reciente con esas mismas búsquedas. Es paga;
//      sin la clave no se llama y no pasa nada.
//
// Cada post entra con un título que dice el hecho (no el texto del post) y una bajada que lo resume.

import type { Tema } from "./fuentes";
import type { Item } from "./lectores";

export interface PostX {
  url: string;
  autor: string; // nombre visible
  titulo: string;
  resumen: string;
  fecha: string; // ISO
  me_gusta: number;
  imagen?: string;
  tema: Tema;
  oficial?: boolean; // la cuenta es de quien hace el anuncio
  under?: boolean; // alguien chico o independiente
  quien?: string; // quién es el que lo publica: de dónde sale la noticia
  ecos?: string[]; // cuentas de la red del estudio que lo levantaron
}

// La red del estudio: a quién siguen @s4nt1_405, @cifu_405 y @mthd_405, filtrado a diseño,
// desarrollo, arte y cultura (sin trading ni cuentas personales). Es la mejor señal del under:
// cuando varias de estas cuentas levantan lo mismo, pasó algo.
export const RED_X = (
  "LuceroIsTaken opencode WebGPU matiNotFound notpasiamor eve javpixel_art joyboyisfunny alevizio YevhenNL callmejohnnie " +
  "sethihq DannPetty goncy KoiGeorgi threejs mrdoob oliverhamrin JCKHLRY benjitaylor ryolu_ emilkowalski shadcn mechibaz " +
  "matiasperz_ uisdk ayushsoni_io helloHEX justkahdri Leo4Suarez LosCirculos nays1_ paisanos_io gonzamartinese ambriganti " +
  "elyxdesign emalorenzo basementstudio raunofreiberg ComfyUI ElevenCreative sumelabs Varcyyyy hotelroomhell narelen_ " +
  "svfonx martinrss3 paiput_ AndreusCafe madetoscroll joacodealava premiostech_la heyrabbitapp fx_hash_ objktcom ClownVamp " +
  "burkabayramart Ferdoropeza LeoTorcello TIITAAAAN 5tr4n0 sutu_eats_flies WideawakeBeets floramarquezz tornado_ilus " +
  "mentalnoise_e 0x3y3 Xer0x_XYZ puromay gendem4 craftian_keskin realjuanruocco oconalf slatv_ enigmacuration notsashapak " +
  "SAIA_AR facundozurdo EDGLRD sharjeeldotmp4 joyco_studio bsblcorp s4nt1_405 cifu_405 mthd_405"
).split(" ");

// Búsquedas de X. Las mismas para la toma a mano y para la API.
export const BUSQUEDAS_X: Array<{ q: string; tema: Tema; min: number }> = [
  // La red del estudio, de a 16 cuentas por búsqueda (el límite de largo de la consulta).
  ...Array.from({ length: Math.ceil(RED_X.length / 16) }, (_, i) => ({
    q: `(${RED_X.slice(i * 16, i * 16 + 16).map((h) => `from:${h}`).join(" OR ")}) -is:reply`,
    tema: "diseño" as Tema,
    min: 20,
  })),
  { q: '(typeface OR typography OR "type foundry" OR rebrand OR "brand identity" OR "visual identity" OR "design system" OR logo) -is:reply', tema: "diseño", min: 150 },
  { q: '("I built" OR "we built" OR "just shipped" OR "just launched" OR introducing OR "open source") (design OR designers OR figma OR framer OR font OR 3D OR creative) -is:reply', tema: "diseño", min: 300 },
  { q: "(exhibition OR biennale OR museum OR \"art basel\" OR gallery OR architecture OR pavilion OR artist) -is:reply lang:en", tema: "arte", min: 800 },
  { q: "(diseño OR tipografía OR museo OR muestra OR estudio OR lanzamos OR bienal) -is:reply lang:es", tema: "diseño", min: 200 },
  { q: '(launching OR introducing OR "now available" OR "open source" OR released) -is:reply lang:en', tema: "tech", min: 3000 },
];

const img = (p: string) => `https://pbs.twimg.com/${p}${/^(media|card_img)\//.test(p) ? "?format=jpg&name=medium" : ".jpg"}`;

// Toma del 8 de diciembre de 2026: búsquedas por tema (16:50 UTC) y la red del estudio (17:10 UTC).
export const TOMA_X: PostX[] = [
  // ---- la red del estudio ----
  {
    url: "https://x.com/joyco_studio/status/2129983026688143486",
    autor: "JOYCO",
    titulo: "JOYCO, a Buenos Aires studio, launches PortalGL, an open-source library that puts Three.js scenes inside the HTML layout",
    resumen: "El estudio JOYCO lanzó PortalGL (portalgl.com), una biblioteca abierta que mantiene las escenas de Three.js alineadas con el HTML cuando la página se scrollea, con un film de lanzamiento. Su equipo de 3D mostró el detrás de escena, hecho en Blender con luces volumétricas; la música y el diseño sonoro son de Dorian Dray. Hoy publicaron los cuadros fijos del trailer.",
    fecha: "2026-12-07T18:10:00Z",
    me_gusta: 300,
    imagen: img("media/HZCE5tmbQAA78T2"),
    tema: "diseño",
    oficial: true,
    under: true,
    quien: "JOYCO es un estudio creativo argentino de 12 personas (marcas, productos digitales, web y 3D). Lo levantaron su propio equipo (Lucero, dirección de arte; Matías Pérez; Joaco Kahdri; joyboy) y gente de afuera: mrdoob, el creador de Three.js, y Matías de Vercel.",
    ecos: ["joyboyisfunny", "LuceroIsTaken", "justkahdri", "matiasperz_", "mrdoob", "matiNotFound", "DorianDray_"],
  },
  {
    url: "https://x.com/maxifirtman/status/2129960104778727561",
    autor: "Maximiliano Firtman",
    titulo: "Meta officially lets third-party AI agents connect to WhatsApp",
    resumen: "Por primera vez, agentes de IA que no son de Meta pueden conectarse de forma oficial a WhatsApp. Por ahora está en algunos países y para algunos usuarios. Goncy, de Vercel, lo leyó como un paso enorme para los agentes personales, aunque tarde.",
    fecha: "2026-12-07T15:00:00Z",
    me_gusta: 185,
    imagen: img("media/HY8iacwXQAA9Ohy"),
    tema: "tech",
    quien: "Maximiliano Firtman es desarrollador y docente argentino, especialista en web y mobile. No es una fuente oficial de Meta: falta el anuncio de la empresa.",
    ecos: ["goncy"],
  },
  {
    url: "https://x.com/v0/status/2130276389123428529",
    autor: "v0",
    titulo: "v0 launches a CMS in beta that edits site content next to the preview and saves it as Markdown in the repo",
    resumen: "v0 CMS está en beta: los posts, productos y artículos de un sitio se editan en una pestaña al lado de la vista previa, sin código. El contenido se guarda como Markdown en el repositorio y se commitea en cada guardado.",
    fecha: "2026-12-08T13:10:00Z",
    me_gusta: 0,
    imagen: img("amplify_video_thumb/2130276371503120384/img/0XOBoYpI87NpP8Hk"),
    tema: "tech",
    oficial: true,
    quien: "v0 es la herramienta de Vercel para armar sitios y apps con IA. San Francisco.",
    ecos: ["goncy"],
  },
  {
    url: "https://x.com/benjitaylor/status/2130307329820397650",
    autor: "Benji Taylor",
    titulo: "X redesigns how articles appear on the timeline, with a gradient from the cover's dominant colour",
    resumen: "X les dio más lugar a los artículos: en el timeline aparecen con un degradé hecho con el color dominante de la imagen de portada detrás del título.",
    fecha: "2026-12-08T15:10:00Z",
    me_gusta: 605,
    imagen: img("media/HYuZBn4XkAAOZKM"),
    tema: "diseño",
    oficial: true,
    quien: "Benji Taylor es el jefe de diseño de X y de SpaceX SI; antes hizo Agentation, una herramienta para darles indicaciones visuales a los agentes.",
  },
  {
    url: "https://x.com/ryolu_/status/2129983077518922230",
    autor: "Ryo Lu",
    titulo: "Ryo Lu releases ryOS, a high-density interface, on the App Store",
    resumen: "ryOS, el proyecto personal de Ryo Lu que lleva una interfaz de alta densidad al teléfono, ya está en la App Store.",
    fecha: "2026-12-07T17:00:00Z",
    me_gusta: 335,
    imagen: img("amplify_video_thumb/2129983000322748416/img/4DznPxoRHCSgF2It"),
    tema: "diseño",
    oficial: true,
    under: true,
    quien: "Ryo Lu diseñó Cursor; antes trabajó en Notion y Stripe.",
  },
  {
    url: "https://x.com/ComfyUI/status/2130108060194808021",
    autor: "ComfyUI",
    titulo: "ComfyUI launches Comfy Agent, running locally in ComfyUI Desktop",
    resumen: "Comfy Agent escribe nodos, los instala y los conecta al grafo; lee la GPU, la memoria y los modelos instalados para que el flujo entre en la máquina, y avisa qué modelo falta.",
    fecha: "2026-12-08T01:10:00Z",
    me_gusta: 629,
    imagen: img("amplify_video_thumb/2130108040565420032/img/-aqU8sTF8914CHsH"),
    tema: "tech",
    oficial: true,
    quien: "ComfyUI es el motor open source de flujos para generar imagen y video con IA más usado por estudios y artistas.",
  },
  {
    url: "https://x.com/opencode/status/2130348583807594983",
    autor: "OpenCode",
    titulo: "OpenCode adds Meta's Muse Ember 1.1, a lightweight model for agentic coding",
    resumen: "Muse Ember 1.1, el modelo liviano de Meta para tareas de programación con agentes, ya se puede usar en OpenCode. El mismo día llegó gratis al AI Gateway de Vercel.",
    fecha: "2026-12-08T17:00:00Z",
    me_gusta: 205,
    tema: "tech",
    oficial: true,
    quien: "OpenCode es un agente de programación open source.",
  },
  {
    url: "https://x.com/objktcom/status/2130346967679258798",
    autor: "objkt",
    titulo: "objkt opens Digital Reliquaries, an online show with Kenny Schachter and Manta Timing curated by Hegel",
    resumen: "La primera entrega de la muestra en línea pregunta qué guarda como sagrado la cultura de internet; reúne obras de Kenny Schachter y Manta Timing.",
    fecha: "2026-12-08T16:55:00Z",
    me_gusta: 5,
    imagen: img("media/HZCDRWzakAAQL9t"),
    tema: "arte",
    oficial: true,
    under: true,
    quien: "objkt es el mayor mercado de arte digital sobre Tezos.",
  },
  {
    url: "https://x.com/Ovrnundr/status/2129961391167803438",
    autor: "Ovrnundr",
    titulo: "First images of a Louis Vuitton collaboration with the Keith Haring estate leak",
    resumen: "Primeras imágenes de la colaboración de Louis Vuitton con el legado de Keith Haring.",
    fecha: "2026-12-07T15:00:00Z",
    me_gusta: 0,
    imagen: img("media/HY8klbTW8AE4kV4"),
    tema: "cultura",
    quien: "Ovrnundr sigue lanzamientos de moda y zapatillas. Es una filtración: Louis Vuitton todavía no lo anunció.",
    ecos: ["enigmacuration"],
  },
  {
    url: "https://x.com/JuanCereigido/status/2130088395691192459",
    autor: "Juan Cereigido",
    titulo: "Ato, an Argentine device startup for older adults, ships thousands of units from f.inc's space in San Francisco",
    resumen: "Hace poco más de un año f.inc invirtió en Ato y le dio lugar en su garage de San Francisco; desde ahí ya despacharon miles de dispositivos.",
    fecha: "2026-12-08T00:10:00Z",
    me_gusta: 0,
    imagen: img("media/HY-UwIpbMAEN67U"),
    tema: "tech",
    oficial: true,
    under: true,
    quien: "Juan Cereigido es de Ato. Nahue Alberti, CTIO de Paisanos, lo destacó.",
    ecos: ["nays1_"],
  },
  // ---- búsquedas por tema ----
  {
    url: "https://x.com/bosuntijani/status/2130003742132994431",
    autor: "Bosun Tijani",
    titulo: "Nigeria launches a national design system for government websites",
    resumen: "Bosun Tijani anunció que el Nigerian Design System ya está en línea: un sistema común de componentes y reglas para que los sitios del gobierno de Nigeria sean más simples de usar. La documentación es pública en design.gov.ng.",
    fecha: "2026-12-07T18:50:00Z",
    me_gusta: 1000,
    imagen: img("amplify_video_thumb/2130003525195239425/img/5leLmJNiy7WI6UqE"),
    tema: "diseño",
    oficial: true,
  },
  {
    url: "https://x.com/Alberto_Gayo/status/2130194880563716117",
    autor: "Alberto Gayo",
    titulo: "RMIT, TBWA and the Australian Writers' Guild release Sans AI, a typeface people can read but AI scrapers can't",
    resumen: "El gremio de escritores de Australia presentó una tipografía legible para las personas y no para los rastreadores de IA. Dicen que el objetivo es proteger la creatividad humana y la soberanía cultural. Lo levantó Reason Why.",
    fecha: "2026-12-02T09:21:00Z", // la nota de Reason Why es del 2 de diciembre; el post de X la levantó el 8
    me_gusta: 2000,
    imagen: img("card_img/2128058318547505152/mjC9VAt2"),
    tema: "diseño",
  },
  {
    url: "https://x.com/motionimo/status/2129830439753744623",
    autor: "Motionimo",
    titulo: "Renault unveils a new logo designed by Landor",
    resumen: "Renault presentó un logotipo nuevo hecho por Landor; Motionimo publicó la animación de la marca. París.",
    fecha: "2026-12-07T15:00:00Z",
    me_gusta: 155,
    imagen: img("ext_tw_video_thumb/2129827492512837632/pu/img/iXBYaw8XHLNqfVim"),
    tema: "diseño",
  },
  {
    url: "https://x.com/n___vc/status/2129943822071111845",
    autor: "nick",
    titulo: "systomic launches a lint plugin that turns a design system into enforceable rules",
    resumen: "systomic es un plugin para oxlint y stylelint que convierte un sistema de diseño en reglas fijas: cómo se usa cada componente, los límites de las animaciones y más. Se prueba en systomic.dev.",
    fecha: "2026-12-07T15:00:00Z",
    me_gusta: 844,
    imagen: img("amplify_video_thumb/2129942489020985344/img/MB2N89FRAzYoQL5t"),
    tema: "diseño",
    under: true,
  },
  {
    url: "https://x.com/HelloPixelframe/status/2130048631688331413",
    autor: "pixelframe",
    titulo: "Pixelframe launches a Space Jam font and logo generator",
    resumen: "Pixelframe publicó un generador de tipografía y logos con el estilo de Space Jam, gratis en pixelframe.design.",
    fecha: "2026-12-07T21:50:00Z",
    me_gusta: 318,
    imagen: img("media/HY9z4_pWIAAJyZ5"),
    tema: "diseño",
    under: true,
  },
  {
    url: "https://x.com/vanschneider/status/2130046278575002025",
    autor: "Tobias van Schneider",
    titulo: "Tobias van Schneider releases a logo and symbol tool inside Atelier",
    resumen: "Van Schneider sumó a Atelier una herramienta simple para desarrollar logos y símbolos.",
    fecha: "2026-12-07T21:50:00Z",
    me_gusta: 162,
    imagen: img("amplify_video_thumb/2130045685588254720/img/cndbAOkk-Y7teNYX"),
    tema: "diseño",
    under: true,
  },
  {
    url: "https://x.com/skirano/status/2129992711864205472",
    autor: "Pietro Schirano",
    titulo: "Juice-1, a model trained on design taste, scales its API after launch demand",
    resumen: "Pietro Schirano dice que la demanda de Juice-1, el modelo de \"gusto de diseño\" que lanzaron el 4 de diciembre, los obligó a trabajar el fin de semana para sostener las GPU; hoy están en 99% de disponibilidad.",
    fecha: "2026-12-07T17:50:00Z",
    me_gusta: 308,
    imagen: img("amplify_video_thumb/2128883403374141440/img/yn4YFYtL8ts9dJQI"),
    tema: "diseño",
    under: true,
  },
  {
    url: "https://x.com/spectralwiz/status/2130110988250919295",
    autor: "spectralwiz",
    titulo: "Prisma, a 3D particle library for Roblox, is now open source",
    resumen: "Miles de partículas a 60 cuadros por segundo, con colisiones, fuerzas y consultas espaciales. La publicó su autor, un desarrollador independiente de Roblox.",
    fecha: "2026-12-08T01:50:00Z",
    me_gusta: 1000,
    imagen: img("amplify_video_thumb/2130110814531072000/img/9IlbR_UH6WC0lHK4"),
    tema: "tech",
    under: true,
  },
  {
    url: "https://x.com/scottstts/status/2130085353239261390",
    autor: "Scott",
    titulo: "NeDO Web Sim launches: neural 3D deformation for three.js and WebGPU",
    resumen: "Una biblioteca de simulación de deformaciones 3D, basada en NeDO, que se suma a cualquier proyecto de three.js, WebGL o WebGPU con npm install nedo-web-sim.",
    fecha: "2026-12-07T23:50:00Z",
    me_gusta: 427,
    imagen: img("amplify_video_thumb/2130084308819816448/img/Msn6QmLwsZ3K3sSv"),
    tema: "tech",
    under: true,
  },
  {
    url: "https://x.com/cohere/status/2129946885452615697",
    autor: "Cohere",
    titulo: "Cohere releases Transcribe 2.0, an open speech recognition model",
    resumen: "Cohere publicó Transcribe 2.0, un modelo abierto de reconocimiento de voz, también en tamaño Nano, bajo licencia Apache.",
    fecha: "2026-12-07T15:00:00Z",
    me_gusta: 7000,
    imagen: img("media/HY882OBbkAAse-V"),
    tema: "tech",
    oficial: true,
  },
  {
    url: "https://x.com/OBSProject/status/2130107815687565812",
    autor: "OBS",
    titulo: "OBS releases a 33.1 beta with VST3 filters and ASIO devices",
    resumen: "La beta de OBS 33.1 suma filtros VST3 y, en Windows, dispositivos ASIO. Se activa desde la configuración o se baja de GitHub.",
    fecha: "2026-12-08T01:50:00Z",
    me_gusta: 0,
    tema: "tech",
    oficial: true,
  },
  {
    url: "https://x.com/WumpusCentral/status/2130116377994485952",
    autor: "Wumpus Central",
    titulo: "Discord rolls out Phoenix, a Rust rewrite of its app, to 1% of users",
    resumen: "Discord Phoenix, la app reescrita en Rust, llegó al 1% de los usuarios de Android e iOS, según la cuenta que sigue los cambios de Discord.",
    fecha: "2026-12-08T01:50:00Z",
    me_gusta: 4000,
    imagen: img("media/HY-wSjXWwAA7rVe"),
    tema: "tech",
  },
  {
    url: "https://x.com/itineratur/status/2130005069063946448",
    autor: "Itineratur",
    titulo: "Notre-Dame's new contemporary stained-glass windows are installed",
    resumen: "Ya están colocadas las vidrieras contemporáneas de las capillas de Notre Dame de París, en lugar de la decoración neogótica que Viollet-le-Duc diseñó en el siglo XIX. Más de 340.000 personas habían firmado en contra.",
    fecha: "2026-12-07T18:50:00Z",
    me_gusta: 200,
    imagen: img("media/HY9MTqOXwAAUgfs"),
    tema: "arte",
  },
  {
    url: "https://x.com/washingtonpost/status/2129988085442064753",
    autor: "The Washington Post",
    titulo: "Banksy unveils a new work in central London honoring Michael Caine",
    resumen: "La obra usa dos cámaras de vigilancia para evocar la cara del actor, que murió este año. Londres.",
    fecha: "2026-12-07T17:50:00Z",
    me_gusta: 1000,
    imagen: img("media/HY884BtWUAACWwC"),
    tema: "arte",
  },
  {
    url: "https://x.com/DiscussingFilm/status/2129984472137556181",
    autor: "DiscussingFilm",
    titulo: "First teaser for 'The Simpsons Movie 2' released",
    resumen: "Disney publicó el primer avance. La película se estrena en cines el 3 de septiembre de 2027.",
    fecha: "2026-12-07T17:50:00Z",
    me_gusta: 139000,
    imagen: img("media/HY8wrtkbMAAJZTQ"),
    tema: "cultura",
  },
];

const aItem = (p: PostX): Item => ({
  fuente: `X @${p.url.split("/")[3]}`,
  tema: p.tema,
  titulo: p.titulo,
  url: p.url,
  fecha: p.fecha,
  resumen: p.resumen,
  puntaje: p.me_gusta || undefined,
  primaria: p.oficial,
  imagen: p.imagen,
  under: p.under ?? false,
  quien: p.quien,
  ecos: p.ecos,
});

// Lo de X que entra al radar: la toma del día y, si hay clave, la API.
export async function leerX(desde: Date): Promise<Item[]> {
  const tomaManual = TOMA_X.filter((p) => Date.parse(p.fecha) >= desde.getTime()).map(aItem);
  // La red leída gratis por FxTwitter en las tareas de la madrugada. La toma a mano gana si repiten.
  const { itemsDeRed } = await import("./redx");
  const yaEstan = new Set(tomaManual.map((t) => t.url));
  const red = await itemsDeRed(desde).catch(() => []);
  const toma = [...tomaManual, ...red.filter((t) => !yaEstan.has(t.url))];
  const token = process.env.X_BEARER_TOKEN;
  if (!token) return toma;
  const deApi = (await Promise.allSettled(BUSQUEDAS_X.map((b) => buscar(b, desde, token)))).flatMap((r) =>
    r.status === "fulfilled" ? r.value : [],
  );
  const vistos = new Set(toma.map((t) => t.url));
  return [...toma, ...deApi.filter((t) => !vistos.has(t.url))];
}

// API v2, búsqueda reciente. Sin título editado: el título es la primera oración del post.
async function buscar(b: (typeof BUSQUEDAS_X)[number], desde: Date, token: string): Promise<Item[]> {
  const u = new URL("https://api.x.com/2/tweets/search/recent");
  u.searchParams.set("query", b.q);
  u.searchParams.set("max_results", "50");
  u.searchParams.set("sort_order", "relevancy");
  u.searchParams.set("start_time", desde.toISOString());
  u.searchParams.set("tweet.fields", "created_at,public_metrics,author_id,attachments");
  u.searchParams.set("expansions", "author_id,attachments.media_keys");
  u.searchParams.set("user.fields", "username,name");
  u.searchParams.set("media.fields", "url,preview_image_url");
  const res = await fetch(u, { headers: { authorization: `Bearer ${token}` }, signal: AbortSignal.timeout(12000) });
  if (!res.ok) throw new Error(`X API ${res.status}`);
  const j = (await res.json()) as {
    data?: Array<{ id: string; text: string; created_at: string; author_id: string; public_metrics?: { like_count: number }; attachments?: { media_keys?: string[] } }>;
    includes?: { users?: Array<{ id: string; username: string; name: string }>; media?: Array<{ media_key: string; url?: string; preview_image_url?: string }> };
  };
  const usuarios = new Map((j.includes?.users ?? []).map((x) => [x.id, x]));
  const medios = new Map((j.includes?.media ?? []).map((m) => [m.media_key, m.url ?? m.preview_image_url]));
  return (j.data ?? [])
    .filter((t) => (t.public_metrics?.like_count ?? 0) >= b.min)
    .map((t) => {
      const autor = usuarios.get(t.author_id);
      const limpio = t.text.replace(/https?:\/\/\S+/g, "").replace(/\s+/g, " ").trim();
      const titulo = (limpio.match(/^.{20,140}?[.!](\s|$)/)?.[0] ?? limpio.slice(0, 120)).trim();
      return {
        fuente: `X @${autor?.username ?? "?"}`,
        tema: b.tema,
        titulo,
        url: `https://x.com/${autor?.username ?? "i"}/status/${t.id}`,
        fecha: t.created_at,
        resumen: limpio.slice(0, 400),
        puntaje: t.public_metrics?.like_count,
        imagen: medios.get(t.attachments?.media_keys?.[0] ?? ""),
        under: true,
      };
    });
}

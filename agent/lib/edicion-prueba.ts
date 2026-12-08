// Edición de prueba, armada a mano para probar el diseño de la portada. No la aprobó el equipo:
// se muestra solo con ?prueba=1 y con un aviso. Datos verificados el 8 de diciembre de 2026.
import type { Edicion } from "./schema";

const NUEVA_YORK = { ciudad: "Nueva York", pais: "EE.UU.", lat: 40.71, lon: -74.01 };
const LONDRES = { ciudad: "Londres", pais: "Reino Unido", lat: 51.51, lon: -0.13 };

export const EDICION_PRUEBA: Edicion = {
  numero: 5,
  fecha: "2026-12-08",
  principal: [
    // a) Canva lanza Cora
    {
      id: "canva-cora",
      kicker: "canva · cora · ia",
      titulo: {
        es: "Canva lanzó Cora, un agente de IA que diseña en toda la plataforma, después de despedir al 22% de su personal",
        en: "Canva launched Cora, an AI agent that designs across its whole platform, after laying off 22% of its staff",
      },
      resumen: {
        es: "Canva presentó el 8 de diciembre Cora, un agente que arma presentaciones, documentos, planillas, sitios, posteos y videos dentro de Canva, y deja todo editable. Reemplaza al asistente que lanzó en abril y tuvo que frenar por costos. Llega después de que la empresa despidiera al 22% de su personal y bajara su proyección de crecimiento.",
        en: "On December 8 Canva introduced Cora, an agent that builds presentations, docs, sheets, websites, social posts and videos inside Canva and leaves everything editable. It replaces the assistant launched in April, which Canva had to pause over costs. It comes after the company laid off 22% of its staff and lowered its growth projection.",
      },
      hechos: [
        {
          es: "Cora genera presentaciones, documentos, planillas, sitios, posteos y videos con las herramientas de Canva, y el resultado se ajusta con un pedido o a mano en el editor.",
          en: "Cora generates presentations, docs, sheets, websites, social posts and videos with Canva's tools, and the result can be adjusted with a prompt or by hand in the editor.",
          confirman: [0, 1, 2],
        },
        {
          es: "Reemplaza al asistente de IA que Canva lanzó en abril con Canva AI 2.0. Ese despliegue disparó el uso y los costos, y la empresa lo frenó por costo y carga de servidores.",
          en: "It replaces the AI assistant Canva launched in April with Canva AI 2.0. That rollout drove up usage and costs, and the company paused it over cost and server load.",
          confirman: [1, 2],
        },
        {
          es: "Funciona como un solo agente en lugar de varios subagentes, sobre modelos propios de Canva para generar imágenes y editar diseños. Canva dice que operarlo cuesta un 90% menos.",
          en: "It works as a single agent instead of several sub-agents, on Canva's own models for image generation and design editing. Canva says it is 90% cheaper to run.",
          confirman: [1, 2],
        },
        {
          es: "El lanzamiento llega después de que Canva despidiera al 22% de su personal y recortara su proyección de crecimiento del año.",
          en: "The launch follows Canva laying off 22% of its staff and cutting its growth projection for the year.",
          confirman: [1],
        },
        {
          es: "Según Canva, más de 80 millones de personas usaron sus funciones de IA, entre ellas dos de cada tres usuarios pagos.",
          en: "According to Canva, more than 80 million people have used its AI features, including two in three paid users.",
          confirman: [1],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Es la herramienta de diseño más usada del mundo apostando a que **el agente arme la pieza entera y la persona la retoque**. Eso cambia lo que un cliente espera pagar por presentaciones, piezas de redes y sitios simples.",
          "El dato del costo importa: Canva frenó su IA anterior porque le salía cara y ahora corre sobre modelos propios. Es una pista de hacia dónde van las herramientas de diseño grandes.",
        ],
        en: [
          "It is the world's most used design tool betting that **the agent builds the whole piece and the person retouches it**. That changes what a client expects to pay for presentations, social assets and simple sites.",
          "The cost detail matters: Canva paused its previous AI because it was expensive and now runs on its own models. It hints at where the big design tools are heading.",
        ],
      },
      fuentes: [
        { titulo: "Canva en X: Meet Cora", url: "https://x.com/canva/status/2130361856879624651", primaria: true, tipo: "redes", interes: "Es la empresa que lo lanza." },
        { titulo: "TechCrunch: Canva launches Cora, a new AI assistant, after layoffs and slowing growth", url: "https://techcrunch.com/2026/12/08/canva-launches-cora-a-new-ai-assistant-after-layoffs-and-slowing-growth/", primaria: false, tipo: "medio" },
        { titulo: "The Verge: Canva's new AI agent can design across its entire platform", url: "https://www.theverge.com/tech/1052003/canva-cora-ai-agent-launch", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "Cuándo llega a todos los usuarios gratis y pagos, y en qué idiomas: no lo leímos completo.",
        en: "When it reaches all free and paid users, and in which languages: we did not read it in full.",
      },
      origen: "TechCrunch, The Verge y Fast Company el mismo día, y la cuenta de Canva",
      cruce: false,
      lugar: { ciudad: "Sídney", pais: "Australia", lat: -33.87, lon: 151.21, motivo: "sede de Canva" },
      otros_lugares: [],
    },
    // b) Bienal de Seúl 2027: "Open Seoul"
    {
      id: "seul-open-seoul",
      kicker: "bienal de seúl · arquitectura e ia",
      titulo: {
        es: "Carlo Ratti anunció “Open Seoul” como tema de la Bienal de Arquitectura y Urbanismo de Seúl 2027, con herramientas de IA para sumar la opinión de los vecinos",
        en: "Carlo Ratti announces “Open Seoul” as the theme of the 2027 Seoul Biennale of Architecture and Urbanism, using AI tools to gather residents' input",
      },
      resumen: {
        es: "La ciudad de Seúl presentó el 8 de diciembre, en un evento en el Ayuntamiento, el tema y el equipo curatorial de la sexta bienal, que se hace en 2027. El director general es Carlo Ratti.",
        en: "Seoul presented the theme and curatorial team of the sixth biennale, to be held in 2027, at a City Hall event on December 8. Carlo Ratti is general director.",
      },
      hechos: [
        {
          es: "La sexta Bienal de Arquitectura y Urbanismo de Seúl, en 2027, tendrá como tema “Open Seoul”. Se anunció el 8 de diciembre de 2026 en un evento previo en el Ayuntamiento de Seúl.",
          en: "The sixth Seoul Biennale of Architecture and Urbanism, in 2027, will have the theme “Open Seoul”. It was announced on December 8, 2026 at a preview event at Seoul City Hall.",
          confirman: [0, 2],
        },
        {
          es: "Carlo Ratti es el director general y cura la exposición temática. Según ArchDaily, lo nombró el alcalde Oh Se-hoon el 25 de noviembre.",
          en: "Carlo Ratti is general director and curates the thematic exhibition. According to ArchDaily, Mayor Oh Se-hoon appointed him on November 25.",
          confirman: [0, 1, 2],
        },
        {
          es: "La bienal sumará herramientas de IA a las consultas públicas para recoger la opinión de más vecinos; arquitectos jóvenes de Seúl convertirán esas ideas en propuestas.",
          en: "The biennale will add AI tools to public consultations to gather input from more residents; young Seoul architects will turn those ideas into proposals.",
          confirman: [0, 1, 2],
        },
        {
          es: "Según Ratti, el equipo curatorial incluye un “AI Assistant”, para mostrar cómo la IA puede asistir la curaduría.",
          en: "According to Ratti, the curatorial team includes an “AI Assistant”, to show how AI can support curation.",
          confirman: [1],
        },
        {
          es: "El resto del equipo: Tosin Oshinowo (exposición de ciudades), un profesor de la Universidad Dongyang (exposición de Seúl), Kim Jin-hyu y Nam Ho-jin (proyectos en sitio) y Carlo Antonelli (foro académico y semana inaugural).",
          en: "The rest of the team: Tosin Oshinowo (cities exhibition), a Dongyang University professor (Seoul exhibition), Kim Jin-hyu and Nam Ho-jin (site projects) and Carlo Antonelli (academic forum and opening week).",
          confirman: [0, 1],
        },
        {
          es: "La bienal empezó en 2017 y cumple diez años. Una muestra por el aniversario abrió el 8 de diciembre en el Seoul Hall of Urbanism & Architecture y sigue hasta el 28 de febrero de 2027.",
          en: "The biennale began in 2017 and turns ten. An anniversary exhibition opened on December 8 at the Seoul Hall of Urbanism & Architecture and runs until February 28, 2027.",
          confirman: [1, 2],
        },
        {
          es: "Ratti curó la Bienal de Arquitectura de Venecia de 2025.",
          en: "Ratti curated the 2025 Venice Architecture Biennale.",
          confirman: [2],
        },
      ],
      contraste: [
        {
          es: "Fecha de apertura: Wallpaper* dice que abre en septiembre de 2027; ArchDaily dice otoño de 2027, sin fechas exactas anunciadas.",
          en: "Opening date: Wallpaper* says it opens in September 2027; ArchDaily says fall 2027, with exact dates not yet announced.",
        },
        {
          es: "El curador de la exposición de Seúl figura como Isak Chung en ArchDaily y como Jung Yi-sak en Wallpaper*.",
          en: "The Seoul exhibition curator appears as Isak Chung in ArchDaily and as Jung Yi-sak in Wallpaper*.",
        },
      ],
      figura: {
        tipo: "grilla",
        epigrafe: {
          es: "Seúl, sede de la bienal de arquitectura desde 2017",
          en: "Seoul, home of the architecture biennale since 2017",
        },
      },
      para_mthd: {
        es: [
          "La bienal usa un formato que se puede ofrecer a clientes de eventos: **consulta abierta procesada con IA y devuelta como propuesta visual**. Una pieza web en Three.js que muestre en vivo lo que dice el público y cómo se agrupa es un entregable concreto para un evento cripto o de IA.",
          "El “AI Assistant” dentro del equipo curatorial es un caso para citar cuando un cliente quiera presentar un agente como parte del equipo. Wallpaper* no menciona convocatoria abierta; si la bienal abre una para estudios jóvenes, mirarla.",
        ],
        en: [
          "The biennale uses a format we can offer event clients: **open consultation processed with AI and returned as a visual proposal**. A Three.js web piece that shows what the audience says, and how it clusters, in real time is a concrete deliverable for a crypto or AI event.",
          "The “AI Assistant” on the curatorial team is a case to cite when a client wants to present an agent as part of the team. Wallpaper* mentions no open call; if the biennale opens one for young studios, look at it.",
        ],
      },
      fuentes: [
        {
          titulo: "ArchDaily: Carlo Ratti Announces “Open Seoul” as Theme for the 2027 Seoul Biennale of Architecture and Urbanism",
          url: "https://www.archdaily.com/1189950/carlo-ratti-announces-open-seoul-as-theme-for-the-2027-seoul-biennale-of-architecture-and-urbanism",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "Wallpaper*: Carlo Ratti on how the 6th Seoul Biennale will platform AI architectural experimentation",
          url: "https://www.wallpaper.com/architecture/architecture-events/carlo-ratti-6th-seoul-biennale-announcement",
          primaria: false,
          tipo: "medio",
          interes: "Entrevista con Carlo Ratti: es el relato del propio director general.",
        },
        {
          titulo: "The Korea Times: Seoul architecture biennale turns to AI to let citizens shape 'Open Seoul' theme",
          url: "https://www.koreatimes.co.kr/lifestyle/people-events/20261208/seoul-architecture-biennale-turns-to-ai-to-let-citizens-shape-open-seoul-theme",
          primaria: false,
          tipo: "medio",
        },
      ],
      sin_verificar: {
        es: "No se encontró el comunicado del Gobierno Metropolitano de Seúl. La fecha exacta de apertura en 2027 no está confirmada.",
        en: "The Seoul Metropolitan Government's press release was not found. The exact 2027 opening date is not confirmed.",
      },
      origen: "ArchDaily y Wallpaper*",
      cruce: false,
      lugar: {
        ciudad: "Seúl",
        pais: "Corea del Sur",
        lat: 37.57,
        lon: 126.98,
        motivo: "pasa en Seúl; el tema se anunció en el Ayuntamiento",
      },
      otros_lugares: [],
    },

    // d) NYT contra SpaceX Super Intelligence (Grok)
    {
      id: "nyt-spacex-grok",
      kicker: "nyt · grok · derecho de autor",
      titulo: {
        es: "The New York Times demandó a la unidad de IA de SpaceX por entrenar y operar Grok con sus artículos",
        en: "The New York Times sues SpaceX's AI unit, alleging Grok was trained and run on its articles",
      },
      resumen: {
        es: "El diario presentó el lunes 7 de diciembre una demanda por infracción de derechos de autor contra SpaceX Super Intelligence, la empresa que hace Grok, en un tribunal federal de San Francisco. Pide daños, una orden que frene el uso y la destrucción de los modelos entrenados con su contenido.",
        en: "The paper filed a copyright infringement suit on Monday, December 7, against SpaceX Super Intelligence, the company behind Grok, in federal court in San Francisco. It seeks damages, an injunction and the destruction of models trained on its content.",
      },
      hechos: [
        {
          es: "The New York Times demandó a SpaceX Super Intelligence (SpaceXSI), unidad de SpaceX que desarrolla el chatbot Grok, por infracción de derechos de autor. La demanda se presentó el lunes 7 de diciembre en un tribunal federal de San Francisco.",
          en: "The New York Times sued SpaceX Super Intelligence (SpaceXSI), the SpaceX unit that develops the Grok chatbot, for copyright infringement. The suit was filed on Monday, December 7, in federal court in San Francisco.",
          confirman: [0, 2, 3],
        },
        {
          es: "Según la demanda, la empresa usó millones de artículos del Times sin permiso ni pago para entrenar Grok.",
          en: "According to the complaint, the company used millions of Times articles without permission or payment to train Grok.",
          confirman: [2, 3],
        },
        {
          es: "La demanda incluye ejemplos de Grok reproduciendo pasajes textuales de artículos del Times y sostiene que el chatbot también los resume de cerca e imita su estilo.",
          en: "The complaint includes examples of Grok reproducing verbatim passages from Times articles and says the chatbot also closely summarizes them and mimics their style.",
          confirman: [0, 3],
        },
        {
          es: "El Times dice que Grok trae y reproduce artículos en tiempo real para responder consultas, incluidos artículos con paywall, y que eso le saca tráfico y suscripciones.",
          en: "The Times says Grok retrieves and reproduces articles in real time to answer queries, including paywalled ones, and that this diverts traffic and subscriptions from it.",
          confirman: [0, 2, 3],
        },
        {
          es: "El diario pide daños, una orden judicial permanente y que se destruyan los modelos de Grok y los conjuntos de datos que incorporan su material.",
          en: "The paper seeks damages, a permanent injunction and the destruction of Grok models and training datasets that incorporate its material.",
          confirman: [2, 3],
        },
        {
          es: "SpaceX compró xAI, la desarrolladora de Grok, en febrero de 2026; según TheWrap, la unidad pasó a llamarse SpaceXAI en julio y SpaceX Super Intelligence en octubre.",
          en: "SpaceX acquired xAI, Grok's developer, in February 2026; according to TheWrap, the unit was renamed SpaceXAI in July and SpaceX Super Intelligence in October.",
          confirman: [2, 3],
        },
        {
          es: "El Times ya demandó a OpenAI y Microsoft (2023) y a Perplexity (diciembre de 2025), y en noviembre de 2026 demandó junto a otros diarios a Brave Software.",
          en: "The Times has previously sued OpenAI and Microsoft (2023) and Perplexity (December 2025), and in November 2026 sued Brave Software alongside other newspapers.",
          confirman: [0, 2],
        },
      ],
      contraste: [
        {
          es: "Nombre de la demandada: TechCrunch la llama SpaceXAI; TheWrap y The Next Web, SpaceX Super Intelligence (SpaceXSI); The Verge escribe SpaceX.",
          en: "Defendant's name: TechCrunch calls it SpaceXAI; TheWrap and The Next Web, SpaceX Super Intelligence (SpaceXSI); The Verge writes SpaceX.",
        },
        {
          es: "Monto: The Next Web, citando a Reuters, habla de daños por miles de millones de dólares; TheWrap dice que no se informó un monto.",
          en: "Amount: The Next Web, citing Reuters, reports damages in the billions of dollars; TheWrap says no amount was stated.",
        },
        {
          es: "Un vocero del Times le dijo a TheWrap que el uso es ilegal y no es fair use. SpaceX no respondió a TheWrap y, según TechCrunch, la empresa no se pronunció sobre la demanda.",
          en: "A Times spokesperson told TheWrap the use is illegal and not fair use. SpaceX did not respond to TheWrap and, according to TechCrunch, the company has not addressed the suit.",
        },
      ],
      figura: {
        tipo: "nodos",
        epigrafe: {
          es: "Artículos y modelo: la demanda apunta al entrenamiento y a la recuperación en tiempo real",
          en: "Articles and model: the suit targets both training and real-time retrieval",
        },
      },
      para_mthd: {
        es: [
          "Para clientes de IA que piden asistentes con búsqueda web: la demanda apunta también a la **recuperación en tiempo real** que trae artículos con paywall, además del entrenamiento. Si armamos un bot que resume noticias o contenido de terceros, conviene dejar escrito en la propuesta qué fuentes consulta, si cita y enlaza, y qué licencia lo cubre.",
          "Para los sitios de marcas y eventos que deployamos en Vercel: sumar al checklist de entrega la decisión del cliente sobre crawlers de IA (robots.txt y reglas de firewall), para que quede tomada y documentada.",
        ],
        en: [
          "For AI clients asking for assistants with web search: the suit also targets **real-time retrieval** of paywalled articles, on top of training. If we build a bot that summarizes news or third-party content, the proposal should spell out which sources it queries, whether it cites and links, and what license covers it.",
          "For the brand and event sites we deploy on Vercel: add the client's decision on AI crawlers (robots.txt and firewall rules) to the delivery checklist, so it is made and documented.",
        ],
      },
      fuentes: [
        {
          titulo: "The Verge: New York Times sues SpaceX over Grok copyright infringement",
          url: "https://www.theverge.com/ai-artificial-intelligence/1051811/nyt-sues-elon-musks-spacex-grok-copyright",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "TechCrunch: The New York Times sues SpaceXAI for allegedly training Grok on its copyrighted work",
          url: "https://techcrunch.com/2026/12/08/the-new-york-times-sues-spacexai-for-allegedly-training-grok-on-its-copyrighted-work/",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "TheWrap: New York Times Sues Elon Musk's Grok AI Company for Copyright Infringement",
          url: "https://www.thewrap.com/industry-news/public-policy-legal/new-york-times-elon-musk-spacex-grok-copyright-lawsuit/",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "The Next Web: The New York Times sues Musk's SpaceXSI over Grok's AI training",
          url: "https://thenextweb.com/news/nyt-sues-spacexsi-grok-ai-training",
          primaria: false,
          tipo: "medio",
        },
      ],
      sin_verificar: {
        es: "No se leyó la demanda (41 páginas, según TheWrap) ni el despacho de Reuters. El monto pedido y las versiones de Grok que habría probado el Times no se confirmaron en fuente primaria.",
        en: "Neither the complaint (41 pages, according to TheWrap) nor the Reuters report was read. The amount sought and the Grok versions the Times reportedly tested were not confirmed in a primary source.",
      },
      origen: "The Verge y TechCrunch, 8 de diciembre",
      cruce: false,
      lugar: { ...NUEVA_YORK, motivo: "sede del New York Times, la parte demandante" },
      otros_lugares: [
        {
          ciudad: "San Francisco",
          pais: "EE.UU.",
          lat: 37.77,
          lon: -122.42,
          motivo: "tribunal federal donde se presentó la demanda",
        },
      ],
    },

    // d) ComfyUI: Comfy Agent local
    {
      id: "comfy-agent",
      kicker: "comfyui · comfy agent",
      titulo: {
        es: "ComfyUI puso su agente Comfy Agent a correr en la compu: escribe nodos, los instala y arma los flujos según la placa de video",
        en: "ComfyUI made Comfy Agent run on your own computer: it writes nodes, installs them and builds workflows to fit the graphics card",
      },
      resumen: {
        es: "ComfyUI, la herramienta abierta de nodos más usada para generar imagen y video con IA, anunció el 7 de diciembre que Comfy Agent ya corre local en ComfyUI Desktop. El agente escribe nodos propios, los conecta al grafo y adapta los flujos a la placa de video y los modelos instalados.",
        en: "ComfyUI, the most used open node tool for AI image and video generation, announced on December 7 that Comfy Agent now runs locally in ComfyUI Desktop. The agent writes custom nodes, wires them into the graph and fits workflows to the graphics card and installed models.",
      },
      hechos: [
        {
          es: "Comfy Agent escribe nodos personalizados, los instala y los conecta al grafo; lee la placa de video, la memoria, los modelos y los nodos instalados para que el flujo entre en la máquina, y avisa qué modelo falta.",
          en: "Comfy Agent writes custom nodes, installs them and wires them into the graph; it reads the graphics card, memory, installed models and nodes so the workflow fits the machine, and flags any missing model.",
          confirman: [0],
        },
        {
          es: "Corre hasta cinco flujos a la vez, cada uno con su chat; manda los errores al agente con un clic y aprende de skills que escribe el usuario.",
          en: "It runs up to five workflows at once, each with its own chat; sends errors to the agent in one click and learns from skills the user writes.",
          confirman: [0, 1],
        },
        {
          es: "Se activa actualizando y reiniciando ComfyUI Desktop.",
          en: "It is enabled by updating and restarting ComfyUI Desktop.",
          confirman: [0],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Para quien arma imagen y video con IA, **el agente ahora construye el flujo de nodos**, que era la parte más técnica de ComfyUI. Baja la barrera para probar modelos nuevos en la máquina del estudio.",
        ],
        en: [
          "For anyone making AI images and video, **the agent now builds the node workflow**, which was the most technical part of ComfyUI. It lowers the bar for trying new models on the studio's machines.",
        ],
      },
      fuentes: [
        { titulo: "ComfyUI en X: Comfy Agent is now running locally in ComfyUI Desktop", url: "https://x.com/ComfyUI/status/2130108060194808021", primaria: true, tipo: "redes", interes: "Es la cuenta oficial del proyecto." },
        { titulo: "Christopher Byrne en X: Big update for Comfy Agent", url: "https://x.com/c__byrne/status/2129709321659555850", primaria: true, tipo: "redes", interes: "Trabaja en ComfyUI y adelantó la actualización." },
      ],
      sin_verificar: {
        es: "Qué modelo de lenguaje usa por defecto y si el modo local funciona sin conexión: el anuncio no lo dice.",
        en: "Which language model it uses by default and whether local mode works offline: the announcement does not say.",
      },
      origen: "La red del estudio en X",
      cruce: false,
      lugar: { ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42, motivo: "sede de Comfy Org" },
      otros_lugares: [],
    },
  ],

  breves: [
    // JOYCO lanza PortalGL
    {
      id: "joyco-portalgl",
      kicker: "joyco · portalgl · three.js",
      titulo: {
        es: "El estudio argentino JOYCO lanzó PortalGL, una biblioteca abierta que mete escenas de Three.js en el layout HTML",
        en: "Argentine studio JOYCO launched PortalGL, an open-source library that puts Three.js scenes inside the HTML layout",
      },
      hechos: [
        {
          es: "PortalGL le asigna una escena de Three.js a cualquier elemento del DOM y la mantiene alineada al scroll y al tamaño de la página, sin varios contextos de WebGL. Se instala con npm i portalgl y es gratis.",
          en: "PortalGL assigns a Three.js scene to any DOM element and keeps it aligned with scroll and page size, without several WebGL contexts. It installs with npm i portalgl and is free.",
          confirman: [0, 1],
        },
        {
          es: "JOYCO, un estudio de 12 personas de Buenos Aires, lo lanzó el 7 de diciembre con un film hecho en Blender; la música es de Dorian Dray.",
          en: "JOYCO, a 12-person Buenos Aires studio, launched it on December 7 with a film made in Blender; the music is by Dorian Dray.",
          confirman: [0, 2, 3],
        },
      ],
      fuentes: [
        { titulo: "JOYCO en X: A product launch as Nolan intended", url: "https://x.com/joyco_studio/status/2129983026688143486", primaria: true, tipo: "redes", interes: "Es el estudio que hizo y lanza la biblioteca." },
        { titulo: "PortalGL: Three.js that follows your layout", url: "https://portalgl.com", primaria: true, tipo: "primaria" },
        { titulo: "JOYCO: sitio del estudio", url: "https://joyco.studio", primaria: true, tipo: "primaria" },
        { titulo: "Lucero en X: BTS of the PortalGL cinematic", url: "https://x.com/LuceroIsTaken/status/2130312520648835215", primaria: true, tipo: "redes", interes: "Es directora de arte de JOYCO." },
      ],
      origen: "La red del estudio en X",
      lugar: { ciudad: "Buenos Aires", pais: "Argentina", lat: -34.6, lon: -58.38, motivo: "sede de JOYCO" },
    },
    // e) Walzer
    {
      id: "walzer",
      kicker: "dominik scholz · walzer · audio",
      titulo: {
        es: "Dominik Scholz publicó Walzer, “el three.js del audio”: canciones escritas en JavaScript que suenan en cualquier app",
        en: "Dominik Scholz released Walzer, “the three.js of audio”: songs written in JavaScript that play in any app",
      },
      hechos: [
        {
          es: "Walzer permite escribir canciones en pocas líneas de JavaScript en un editor en vivo y reproducirlas en cualquier aplicación con un motor chico en Rust y WebAssembly. Es de código abierto, con licencia MIT.",
          en: "Walzer lets you write songs in a few lines of JavaScript in a live editor and play them in any app with a small Rust and WebAssembly engine. It is open source, under the MIT license.",
          confirman: [0, 1],
        },
        {
          es: "Usa una notación parecida a la de Tidal Cycles y Strudel y está pensado para iterar con agentes de IA. Lo publicó el 7 de diciembre; mrdoob, creador de Three.js, y la cuenta de Three.js lo compartieron.",
          en: "It uses a notation similar to Tidal Cycles and Strudel and is designed for iterating with AI agents. It was released on December 7; mrdoob, creator of Three.js, and the Three.js account shared it.",
          confirman: [0],
        },
        {
          es: "Scholz es diseñador e ingeniero en Viena; fue diseñador de t3.chat.",
          en: "Scholz is a Vienna-based design engineer; he was a designer at t3.chat.",
          confirman: [0, 2],
        },
      ],
      fuentes: [
        { titulo: "Dominik Scholz en X: introducing Walzer", url: "https://x.com/dom_scholz/status/2130077287785935236", primaria: true, tipo: "redes", interes: "Es el autor." },
        { titulo: "GitHub: DominikScholz/walzer", url: "https://github.com/DominikScholz/walzer", primaria: true, tipo: "primaria" },
        { titulo: "Dominik Scholz: sitio personal", url: "https://dominikscholz.com", primaria: true, tipo: "primaria" },
      ],
      origen: "La red del estudio en X: lo levantaron mrdoob y Three.js",
      lugar: { ciudad: "Viena", pais: "Austria", lat: 48.21, lon: 16.37, motivo: "donde trabaja el autor" },
    },

    // Ato
    {
      id: "ato-mayores",
      kicker: "ato · hardware",
      titulo: {
        es: "Ato, el aparato de IA sin pantalla para mayores, agotó su primera tanda y ya despachó miles de equipos",
        en: "Ato, the screenless AI device for older adults, sold out its first batch and has shipped thousands of units",
      },
      hechos: [
        {
          es: "Ato se diseña en Buenos Aires y se ensambla en San Francisco, en el espacio de Founders, Inc., que invirtió en la empresa; su fundador, Juan Cereigido, dice que ya despacharon miles de equipos.",
          en: "Ato is designed in Buenos Aires and assembled in San Francisco, in the space of Founders, Inc., which invested in the company; founder Juan Cereigido says thousands of units have shipped.",
          confirman: [0, 1],
        },
        {
          es: "La primera tanda se agotó. La próxima sale en febrero de 2027: se reserva con 19 dólares, a cuenta de un precio de 179.",
          en: "The first batch sold out. The next ships in February 2027: it can be reserved for $19, credited toward a $179 price.",
          confirman: [1],
        },
      ],
      fuentes: [
        { titulo: "Juan Cereigido en X: A little over a year ago @fdotinc opened the door for us", url: "https://x.com/JuanCereigido/status/2130088395691192459", primaria: true, tipo: "redes", interes: "Es el fundador de Ato." },
        { titulo: "Ato: Conocé al nuevo Ato", url: "https://heyato.ai", primaria: true, tipo: "primaria", interes: "Es la empresa; las cifras son propias." },
      ],
      origen: "La red del estudio en X",
      lugar: { ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42, motivo: "donde se ensambla y despacha" },
    },
    // f) Sistema de diseño de Nigeria
    {
      id: "nigeria-design-system",
      kicker: "nigeria · sistema de diseño",
      titulo: {
        es: "Nigeria lanzó un sistema de diseño nacional para los sitios del gobierno",
        en: "Nigeria launched a national design system for government websites",
      },
      hechos: [
        {
          es: "El ministro de Comunicaciones, Innovación y Economía Digital, Bosun Tijani, anunció el 7 de diciembre que el Nigerian Design System ya está en línea, con la documentación en design.gov.ng.",
          en: "Communications, Innovation and Digital Economy Minister Bosun Tijani announced on December 7 that the Nigerian Design System is live, with documentation at design.gov.ng.",
          confirman: [0, 1],
        },
        {
          es: "Da a los organismos componentes, patrones y guías para sitios, portales, apps y formularios, pensados para conexiones lentas y pantallas chicas, con kits para WordPress y React.",
          en: "It gives agencies components, patterns and guidance for websites, portals, apps and forms, built for slow connections and small screens, with WordPress and React kits.",
          confirman: [1],
        },
      ],
      fuentes: [
        { titulo: "Bosun Tijani en X: The Nigerian Design System is live", url: "https://x.com/bosuntijani/status/2130003742132994431", primaria: true, tipo: "redes", interes: "Es el ministro que lo impulsa." },
        { titulo: "Nigerian Design System", url: "https://design.gov.ng", primaria: true, tipo: "primaria" },
      ],
      origen: "Búsqueda de diseño en X",
      lugar: { ciudad: "Abuja", pais: "Nigeria", lat: 9.08, lon: 7.4, motivo: "sede del gobierno de Nigeria" },
    },
  ],

  inspiracion: [],

  correcciones: {
    es: [
      "Edición de prueba armada a mano el 8 de diciembre de 2026 para probar la portada. No pasó por el cronista, el curador ni la aprobación del equipo, y no tiene sección de inspiración.",
      "No se pudieron leer: la demanda del Times, el despacho de Reuters y Forbes. Lo que dicen no entró.",
      "La demanda del Times se presentó en San Francisco: la nota va en Nueva York por la sede del diario y marca San Francisco como segundo lugar.",
    ],
    en: [
      "Test edition put together by hand on December 8, 2026 to try out the front page. It did not go through the reporter, the curator or team approval, and has no inspiration section.",
      "Could not be read: the Times complaint, the Reuters report and Forbes. What they say was left out.",
      "The Times suit was filed in San Francisco: the story sits in New York because of the paper's headquarters and marks San Francisco as a second location.",
    ],
  },

  pendientes: [
    "Licencia y repositorio de PortalGL.",
    "Cuándo llega Cora a todos los usuarios de Canva y en qué idiomas.",
    "Confirmar con una fuente independiente las cifras de Ato (usuarios, países, equipos despachados).",
    "Leer la demanda del NYT contra SpaceX Super Intelligence: monto pedido y versiones de Grok citadas.",
    "Respuesta de SpaceX a la demanda del NYT.",
    "Fecha exacta de apertura de la Bienal de Seúl 2027 y si abre convocatoria.",
  ],
};

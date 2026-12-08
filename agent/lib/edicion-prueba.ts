// Edición de prueba, armada a mano para probar el diseño de la portada. No la aprobó el equipo:
// se muestra solo con ?prueba=1 y con un aviso. Datos verificados el 8 de diciembre de 2026.
import type { Edicion } from "./schema";

const NUEVA_YORK = { ciudad: "Nueva York", pais: "EE.UU.", lat: 40.71, lon: -74.01 };
const LONDRES = { ciudad: "Londres", pais: "Reino Unido", lat: 51.51, lon: -0.13 };

export const EDICION_PRUEBA: Edicion = {
  numero: 5,
  fecha: "2026-12-08",
  principal: [
    // a) JOYCO lanza PortalGL
    {
      id: "joyco-portalgl",
      kicker: "joyco · portalgl · three.js",
      titulo: {
        es: "JOYCO, estudio de Buenos Aires, lanzó PortalGL, una biblioteca abierta que mete escenas de Three.js en el layout HTML de una página",
        en: "JOYCO, a Buenos Aires studio, launched PortalGL, an open-source library that puts Three.js scenes inside a page's HTML layout",
      },
      resumen: {
        es: "El estudio JOYCO publicó el 7 de diciembre PortalGL, una biblioteca de código abierto que mantiene las escenas de Three.js alineadas con el HTML cuando la página se scrollea o cambia de tamaño. La lanzó con un film hecho en Blender y música original, y la levantó la red de desarrolladores 3D de la web.",
        en: "On December 7 the studio JOYCO released PortalGL, an open-source library that keeps Three.js scenes aligned with the HTML as the page scrolls or resizes. It launched it with a film made in Blender and original music, and the web 3D developer community picked it up.",
      },
      hechos: [
        {
          es: "PortalGL le asigna una escena de Three.js a cualquier elemento del DOM y se ocupa de la posición, el cambio de tamaño y el scroll; el desarrollador conserva su renderer y su loop. Se instala con npm i portalgl y es gratis.",
          en: "PortalGL assigns a Three.js scene to any DOM element and handles position, resizing and scrolling; developers keep their own renderer and loop. It installs with npm i portalgl and is free.",
          confirman: [1, 2],
        },
        {
          es: "Resuelve dos problemas comunes de poner 3D en una página: tener demasiados contextos de WebGL cuando hay varios canvas, y el desfase entre el scroll y la escena.",
          en: "It addresses two common problems of putting 3D on a page: too many WebGL contexts when there are several canvases, and lag between the scroll and the scene.",
          confirman: [1],
        },
        {
          es: "JOYCO lo anunció en X con un film de lanzamiento. Lucero, directora de arte del estudio, mostró el detrás de escena: el film se hizo entero en Blender, con luces volumétricas, junto a Emanuel Anton y J. Morolla.",
          en: "JOYCO announced it on X with a launch film. Lucero, the studio's art director, shared the behind the scenes: the film was made entirely in Blender, with volumetric lighting, alongside Emanuel Anton and J. Morolla.",
          confirman: [0, 3],
        },
        {
          es: "La música y el diseño sonoro son de Dorian Dray, productor de Buenos Aires.",
          en: "The music and sound design are by Dorian Dray, a Buenos Aires producer.",
          confirman: [4],
        },
        {
          es: "JOYCO se presenta como un estudio creativo de 12 personas, de Argentina, que hace marcas, productos digitales, web y 3D. PortalGL es su primer proyecto en la lista de trabajos; el segundo es Lettra, una biblioteca para dibujar tipografía en la GPU.",
          en: "JOYCO describes itself as a 12-person creative studio from Argentina working on brands, digital products, web and 3D. PortalGL is first on its work list; second is Lettra, a library for rendering type on the GPU.",
          confirman: [2],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Es una herramienta directa para el estudio: **3D que sigue al layout** sin pelearse con varios canvas ni con el scroll. Vale probarla en el próximo sitio con escenas en Three.js antes de armar una solución propia.",
          "También es un caso de cómo lanzar una herramienta abierta: un film con producción propia, el equipo contando el detrás de escena y la red levantándolo el mismo día. JOYCO es un estudio argentino del mismo tamaño y oficio que el nuestro.",
        ],
        en: [
          "It is a direct tool for the studio: **3D that follows the layout** without fighting several canvases or the scroll. Worth trying on the next site with Three.js scenes before building our own solution.",
          "It is also a case study in launching an open tool: a self-produced film, the team sharing the behind the scenes and the network picking it up the same day. JOYCO is an Argentine studio of the same size and craft as ours.",
        ],
      },
      fuentes: [
        { titulo: "JOYCO en X: A product launch as Nolan intended", url: "https://x.com/joyco_studio/status/2129983026688143486", primaria: true, tipo: "redes", interes: "Es el estudio que hizo y lanza la biblioteca." },
        { titulo: "PortalGL: Three.js that follows your layout", url: "https://portalgl.com", primaria: true, tipo: "primaria", interes: "Sitio del proyecto, hecho por JOYCO." },
        { titulo: "JOYCO: sitio del estudio", url: "https://joyco.studio", primaria: true, tipo: "primaria" },
        { titulo: "Lucero en X: BTS of the PortalGL cinematic", url: "https://x.com/LuceroIsTaken/status/2130312520648835215", primaria: true, tipo: "redes", interes: "Es directora de arte de JOYCO." },
        { titulo: "Dorian Dray en X: Music & Sound Design for PortalGL", url: "https://x.com/DorianDray_/status/2130306143536771394", primaria: true, tipo: "redes", interes: "Hizo la música del film." },
      ],
      sin_verificar: {
        es: "Cuántas estrellas tiene el repositorio y qué licencia usa: el sitio dice que es abierto y gratis, pero no leímos el repositorio.",
        en: "How many stars the repository has and which license it uses: the site says it is open and free, but we did not read the repository.",
      },
      origen: "La red del estudio en X: lo levantaron el equipo de JOYCO, cuentas de la red y los propios Santi y Sifu",
      cruce: false,
      lugar: { ciudad: "Buenos Aires", pais: "Argentina", lat: -34.6, lon: -58.38, motivo: "sede de JOYCO" },
      otros_lugares: [],
    },

    // b) Ato, de Buenos Aires a San Francisco
    {
      id: "ato-mayores",
      kicker: "ato · hardware · mayores",
      titulo: {
        es: "Ato, el compañero de IA sin pantalla para mayores diseñado en Buenos Aires, agotó su primera tanda y ya despachó miles de equipos desde San Francisco",
        en: "Ato, the screenless AI companion for older adults designed in Buenos Aires, sold out its first batch and has shipped thousands of devices from San Francisco",
      },
      resumen: {
        es: "Juan Cereigido, fundador de Ato, contó el 7 de diciembre que la empresa ya despachó miles de dispositivos desde el espacio que le dio Founders, Inc. en San Francisco, que además invirtió en ella. Ato es un aparato sin pantalla para que los mayores hablen con una IA y con su familia.",
        en: "Juan Cereigido, Ato's founder, said on December 7 that the company has shipped thousands of devices from the space Founders, Inc. gave it in San Francisco, which also invested in it. Ato is a screenless device that lets older adults talk to an AI and to their family.",
      },
      hechos: [
        {
          es: "Ato se diseña en Buenos Aires y se ensambla en San Francisco. Su fundador y CEO es el argentino Juan Cereigido.",
          en: "Ato is designed in Buenos Aires and assembled in San Francisco. Its founder and CEO is Argentine Juan Cereigido.",
          confirman: [0, 1],
        },
        {
          es: "Hace poco más de un año Founders, Inc. (f.inc) invirtió en Ato y le dio lugar en su garage de San Francisco, desde donde ya despacharon miles de equipos, según Cereigido.",
          en: "A little over a year ago Founders, Inc. (f.inc) invested in Ato and gave it space in its San Francisco garage, from which it has shipped thousands of devices, according to Cereigido.",
          confirman: [0],
        },
        {
          es: "La primera tanda del nuevo Ato se agotó. La próxima sale en febrero de 2027: se reserva con 19 dólares, a cuenta de un precio de 179.",
          en: "The first batch of the new Ato sold out. The next one ships in February 2027: it can be reserved for $19, credited toward a $179 price.",
          confirman: [1],
        },
        {
          es: "Según la empresa, 2.500 usuarios lo probaron en una beta cerrada de seis meses, envía a 24 países y tiene más de 20 funciones: recordatorios, mensajes y llamadas con la familia, juegos de memoria y conversación.",
          en: "According to the company, 2,500 users tried it in a six-month closed beta, it ships to 24 countries and has more than 20 features: reminders, messages and calls with family, memory games and conversation.",
          confirman: [1],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Es un producto argentino de hardware con IA donde el diseño es el producto: **sin pantalla, pensado para mayores**. Sirve como referencia cuando un cliente quiera llevar un agente fuera del celular.",
          "Founders, Inc. recibe fundadores en su campus de San Francisco: Cereigido recomienda postularse.",
        ],
        en: [
          "It is an Argentine AI hardware product where design is the product: **screenless, made for older adults**. A useful reference when a client wants to take an agent beyond the phone.",
          "Founders, Inc. takes founders into its San Francisco campus: Cereigido recommends applying.",
        ],
      },
      fuentes: [
        { titulo: "Juan Cereigido en X: A little over a year ago @fdotinc opened the door for us", url: "https://x.com/JuanCereigido/status/2130088395691192459", primaria: true, tipo: "redes", interes: "Es el fundador de Ato y habla de su inversor." },
        { titulo: "Ato: Conocé al nuevo Ato", url: "https://heyato.ai", primaria: true, tipo: "primaria", interes: "Es la empresa que vende el producto; las cifras son propias." },
      ],
      origen: "La red del estudio en X: lo destacó Nahue Alberti, de Paisanos",
      cruce: false,
      lugar: { ciudad: "Buenos Aires", pais: "Argentina", lat: -34.6, lon: -58.38, motivo: "donde se diseña Ato" },
      otros_lugares: [{ ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42, motivo: "donde se ensambla y despacha" }],
    },
    // c) Bienal de Seúl 2027: "Open Seoul"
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

  ],

  breves: [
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
    "Confirmar con una fuente independiente las cifras de Ato (usuarios, países, equipos despachados).",
    "Leer la demanda del NYT contra SpaceX Super Intelligence: monto pedido y versiones de Grok citadas.",
    "Respuesta de SpaceX a la demanda del NYT.",
    "Fecha exacta de apertura de la Bienal de Seúl 2027 y si abre convocatoria.",
  ],
};

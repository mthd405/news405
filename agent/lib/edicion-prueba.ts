// Edición de prueba, armada a mano para probar el diseño de la portada. No la aprobó el equipo:
// se muestra solo con ?prueba=1 y con un aviso. Datos verificados el 8 de diciembre de 2026.
import type { Edicion } from "./schema";

const NUEVA_YORK = { ciudad: "Nueva York", pais: "EE.UU.", lat: 40.71, lon: -74.01 };
const LONDRES = { ciudad: "Londres", pais: "Reino Unido", lat: 51.51, lon: -0.13 };

export const EDICION_PRUEBA: Edicion = {
  numero: 5,
  fecha: "2026-12-08",
  principal: [
    // a) NYT contra SpaceX Super Intelligence (Grok)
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

    // c) La Monte Young (1935-2026)
    {
      id: "la-monte-young",
      kicker: "la monte young · música",
      titulo: {
        es: "Murió La Monte Young, compositor fundador del minimalismo musical, a los 91 años en Nueva York",
        en: "La Monte Young, composer and founder of musical minimalism, dies at 91 in New York",
      },
      resumen: {
        es: "Young murió el viernes 4 de diciembre en su casa de Nueva York. Lo anunció Jung Hee Choi, su colaboradora, a través de la MELA Foundation, que sostiene la Dream House que creó con Marian Zazeela.",
        en: "Young died on Friday, December 4, at his New York home. Jung Hee Choi, his collaborator, announced it through the MELA Foundation, which runs the Dream House he created with Marian Zazeela.",
      },
      hechos: [
        {
          es: "La Monte Young murió el viernes 4 de diciembre de 2026 en Nueva York, a los 91 años.",
          en: "La Monte Young died on Friday, December 4, 2026, in New York, aged 91.",
          confirman: [0, 1, 2],
        },
        {
          es: "Según la MELA Foundation, murió por causas naturales en la casa donde vivía desde 1963. El comunicado lo firma Jung Hee Choi.",
          en: "According to the MELA Foundation, he died of natural causes in the home where he had lived since 1963. The statement is signed by Jung Hee Choi.",
          confirman: [0],
        },
        {
          es: "Nació el 14 de octubre de 1935 en Bern, Idaho.",
          en: "He was born on October 14, 1935, in Bern, Idaho.",
          confirman: [0, 1, 2],
        },
        {
          es: "Su Trio for Strings (1958), hecho casi todo de tonos sostenidos, es considerado la primera obra minimalista.",
          en: "His Trio for Strings (1958), built almost entirely from sustained tones, is considered the first minimalist work.",
          confirman: [0, 1],
        },
        {
          es: "Con su esposa, la artista Marian Zazeela, muerta en 2024, creó la Dream House, un ambiente de sonido y luz que abrió en 1966 en su loft de Church Street.",
          en: "With his wife, the artist Marian Zazeela, who died in 2024, he created the Dream House, a sound and light environment that opened in 1966 in their Church Street loft.",
          confirman: [0, 1, 2],
        },
        {
          es: "En 1962 fundó el Theatre of Eternal Music, por el que pasaron John Cale y Tony Conrad; Cale llevó ese sonido a la Velvet Underground.",
          en: "In 1962 he founded the Theatre of Eternal Music, whose members included John Cale and Tony Conrad; Cale took that sound to the Velvet Underground.",
          confirman: [1, 2],
        },
        {
          es: "La MELA Foundation cerró la Dream House el sábado 5 de diciembre.",
          en: "The MELA Foundation closed the Dream House on Saturday, December 5.",
          confirman: [0],
        },
      ],
      contraste: [],
      figura: {
        tipo: "onda",
        epigrafe: {
          es: "Tono sostenido, el material de Trio for Strings (1958)",
          en: "Sustained tone, the material of Trio for Strings (1958)",
        },
      },
      para_mthd: {
        es: [
          "La Dream House (drones continuos, luz magenta, el público sentado o acostado) es la referencia directa para **instalaciones inmersivas en eventos de clientes**: sonido y luz como material principal, sin una pantalla que mande.",
          "Para loops en Three.js o video con IA, el tono sostenido y la afinación justa sirven de base para sound design de piezas largas. Si alguien pasa por Nueva York: según la MELA Foundation, la Dream House abre de jueves a sábado de 14 a 19; confirmar antes en su sitio.",
        ],
        en: [
          "The Dream House (continuous drones, magenta light, the audience sitting or lying down) is the direct reference for **immersive installations at client events**: sound and light as the main material, with no screen in charge.",
          "For Three.js loops or AI video, sustained tones and just intonation are a base for sound design in long pieces. If anyone is in New York: according to the MELA Foundation, the Dream House is open Thursday to Saturday, 2 to 7 pm; check its site first.",
        ],
      },
      fuentes: [
        {
          titulo: "MELA Foundation: La Monte Young (1935-2026)",
          url: "https://www.melafoundation.org/",
          primaria: true,
          tipo: "primaria",
          interes: "Fundación de Young y Zazeela, que sostiene la Dream House; el comunicado lo firma Jung Hee Choi.",
        },
        {
          titulo: "Artforum: La Monte Young, Father of Minimalist Music, Dead at 91",
          url: "https://www.artforum.com/news/la-monte-young-father-of-minimalist-music-dies-at-91-1234765318/",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "Il Post: È morto il compositore statunitense La Monte Young",
          url: "https://www.ilpost.it/2026/12/06/la-monte-young/",
          primaria: false,
          tipo: "medio",
        },
      ],
      sin_verificar: {
        es: "Artnet News y Artsy publicaron obituarios, pero sus páginas bloquearon la lectura y no se usaron. La MELA Foundation anunció un obituario más completo.",
        en: "Artnet News and Artsy published obituaries, but their pages blocked reading and were not used. The MELA Foundation said a fuller obituary will follow.",
      },
      origen: "Artforum",
      cruce: false,
      lugar: { ...NUEVA_YORK, motivo: "donde vivía y murió; sede de la Dream House" },
      otros_lugares: [],
    },
  ],

  breves: [
    // d) Cohere Transcribe 2
    {
      id: "cohere-transcribe-2",
      kicker: "cohere · voz a texto",
      titulo: {
        es: "Cohere lanzó Transcribe 2 y Transcribe 2 Nano, modelos de reconocimiento de voz con pesos abiertos bajo Apache 2.0",
        en: "Cohere releases Transcribe 2 and Transcribe 2 Nano, open-weight speech recognition models under Apache 2.0",
      },
      hechos: [
        {
          es: "Cohere publicó el 7 de diciembre Transcribe 2 y Transcribe 2 Nano (450 millones de parámetros), con licencia Apache 2.0 y pesos en Hugging Face.",
          en: "On December 7 Cohere released Transcribe 2 and Transcribe 2 Nano (450 million parameters), under the Apache 2.0 license with weights on Hugging Face.",
          confirman: [0, 1],
        },
        {
          es: "Según Cohere, Transcribe 2 tiene una tasa de error de palabras de 4,39 % en inglés en el Open ASR Leaderboard de Hugging Face y suma marcas de tiempo por palabra, detección automática de idioma y modos literal o limpio.",
          en: "According to Cohere, Transcribe 2 has a 4.39% English word error rate on the Hugging Face Open ASR Leaderboard and adds word-level timestamps, automatic language detection and verbatim or clean modes.",
          confirman: [0],
        },
        {
          es: "Simon Willison publicó una app web que agrega transcripción en vivo con los dos modelos, hecha con Claude Opus 5.5; el modelo completo pesa 4,32 GB y el Nano, 933 MB.",
          en: "Simon Willison published a web app that adds live transcription with both models, built with Claude Opus 5.5; the full model weighs 4.32 GB and Nano 933 MB.",
          confirman: [1],
        },
      ],
      fuentes: [
        {
          titulo: "Cohere: Cohere Transcribe 2: Open-Weight Speech Recognition",
          url: "https://cohere.com/blog/transcribe-2",
          primaria: true,
          tipo: "primaria",
          interes: "Es la empresa que desarrolla y vende el modelo; las cifras de precisión son propias.",
        },
        {
          titulo: "Simon Willison: A web app for running live transcription through Cohere Transcribe 2",
          url: "https://simonwillison.net/2026/Dec/7/transcribe-2/",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "Hacker News: Cohere Transcribe 2: Open-Weight Speech Recognition",
          url: "https://news.ycombinator.com/item?id=50799662",
          primaria: false,
          tipo: "comunidad",
        },
      ],
      origen: "Hacker News (407 puntos al 8 de diciembre) y el blog de Simon Willison",
      lugar: {
        ciudad: "Toronto",
        pais: "Canadá",
        lat: 43.65,
        lon: -79.38,
        motivo: "sede de Cohere",
      },
    },

    // e) Vercel Workflow SDK
    {
      id: "vercel-workflow-rate-limits",
      kicker: "vercel · workflow sdk",
      titulo: {
        es: "El Workflow SDK de Vercel suma límites de frecuencia durables compartidos entre todas las ejecuciones",
        en: "Vercel's Workflow SDK adds durable rate limits shared across all runs",
      },
      hechos: [
        {
          es: "Vercel agregó experimental_rateLimit() al Workflow SDK: todas las ejecuciones de un proyecto y entorno comparten el límite de una misma clave, por ejemplo la de un proveedor de modelos.",
          en: "Vercel added experimental_rateLimit() to the Workflow SDK: every run in a project and environment shares the limit for a given key, such as a model provider's.",
          confirman: [0],
        },
        {
          es: "Una llamada que tiene que esperar suspende la ejecución como sleep(), sin consumir cómputo; las llamadas en paralelo toman cada una su turno.",
          en: "A call that has to wait suspends the run like sleep(), without using compute; parallel calls each take their own slot.",
          confirman: [0],
        },
        {
          es: "Está disponible desde la versión 5.8.0 del paquete workflow, como función experimental.",
          en: "It is available from version 5.8.0 of the workflow package, as an experimental feature.",
          confirman: [0],
        },
      ],
      fuentes: [
        {
          titulo: "Vercel changelog: Workflow SDK adds durable rate limits",
          url: "https://vercel.com/changelog/workflow-sdk-adds-durable-rate-limits",
          primaria: true,
          tipo: "primaria",
          interes: "Es la empresa que vende el producto.",
        },
      ],
      origen: "changelog de Vercel",
      lugar: {
        ciudad: "San Francisco",
        pais: "EE.UU.",
        lat: 37.77,
        lon: -122.42,
        motivo: "sede de Vercel",
      },
    },

    // f) Sam Thorne, Camden Art Centre
    {
      id: "camden-sam-thorne",
      kicker: "camden art centre · nombramiento",
      titulo: {
        es: "Sam Thorne, hoy al frente de Japan House London, será el director del Camden Art Centre desde marzo de 2027",
        en: "Sam Thorne, now head of Japan House London, will become director of Camden Art Centre in March 2027",
      },
      hechos: [
        {
          es: "El Camden Art Centre, en el norte de Londres, nombró director a Sam Thorne. Empieza en marzo de 2027 y reemplaza a Martin Clark, que pasa a dirigir Towner Eastbourne.",
          en: "Camden Art Centre in north London named Sam Thorne director. He starts in March 2027, succeeding Martin Clark, who is leaving to run Towner Eastbourne.",
          confirman: [0, 1],
        },
        {
          es: "Thorne es director general de Japan House London desde 2022; antes dirigió Nottingham Contemporary y fue director artístico de Tate St Ives entre 2014 y 2016.",
          en: "Thorne has been director general of Japan House London since 2022; before that he ran Nottingham Contemporary and was artistic director of Tate St Ives from 2014 to 2016.",
          confirman: [0, 1],
        },
        {
          es: "Arts Council England le recortó al centro un 36 % de su financiamiento base en 2023; según The Art Newspaper, ese aporte es hoy el 32 % de sus ingresos.",
          en: "Arts Council England cut the centre's core funding by 36% in 2023; according to The Art Newspaper, that grant is now 32% of its turnover.",
          confirman: [0],
        },
      ],
      fuentes: [
        {
          titulo: "The Art Newspaper: Sam Thorne to take on Camden Art Centre directorship",
          url: "https://www.theartnewspaper.com/2026/12/08/sam-thorne-to-take-on-camden-art-centre-directorship",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "ArtReview: Sam Thorne appointed director of Camden Art Centre",
          url: "https://artreview.com/news-sam-thorne-appointed-director-of-camden-art-centre/",
          primaria: false,
          tipo: "medio",
        },
      ],
      origen: "The Art Newspaper y ArtReview",
      lugar: { ...LONDRES, motivo: "sede del Camden Art Centre" },
    },

    // g) Valor global del copyright musical
    {
      id: "valor-copyright-musica",
      kicker: "will page · derechos musicales",
      titulo: {
        es: "El valor global del copyright musical llegó a 51.100 millones de dólares en 2025, un 7,6 % más que en 2024, según el informe anual de Will Page",
        en: "The global value of music copyright reached $51.1bn in 2025, up 7.6% from 2024, according to Will Page's annual report",
      },
      hechos: [
        {
          es: "El informe “Global Value of Music Copyright” de Will Page calcula 51.100 millones de dólares para 2025, con una suba de 7,6 %; para 2024 había informado 5,2 %.",
          en: "Will Page's “Global Value of Music Copyright” report puts 2025 at $51.1bn, up 7.6%; for 2024 he had reported 5.2%.",
          confirman: [0, 1, 2],
        },
        {
          es: "Los sellos suman 31.040 millones (61 %), las sociedades de gestión de autores 15.890 millones y los editores en forma directa 4.190 millones. La baja de los editores se explica en parte porque la MLC de EE.UU. pasó a contarse como sociedad de gestión.",
          en: "Labels account for $31.04bn (61%), songwriter collecting societies $15.89bn and publishers' direct income $4.19bn. The publishers' drop is partly because the US MLC is now counted as a collecting society.",
          confirman: [0, 1],
        },
        {
          es: "El informe ubica al copyright musical en el triple de la taquilla global de cine (16.400 millones mayoristas) y en cerca de un tercio de los videojuegos (151.200 millones).",
          en: "The report puts music copyright at three times global box office ($16.4bn wholesale) and about a third of games ($151.2bn).",
          confirman: [0, 1],
        },
      ],
      fuentes: [
        {
          titulo: "Pivotal Economics: Global Value of Music Copyright, 2026 Report",
          url: "https://pivotaleconomics.com/global-value-of-music-copyright-2026",
          primaria: true,
          tipo: "primaria",
          interes: "Informe propio de Will Page, ex economista jefe de Spotify y de PRS for Music.",
        },
        {
          titulo: "Music Ally: Global value of music copyright grew 7.6% to $51.1bn in 2025",
          url: "https://musically.com/2026/12/08/will-page-global-value-music-copyright-2025/",
          primaria: false,
          tipo: "medio",
        },
        {
          titulo: "Music Business Worldwide: Global value of music copyright hits $51.1B in 2025 as growth accelerates to 7.6%",
          url: "https://www.musicbusinessworldwide.com/global-value-of-music-copyright-hits-51-1b-in-2025-as-growth-accelerates-to-7-6-says-new-will-page-report/",
          primaria: false,
          tipo: "medio",
        },
      ],
      origen: "Music Business Worldwide",
      lugar: { ...LONDRES, motivo: "donde trabaja Will Page, autor del informe y fellow de la London School of Economics" },
    },
  ],

  inspiracion: [],

  correcciones: {
    es: [
      "Edición de prueba armada a mano el 8 de diciembre de 2026 para probar la portada. No pasó por el cronista, el curador ni la aprobación del equipo, y no tiene sección de inspiración.",
      "No se pudieron leer: la demanda del Times, el despacho de Reuters, Forbes, Rolling Stone, Artnet News, Artsy y Music Business Worldwide (de este último solo se usó el título). Lo que dicen no entró.",
      "La demanda del Times se presentó en San Francisco: la nota va en Nueva York por la sede del diario y marca San Francisco como segundo lugar.",
    ],
    en: [
      "Test edition put together by hand on December 8, 2026 to try out the front page. It did not go through the reporter, the curator or team approval, and has no inspiration section.",
      "Could not be read: the Times complaint, the Reuters report, Forbes, Rolling Stone, Artnet News, Artsy and Music Business Worldwide (only its headline was used). What they say was left out.",
      "The Times suit was filed in San Francisco: the story sits in New York because of the paper's headquarters and marks San Francisco as a second location.",
    ],
  },

  pendientes: [
    "Leer la demanda del NYT contra SpaceX Super Intelligence: monto pedido y versiones de Grok citadas.",
    "Respuesta de SpaceX a la demanda del NYT.",
    "Fecha exacta de apertura de la Bienal de Seúl 2027 y si abre convocatoria.",
    "Fechas de Sam Thorne en Nottingham Contemporary: The Art Newspaper dice 2015-2022; ArtReview, 2016-2022.",
    "Obituario completo de La Monte Young anunciado por la MELA Foundation.",
  ],
};

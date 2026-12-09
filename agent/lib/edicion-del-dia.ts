// La edición del día, armada por Claude (la redacción de agentes) con el criterio del diario: eligió las
// notas del radar y verificó cada dato en sus fuentes el 9 de diciembre de 2026. Se muestra en la
// portada mientras no haya ediciones aprobadas por el equipo en el archivo.
import type { Edicion } from "./schema";

export const EDICION_DEL_DIA: Edicion = {
  numero: 5,
  fecha: "2026-12-09",
  principal: [
    // a) Mark Leckey en el pabellón británico de Venecia 2028
    {
      id: "leckey-venecia-2028",
      kicker: "bienal de venecia · pabellón británico",
      titulo: {
        es: "Mark Leckey va a representar al Reino Unido en la Bienal de Arte de Venecia 2028",
        en: "Mark Leckey will represent the UK at the 2028 Venice Art Biennale",
      },
      resumen: {
        es: "El British Council anunció el 9 de diciembre en el ICA de Londres que Mark Leckey, ganador del Turner Prize 2008, va a hacer el pabellón británico de la 62.ª Bienal de Arte de Venecia, en 2028. Trabaja con video, sonido, performance e instalación, y dijo que la música va a tener un papel central en la muestra.",
        en: "On December 9, at the ICA in London, the British Council announced that Mark Leckey, winner of the 2008 Turner Prize, will make the British pavilion at the 62nd Venice Art Biennale in 2028. He works with video, sound, performance and installation, and said music will play a central role in the show.",
      },
      hechos: [
        {
          es: "El British Council, que encarga el pabellón británico, anunció el 9 de diciembre que Mark Leckey va a representar al Reino Unido en la 62.ª Bienal de Arte de Venecia, en 2028.",
          en: "The British Council, which commissions the British pavilion, announced on December 9 that Mark Leckey will represent the UK at the 62nd Venice Art Biennale in 2028.",
          confirman: [0, 1],
        },
        {
          es: "Leckey trabaja con video, sonido, performance e instalación. Ganó el Turner Prize en 2008 y se hizo conocido con Fiorucci Made Me Hardcore (1999), hecho con material encontrado de la escena de la música dance.",
          en: "Leckey works with video, sound, performance and installation. He won the Turner Prize in 2008 and became known for Fiorucci Made Me Hardcore (1999), made from found footage of the dance music scene.",
          confirman: [0],
        },
        {
          es: "Según The Art Newspaper, Leckey le dijo a The Guardian que la música va a tener un papel central en Venecia: primero piensa el sonido y eso define qué va en el espacio.",
          en: "According to The Art Newspaper, Leckey told The Guardian that music will play a central role in Venice: he thinks about the sound first, and that decides what goes in the space.",
          confirman: [1],
        },
        {
          es: "El Art Fund, que apoya el pabellón, va a financiar una gira de la obra por museos y galerías del Reino Unido después de Venecia.",
          en: "The Art Fund, which supports the pavilion, will fund a tour of the work to UK museums and galleries after Venice.",
          confirman: [1],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Es el pabellón de un artista que trabaja con **imagen en movimiento, sonido y cultura de club**, el mismo terreno que tocan muchos proyectos de dirección de arte y motion. Vale seguir cómo arma la muestra: dice que empieza por el sonido.",
        ],
        en: [
          "It is a pavilion by an artist who works with **moving image, sound and club culture**, the same ground many art direction and motion projects cover. Worth following how he builds the show: he says he starts with the sound.",
        ],
      },
      fuentes: [
        { titulo: "Wallpaper*: Mark Leckey will represent the UK at the Venice Art Biennale 2028", url: "https://www.wallpaper.com/art/mark-leckey-will-represent-the-uk-at-the-venice-art-biennale-2028", primaria: false, tipo: "medio" },
        { titulo: "The Art Newspaper: Mark Leckey to represent Britain at the 2028 Venice Biennale", url: "https://www.theartnewspaper.com/2026/12/09/mark-leckey-to-represent-britain-at-2028-venice-biennale", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "Dónde nació: Wallpaper* dice Liverpool y The Art Newspaper, Birkenhead. No leímos el comunicado del British Council.",
        en: "Where he was born: Wallpaper* says Liverpool and The Art Newspaper says Birkenhead. We did not read the British Council statement.",
      },
      origen: "Wallpaper* y The Art Newspaper el mismo día",
      cruce: false,
      lugar: { ciudad: "Londres", pais: "Reino Unido", lat: 51.51, lon: -0.13, motivo: "donde se anunció" },
      otros_lugares: [{ ciudad: "Venecia", pais: "Italia", lat: 45.44, lon: 12.32, motivo: "donde va a estar la muestra" }],
    },

    // b) Nigeria lanza su sistema de diseño
    {
      id: "nigeria-design-system",
      kicker: "nigeria · sistema de diseño · gobierno",
      titulo: {
        es: "Nigeria puso en línea un sistema de diseño nacional para los sitios de su gobierno",
        en: "Nigeria put a national design system for its government websites online",
      },
      resumen: {
        es: "El ministro de Comunicaciones, Innovación y Economía Digital de Nigeria, Bosun Tijani, anunció el 7 de diciembre que el Nigerian Design System está en línea. Reúne componentes, patrones y guías para los sitios, portales, apps y formularios del gobierno federal, con kits para WordPress y React.",
        en: "Nigeria's Minister of Communications, Innovation and Digital Economy, Bosun Tijani, announced on December 7 that the Nigerian Design System is live. It brings together components, patterns and guidance for federal government websites, portals, apps and forms, with WordPress and React kits.",
      },
      hechos: [
        {
          es: "Bosun Tijani, ministro de Comunicaciones, Innovación y Economía Digital, anunció el 7 de diciembre que el Nigerian Design System está en línea, para que los sitios del gobierno sean más simples de usar.",
          en: "Bosun Tijani, Minister of Communications, Innovation and Digital Economy, announced on December 7 that the Nigerian Design System is live, to make government websites simpler to use.",
          confirman: [0],
        },
        {
          es: "Les da a los ministerios, departamentos y agencias componentes, patrones y guías para sitios, portales, apps y formularios en línea. Tiene kits para WordPress y React.",
          en: "It gives ministries, departments and agencies components, patterns and guidance for websites, portals, apps and online forms. It has WordPress and React kits.",
          confirman: [1],
        },
        {
          es: "Las bases cubren color, tipografía, espaciado, íconos y el escudo nacional, y la bienvenida del sitio está en inglés, hausa, yoruba e igbo. La documentación es pública en design.gov.ng.",
          en: "The foundations cover colour, typography, spacing, icons and the national coat of arms, and the site's welcome is in English, Hausa, Yoruba and Igbo. The documentation is public at design.gov.ng.",
          confirman: [1],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Es **un país entero adoptando un sistema de diseño público**, como el GOV.UK del Reino Unido. Sirve de referencia para proyectos de gobierno y de servicios públicos: cómo se documentan los componentes y cómo se reparte para WordPress y React.",
        ],
        en: [
          "It is **a whole country adopting a public design system**, like the UK's GOV.UK. It is a reference for government and public service projects: how the components are documented and how it ships for WordPress and React.",
        ],
      },
      fuentes: [
        { titulo: "Bosun Tijani en X: The Nigerian Design System is live", url: "https://x.com/bosuntijani/status/2130003742132994431", primaria: true, tipo: "redes", interes: "Es el ministro que lo anuncia." },
        { titulo: "Nigerian Design System", url: "https://design.gov.ng", primaria: true, tipo: "primaria" },
      ],
      sin_verificar: {
        es: "Quién lo diseñó y desde cuándo es obligatorio para los sitios del gobierno: no lo encontramos.",
        en: "Who designed it and when it becomes mandatory for government sites: we did not find it.",
      },
      origen: "La red del estudio en X",
      cruce: false,
      lugar: { ciudad: "Abuya", pais: "Nigeria", lat: 9.08, lon: 7.4, motivo: "sede del gobierno federal" },
      otros_lugares: [],
    },

    // c) Anthropic prohíbe usar Claude para romper cifrado
    {
      id: "anthropic-criptografia",
      kicker: "anthropic · claude · criptografía",
      titulo: {
        es: "Anthropic prohibió usar Claude para buscar formas nuevas de romper el cifrado que protege internet",
        en: "Anthropic banned using Claude to find new ways to break the encryption that protects the internet",
      },
      resumen: {
        es: "Desde el 8 de diciembre, la política de uso de Anthropic prohíbe usar Claude para desarrollar métodos nuevos o mejores para romper la criptografía de uso común. Llega después de que la NSA pidiera pasar ya a la criptografía poscuántica, y vale para todos los clientes.",
        en: "Since December 8, Anthropic's usage policy bans using Claude to develop new or better methods to break widely used cryptography. It comes after the NSA called for an immediate move to post-quantum cryptography, and it applies to every customer.",
      },
      hechos: [
        {
          es: "Desde el 8 de diciembre, la política de uso de Anthropic prohíbe usar Claude para desarrollar métodos nuevos o mejores para romper la criptografía de uso común, o para resolver los problemas matemáticos en los que se apoya su seguridad.",
          en: "Since December 8, Anthropic's usage policy bans using Claude to develop new or better methods to break widely used cryptography, or to solve the mathematical problems its security relies on.",
          confirman: [0, 1],
        },
        {
          es: "Abarca los algoritmos de hoy, sus reemplazos poscuánticos y el diseño de protocolos de comunicación seguros. Se aplica a Claude Opus 5.5, Fable 5.2 y Mythos 5.2, y a todos los clientes, incluso los del programa de verificación para ciberseguridad.",
          en: "It covers today's algorithms, their post-quantum replacements and the design of secure communication protocols. It applies to Claude Opus 5.5, Fable 5.2 and Mythos 5.2, and to every customer, including those in the cyber verification program.",
          confirman: [0, 1],
        },
        {
          es: "No prohíbe aprender o enseñar trabajos publicados, usar o implementar cifrado en una app, diseñar esquemas nuevos ni buscar errores en código criptográfico. Anthropic admite que puede bloquear algo de trabajo permitido y que va a ajustar los filtros.",
          en: "It does not ban learning or teaching published work, using or implementing encryption in an app, designing new schemes or finding bugs in cryptographic code. Anthropic admits it may block some allowed work and says it will refine the safeguards.",
          confirman: [0, 1],
        },
        {
          es: "Llega después de que la NSA pidiera pasar ya a la criptografía poscuántica, y de que Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI y Oracle firmaran un apoyo conjunto a esa recomendación.",
          en: "It follows the NSA's call to move to post-quantum cryptography right away, and a joint statement by Amazon, Anthropic, Apple, Cloudflare, Google, Meta, Microsoft, OpenAI and Oracle backing that recommendation.",
          confirman: [1],
        },
        {
          es: "OpenAI y Anthropic habían dicho que sus modelos sin lanzar encontraron fallas en sistemas criptográficos actuales, y que no son una amenaza inmediata.",
          en: "OpenAI and Anthropic had said their unreleased models found flaws in current cryptographic systems, and that they are not an immediate threat.",
          confirman: [0],
        },
      ],
      contraste: [],
      para_mthd: {
        es: [
          "Para el día a día del estudio no cambia nada: **usar cifrado en un producto sigue permitido**. Es una señal de que las empresas de IA empiezan a cerrar usos enteros, y conviene saber qué pedidos puede rechazar el modelo.",
        ],
        en: [
          "Nothing changes in the studio's daily work: **using encryption in a product is still allowed**. It signals that AI companies are starting to close off whole uses, and it helps to know which requests the model may refuse.",
        ],
      },
      fuentes: [
        { titulo: "The Verge: Anthropic blocks Claude from cybersecurity research that could crack encryption", url: "https://www.theverge.com/ai-artificial-intelligence/1052360/anthropic-claude-cryptography-encryption-research", primaria: false, tipo: "medio" },
        { titulo: "The Register: Anthropic forbids Claude from being used to conjure hostile math", url: "https://www.theregister.com/ai-and-ml/2026/12/08/anthropic-forbids-claude-from-being-used-to-conjure-hostile-math/5315434", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "No encontramos el anuncio en el sitio de Anthropic: los datos salen de The Verge y The Register, que lo citan.",
        en: "We did not find the announcement on Anthropic's site: the facts come from The Verge and The Register, which quote it.",
      },
      origen: "The Verge, The Register y The Block",
      cruce: false,
      lugar: { ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42, motivo: "sede de Anthropic" },
      otros_lugares: [],
    },

    // d) Vevo cierra
    {
      id: "vevo-cierra",
      kicker: "vevo · videoclips · música",
      titulo: {
        es: "Vevo, la plataforma de videoclips de Universal y Sony, cierra después de 17 años",
        en: "Vevo, Universal and Sony's music video platform, is shutting down after 17 years",
      },
      resumen: {
        es: "Vevo anunció el 8 de diciembre que deja de operar en el primer trimestre de 2027; Pitchfork da como fecha el 30 de marzo. Los videoclips siguen en los canales oficiales de cada artista en YouTube.",
        en: "Vevo announced on December 8 that it will stop operating in the first quarter of 2027; Pitchfork gives March 30 as the date. The music videos stay on each artist's official YouTube channel.",
      },
      hechos: [
        {
          es: "Vevo anunció el 8 de diciembre que cierra: la transición de ventas y de video se hace por etapas durante el primer trimestre de 2027. Pitchfork da como fecha de cierre el 30 de marzo.",
          en: "Vevo announced on December 8 that it is shutting down: sales and video operations move in phases through the first quarter of 2027. Pitchfork gives March 30 as the closing date.",
          confirman: [0, 1],
        },
        {
          es: "Los videoclips de los artistas siguen disponibles en sus canales oficiales de YouTube, y Sony Music y Universal Music Group van a acompañar la transición.",
          en: "Artists' music videos remain available on their official YouTube channels, and Sony Music and Universal Music Group will support the transition.",
          confirman: [0, 1],
        },
        {
          es: "Universal Music Group y Sony Music fundaron Vevo en 2009 para distribuir los videoclips de las discográficas grandes. TechCrunch suma a Google entre los socios.",
          en: "Universal Music Group and Sony Music founded Vevo in 2009 to distribute the major labels' music videos. TechCrunch adds Google as a partner.",
          confirman: [0, 1],
        },
      ],
      contraste: [
        {
          es: "Pitchfork dice que Vevo la fundaron Universal y Sony; TechCrunch la describe como una empresa conjunta de Universal, Sony y Google.",
          en: "Pitchfork says Vevo was founded by Universal and Sony; TechCrunch describes it as a joint venture of Universal, Sony and Google.",
        },
      ],
      para_mthd: {
        es: [
          "Se cierra el canal que durante 17 años fue **la vidriera del videoclip de las discográficas grandes**. Los videos quedan en YouTube, en los canales de cada artista: ahí se juega ahora la dirección de arte de la música.",
        ],
        en: [
          "The channel that for 17 years was **the major labels' music video showcase** is closing. The videos stay on YouTube, on each artist's channel: that is now where music art direction plays out.",
        ],
      },
      fuentes: [
        { titulo: "Pitchfork: Vevo Is Shutting Down After 17 Years", url: "https://pitchfork.com/story/vevo-is-shutting-down-after-17-years/", primaria: false, tipo: "medio" },
        { titulo: "TechCrunch: Vevo is shutting down in 2027", url: "https://techcrunch.com/2026/12/08/vevo-is-shutting-down-in-2027/", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "Cuántas personas trabajan en Vevo y qué pasa con ellas: el comunicado no lo dice.",
        en: "How many people work at Vevo and what happens to them: the statement does not say.",
      },
      origen: "Pitchfork y TechCrunch el mismo día",
      cruce: false,
      lugar: { ciudad: "Nueva York", pais: "EE.UU.", lat: 40.71, lon: -74.01, motivo: "sede de Vevo" },
      otros_lugares: [],
    },
  ],

  breves: [
    // Mottu: unicornio brasileño con Uber
    {
      id: "mottu-uber",
      kicker: "mottu · uber · startups",
      titulo: {
        es: "Uber invirtió en Mottu, la startup brasileña de alquiler de motos, que pasa a valer 1.200 millones de dólares",
        en: "Uber invested in Mottu, the Brazilian motorcycle rental startup, which is now valued at $1.2 billion",
      },
      hechos: [
        {
          es: "Mottu levantó 125 millones de dólares en una ronda que encabezó Uber, con Baillie Gifford y Valor Capital Group. Queda valuada en 1.200 millones, más del doble que en 2023, y es el unicornio más nuevo de Brasil.",
          en: "Mottu raised $125 million in a round led by Uber, with Baillie Gifford and Valor Capital Group. It is now valued at $1.2 billion, more than double its 2023 valuation, and is Brazil's newest unicorn.",
          confirman: [0],
        },
        {
          es: "Uber firmó además un acuerdo para que sus conductores y repartidores en Brasil y México alquilen alguna de las unas 250.000 motos de Mottu. La empresa la fundó Rubens Zanelatto en 2020, en San Pablo, con 50 motos.",
          en: "Uber also signed a deal so its drivers and couriers in Brazil and Mexico can rent from Mottu's fleet of about 250,000 motorcycles. Rubens Zanelatto founded the company in 2020 in São Paulo with 50 motorcycles.",
          confirman: [0],
        },
      ],
      fuentes: [
        { titulo: "TechCrunch: Uber backs Brazil's newest unicorn Mottu in $125M deal", url: "https://techcrunch.com/2026/12/08/uber-backs-brazils-newest-unicorn-mottu-in-125m-deal/", primaria: false, tipo: "medio" },
      ],
      origen: "TechCrunch",
      lugar: { ciudad: "San Pablo", pais: "Brasil", lat: -23.55, lon: -46.63, motivo: "sede de Mottu" },
    },
    // Spotify despide a 400 personas
    {
      id: "spotify-despidos",
      kicker: "spotify · reestructuración",
      titulo: {
        es: "Spotify despide a 400 personas, cerca del 5% de su plantilla, y reorganiza su conducción",
        en: "Spotify lays off 400 people, about 5% of its staff, and reorganizes its leadership",
      },
      hechos: [
        {
          es: "Spotify anunció el 9 de diciembre que despide a 400 personas, cerca del 5% de su plantilla, en áreas como Plataforma, Experiencia, Suscripciones y Publicidad. Los cambios en sus operaciones internacionales pueden tocar 250 puestos más el año que viene.",
          en: "Spotify announced on December 9 that it is laying off 400 people, about 5% of its staff, in areas including Platform, Experience, Subscriptions and Advertising. Changes to its international operations may affect 250 more roles next year.",
          confirman: [0],
        },
        {
          es: "Cierra su oficina en los Países Bajos, achica ingeniería en Alemania y concentra equipos en Estocolmo, Londres, San Pablo, Nueva York, Singapur y Los Ángeles.",
          en: "It is closing its office in the Netherlands, cutting engineering in Germany and concentrating teams in Stockholm, London, São Paulo, New York, Singapore and Los Angeles.",
          confirman: [0],
        },
      ],
      fuentes: [
        { titulo: "TechCrunch: Spotify lays off 400 people as part of broad restructuring exercise", url: "https://techcrunch.com/2026/12/09/spotify-lays-off-400-people-as-part-of-broad-restructuring-exercise/", primaria: false, tipo: "medio" },
      ],
      origen: "TechCrunch",
      lugar: { ciudad: "Estocolmo", pais: "Suecia", lat: 59.33, lon: 18.07, motivo: "sede de Spotify" },
    },
  ],

  inspiracion: [],

  correcciones: {
    es: [
      "La armó Claude, el agente que hace la redacción, el 9 de diciembre de 2026: eligió las notas del radar con el criterio del diario y verificó cada dato en sus fuentes.",
      "No entró el logo nuevo de Renault que circuló en X: no encontramos un anuncio de Renault ni de Landor de diciembre de 2026, y el logo que Landor hizo para Renault es de 2021.",
      "No entraron el video de la ceremonia del Pritzker, porque la ceremonia fue en mayo, ni el rumor de un robot de Apple para el hogar.",
    ],
    en: [
      "Put together by Claude, the agent that runs the newsroom, on December 9, 2026: it picked the stories from the radar with the paper's criteria and checked every fact against its sources.",
      "Renault's new logo, which circulated on X, did not make it: we found no December 2026 announcement from Renault or Landor, and the logo Landor made for Renault dates from 2021.",
      "The Pritzker ceremony video did not make it, because the ceremony was in May, and neither did the rumour of an Apple home robot.",
    ],
  },

  pendientes: [
    "Comunicado del British Council sobre Leckey: lugar de nacimiento y curaduría del pabellón.",
    "Anuncio de Anthropic sobre la política de criptografía, en su propio sitio.",
    "Quién diseñó el Nigerian Design System y desde cuándo es obligatorio.",
    "Cuántas personas trabajan en Vevo y qué pasa con ellas.",
  ],
};

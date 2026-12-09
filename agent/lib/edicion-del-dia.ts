// La edición del día, armada por Claude (la redacción de agentes) con el criterio del diario: eligió las
// notas del radar y verificó cada dato en sus fuentes el 9 de diciembre de 2026. Se muestra en la
// portada mientras no haya ediciones aprobadas por el equipo en el archivo.
import type { Edicion } from "./schema";

const SAN_FRANCISCO = { ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42 };

export const EDICION_DEL_DIA: Edicion = {
  numero: 5,
  fecha: "2026-12-09",
  principal: [
    // a) Google lanza Nano Banana 3
    {
      id: "nano-banana-3",
      kicker: "google · nano banana 3 · imagen",
      titulo: {
        es: "Google lanzó Nano Banana 3, un modelo de imagen que separa la foto en capas editables y genera fondos transparentes",
        en: "Google launched Nano Banana 3, an image model that splits a picture into editable layers and makes transparent backgrounds",
      },
      resumen: {
        es: "Google presentó el 8 de diciembre Nano Banana 3, su nuevo modelo de imagen. Reconoce cada objeto de la escena para editarlo sin tocar el resto, separa la imagen en capas, hace fondos transparentes y exporta SVG. Llega a Gemini, a la API y también a Adobe y Figma.",
        en: "On December 8 Google introduced Nano Banana 3, its new image model. It recognizes each object in a scene so it can be edited without touching the rest, splits the image into layers, makes transparent backgrounds and exports SVG. It is coming to Gemini, the API, and also to Adobe and Figma.",
      },
      hechos: [
        {
          es: "Nano Banana 3 reconoce los objetos de una imagen y deja elegir y editar cualquiera con un toque, un dibujo o un pedido, sin alterar el resto de la escena. También cambia colores con códigos hex exactos y reemplaza textos sin romper el layout.",
          en: "Nano Banana 3 recognizes the objects in an image and lets you pick and edit any of them with a tap, a sketch or a prompt, without altering the rest of the scene. It also recolors with exact hex codes and swaps text without breaking the layout.",
          confirman: [0, 1],
        },
        {
          es: "Separa una imagen en capas editables y hace fondos transparentes. Según TechCrunch, también recorta sujetos como íconos o stickers y exporta archivos SVG.",
          en: "It splits an image into editable layers and makes transparent backgrounds. According to TechCrunch, it also cuts subjects out as icons or stickers and exports SVG files.",
          confirman: [0, 1],
        },
        {
          es: "Mantiene personajes, luz y composición entre una edición y la siguiente, y escala imágenes hasta 8K.",
          en: "It keeps characters, lighting and layout consistent from one edit to the next, and upscales images up to 8K.",
          confirman: [0],
        },
        {
          es: "Está en la app de Gemini, Google AI Studio, Google Flow y la API de Gemini, y según Google empieza a llegar desde el mismo día a Adobe y Figma. Vercel lo sumó a su AI Gateway.",
          en: "It is in the Gemini app, Google AI Studio, Google Flow and the Gemini API, and according to Google it starts rolling out the same day to Adobe and Figma. Vercel added it to its AI Gateway.",
          confirman: [0, 2],
        },
        {
          es: "Según Google, con los modelos Nano Banana ya se generaron más de 50.000 millones de imágenes. Todas las de Nano Banana 3 llevan la marca de agua SynthID.",
          en: "According to Google, more than 50 billion images have been generated with the Nano Banana models. Every Nano Banana 3 image carries the SynthID watermark.",
          confirman: [1],
        },
      ],
      involucrados: {
        es: [
          { nombre: "Google", rol: "lanzó el modelo" },
          { nombre: "Adobe", rol: "lo suma a sus productos, según Google" },
          { nombre: "Figma", rol: "lo suma a sus productos, según Google" },
          { nombre: "Vercel", rol: "lo sumó a su AI Gateway" },
        ],
        en: [
          { nombre: "Google", rol: "launched the model" },
          { nombre: "Adobe", rol: "is adding it to its products, per Google" },
          { nombre: "Figma", rol: "is adding it to its products, per Google" },
          { nombre: "Vercel", rol: "added it to its AI Gateway" },
        ],
      },
      contraste: [],
      para_mthd: {
        es: [
          "Es el paso de **generar una imagen a editarla como un archivo de diseño**: capas, transparencias, hex exactos y SVG. Que llegue dentro de Figma y Adobe lo mete en el flujo de trabajo del estudio, no en una herramienta aparte.",
        ],
        en: [
          "It is the move from **generating an image to editing it like a design file**: layers, transparency, exact hex codes and SVG. Coming inside Figma and Adobe puts it in the studio's workflow, not in a separate tool.",
        ],
      },
      fuentes: [
        { titulo: "Google: Nano Banana 3 brings precise creative control to your images", url: "https://blog.google/innovation-and-ai/models-and-research/gemini-models/nano-banana-3/", primaria: true, tipo: "primaria", interes: "Es la empresa que lo lanza." },
        { titulo: "TechCrunch: Google's Nano Banana 3 adds layers to take on pro image editing", url: "https://techcrunch.com/2026/12/08/googles-new-image-model-nano-banana-3-brings-non-destructive-editing-chops-with-support-for-layers/", primaria: false, tipo: "medio" },
        { titulo: "Vercel: Gemini Nano Banana 3 now available on AI Gateway", url: "https://vercel.com/changelog/gemini-nano-banana-3-now-available-on-ai-gateway", primaria: true, tipo: "primaria" },
        { titulo: "Ars Technica: Google unveils Nano Banana 3 image model supporting transparency and layers", url: "https://arstechnica.com/ai/2026/12/google-unveils-nano-banana-3-image-model-supporting-transparency-and-layers/", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "En qué productos y planes de Figma y Adobe aparece: no leímos los anuncios de Figma ni de Adobe. Ars Technica no se pudo leer.",
        en: "Which Figma and Adobe products and plans get it: we did not read Figma's or Adobe's announcements. Ars Technica could not be read.",
      },
      origen: "El blog de Google, TechCrunch, Ars Technica y el changelog de Vercel el mismo día",
      cruce: false,
      lugar: { ciudad: "Mountain View", pais: "EE.UU.", lat: 37.39, lon: -122.08, motivo: "sede de Google" },
      otros_lugares: [],
    },

    // b) Nothing lanza Ear (note)
    {
      id: "nothing-ear-note",
      kicker: "nothing · ear (note) · diseño de producto",
      titulo: {
        es: "Nothing lanzó su primer producto de IA: auriculares de 199 dólares que graban y transcriben reuniones, con un estuche que se inspira en el Walkman",
        en: "Nothing launched its first AI product: $199 earbuds that record and transcribe meetings, with a case inspired by the Walkman",
      },
      resumen: {
        es: "Nothing presentó el 8 de diciembre los Ear (note), auriculares de 199 dólares que graban, transcriben y resumen reuniones con su app nueva, Essential. El estuche de aluminio graba solo, sin el teléfono, y su diseño toma el brutalismo y los botones del Walkman.",
        en: "On December 8 Nothing introduced the Ear (note), $199 earbuds that record, transcribe and summarize meetings with its new Essential app. The aluminium case records on its own, without the phone, and its design draws on brutalism and the Walkman's buttons.",
      },
      hechos: [
        {
          es: "Ear (note) es el primer producto de IA de Nothing: auriculares de 199 dólares que graban conversaciones y, con la app Essential, las transcriben, las resumen, las traducen y sacan las tareas pendientes.",
          en: "Ear (note) is Nothing's first AI product: $199 earbuds that record conversations and, with the Essential app, transcribe, summarize and translate them and pull out action items.",
          confirman: [0, 1],
        },
        {
          es: "El estuche, que Nothing llama Super Mic, funciona como grabadora de mesa sin el teléfono y capta audio hasta a 5 metros. También sirve de micrófono externo para llamadas y video.",
          en: "The case, which Nothing calls Super Mic, works as a tabletop recorder without the phone and picks up audio from up to 5 meters away. It also works as an external mic for calls and video.",
          confirman: [0, 1],
        },
        {
          es: "Es un diseño nuevo: aluminio mecanizado de cantos rectos que según Nothing remite al brutalismo, y botones de grabar y hablar tomados del Walkman. Deja la carcasa transparente de la marca y solo muestra los auriculares por dos ventanas.",
          en: "It is a new design: square-edged machined aluminium that Nothing says nods to brutalism, and record and talk buttons taken from the Walkman. It drops the brand's transparent casing and only shows the earbuds through two windows.",
          confirman: [0, 1],
        },
        {
          es: "La app Essential funciona en iOS, Android y Mac, y las notas se ven en la web. Una luz en el estuche avisa cuando se está grabando.",
          en: "The Essential app runs on iOS, Android and Mac, and notes are available on the web. A light on the case shows when it is recording.",
          confirman: [1],
        },
      ],
      involucrados: {
        es: [{ nombre: "Nothing", rol: "fabrica los auriculares y la app Essential" }],
        en: [{ nombre: "Nothing", rol: "makes the earbuds and the Essential app" }],
      },
      contraste: [],
      para_mthd: {
        es: [
          "Es **una marca que hizo del diseño su diferencial cambiando su propio lenguaje**: deja la transparencia por aluminio y referencias al Walkman. Un caso para mirar cómo se lleva un objeto de IA a una forma que ya existe en vez de inventar un aparato nuevo.",
        ],
        en: [
          "It is **a brand that made design its edge changing its own language**: it trades transparency for aluminium and Walkman references. A case to study in fitting an AI object into an existing form instead of inventing a new gadget.",
        ],
      },
      fuentes: [
        { titulo: "Dezeen: Brutalism and the Walkman inform design of Nothing's first AI product", url: "https://www.dezeen.com/2026/12/09/nothing-ai-ear-note-earbuds-brutalism-walkman/", primaria: false, tipo: "medio" },
        { titulo: "TechCrunch: Nothing's $199 notetaking earbuds are the company's first bet at AI productivity", url: "https://techcrunch.com/2026/12/08/nothings-199-notetaking-earbuds-are-the-companys-first-bet-at-ai-productivity/", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "Fecha de venta y países: no la leímos en las notas.",
        en: "Release date and countries: we did not find them in the reports.",
      },
      origen: "Dezeen y TechCrunch",
      cruce: false,
      lugar: { ciudad: "Londres", pais: "Reino Unido", lat: 51.51, lon: -0.13, motivo: "sede de Nothing" },
      otros_lugares: [],
    },

    // c) Spotify reestructura
    {
      id: "spotify-despidos",
      kicker: "spotify · reestructuración",
      titulo: {
        es: "Spotify despide a 400 personas, cerca del 5% de su plantilla, y concentra sus equipos en seis ciudades",
        en: "Spotify lays off 400 people, about 5% of its staff, and concentrates its teams in six cities",
      },
      resumen: {
        es: "Spotify anunció el 9 de diciembre que despide a 400 personas, reorganiza su conducción y cierra su oficina en los Países Bajos. Sus dos CEO dicen que la industria vive su cambio más grande desde la piratería y el paso al celular.",
        en: "On December 9 Spotify announced it is laying off 400 people, reorganizing its leadership and closing its office in the Netherlands. Its two CEOs say the industry is going through its biggest shift since piracy and the move to mobile.",
      },
      hechos: [
        {
          es: "Spotify despide a 400 personas, cerca del 5% de su plantilla, en áreas como Plataforma, Experiencia, Suscripciones y Publicidad. Los cambios en sus operaciones internacionales pueden tocar 250 puestos más el año que viene.",
          en: "Spotify is laying off 400 people, about 5% of its staff, in areas including Platform, Experience, Subscriptions and Advertising. Changes to its international operations may affect 250 more roles next year.",
          confirman: [0],
        },
        {
          es: "Cierra su oficina en los Países Bajos, achica ingeniería en Alemania y concentra equipos en Estocolmo, Londres, San Pablo, Nueva York, Singapur y Los Ángeles. También cambia su política de trabajo remoto.",
          en: "It is closing its Netherlands office, cutting engineering in Germany and concentrating teams in Stockholm, London, São Paulo, New York, Singapore and Los Angeles. It is also changing its remote work policy.",
          confirman: [0],
        },
        {
          es: "Los dos CEO, Alex Norström y Gustav Söderström, escribieron que la industria vive su cambio más grande desde la piratería y el paso al celular. No nombraron a la IA en el anuncio.",
          en: "Co-CEOs Alex Norström and Gustav Söderström wrote that the industry is going through its biggest shift since piracy and the move to mobile. They did not mention AI in the announcement.",
          confirman: [0],
        },
      ],
      involucrados: {
        es: [
          { nombre: "Spotify", rol: "despide a 400 personas y reorganiza sus oficinas" },
          { nombre: "Alex Norström", rol: "co-CEO de Spotify" },
          { nombre: "Gustav Söderström", rol: "co-CEO de Spotify" },
        ],
        en: [
          { nombre: "Spotify", rol: "is laying off 400 people and reorganizing its offices" },
          { nombre: "Alex Norström", rol: "co-CEO of Spotify" },
          { nombre: "Gustav Söderström", rol: "co-CEO of Spotify" },
        ],
      },
      contraste: [],
      para_mthd: {
        es: [
          "Spotify se está acomodando para que **la gente lo use desde agentes de IA** y no solo desde su app. Para quien diseña producto, es una señal de hacia dónde se mueve la interfaz de las plataformas grandes.",
        ],
        en: [
          "Spotify is positioning itself so **people use it from AI agents**, not only from its app. For product designers, it signals where the big platforms' interface is heading.",
        ],
      },
      fuentes: [
        { titulo: "TechCrunch: Spotify lays off 400 people as part of broad restructuring exercise", url: "https://techcrunch.com/2026/12/09/spotify-lays-off-400-people-as-part-of-broad-restructuring-exercise/", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "No leímos el posteo de Spotify: los datos salen de TechCrunch, que lo cita.",
        en: "We did not read Spotify's post: the facts come from TechCrunch, which quotes it.",
      },
      origen: "TechCrunch",
      cruce: false,
      lugar: { ciudad: "Estocolmo", pais: "Suecia", lat: 59.33, lon: 18.07, motivo: "sede de Spotify" },
      otros_lugares: [],
    },

    // d) Mottu, unicornio brasileño con Uber
    {
      id: "mottu-uber",
      kicker: "mottu · uber · startups",
      titulo: {
        es: "Uber invirtió en Mottu, la startup brasileña de alquiler de motos, que pasa a valer 1.200 millones de dólares",
        en: "Uber invested in Mottu, the Brazilian motorcycle rental startup, which is now valued at $1.2 billion",
      },
      resumen: {
        es: "Mottu levantó 125 millones de dólares en una ronda que encabezó Uber y se convirtió en el unicornio más nuevo de Brasil. Uber firmó además un acuerdo para que sus conductores y repartidores de Brasil y México alquilen sus motos.",
        en: "Mottu raised $125 million in a round led by Uber and became Brazil's newest unicorn. Uber also signed a deal so its drivers and couriers in Brazil and Mexico can rent its motorcycles.",
      },
      hechos: [
        {
          es: "Mottu levantó 125 millones de dólares en una ronda que encabezó Uber, con Baillie Gifford y Valor Capital Group. Queda valuada en 1.200 millones, más del doble que en 2023.",
          en: "Mottu raised $125 million in a round led by Uber, with Baillie Gifford and Valor Capital Group. It is now valued at $1.2 billion, more than double its 2023 valuation.",
          confirman: [0],
        },
        {
          es: "Uber firmó un acuerdo para que sus conductores y repartidores de Brasil y México alquilen alguna de las unas 250.000 motos de Mottu, sin pagar el vehículo por adelantado. Para mototaxis, el acuerdo es exclusivo.",
          en: "Uber signed a deal so its drivers and couriers in Brazil and Mexico can rent from Mottu's roughly 250,000 motorcycles without paying for the vehicle up front. For motorcycle taxis, the deal is exclusive.",
          confirman: [0],
        },
        {
          es: "Rubens Zanelatto fundó Mottu en 2020, en San Pablo, con 50 motos en un garaje. La empresa dice que estudia otros países además de Brasil y México.",
          en: "Rubens Zanelatto founded Mottu in 2020 in São Paulo with 50 motorcycles in a garage. The company says it is studying other countries beyond Brazil and Mexico.",
          confirman: [0],
        },
      ],
      involucrados: {
        es: [
          { nombre: "Mottu", rol: "startup brasileña de alquiler de motos" },
          { nombre: "Uber", rol: "encabezó la ronda y firmó el acuerdo de alquiler" },
          { nombre: "Baillie Gifford", rol: "invirtió en la ronda" },
          { nombre: "Valor Capital Group", rol: "invirtió en la ronda" },
          { nombre: "Rubens Zanelatto", rol: "fundó Mottu en 2020" },
        ],
        en: [
          { nombre: "Mottu", rol: "Brazilian motorcycle rental startup" },
          { nombre: "Uber", rol: "led the round and signed the rental deal" },
          { nombre: "Baillie Gifford", rol: "invested in the round" },
          { nombre: "Valor Capital Group", rol: "invested in the round" },
          { nombre: "Rubens Zanelatto", rol: "founded Mottu in 2020" },
        ],
      },
      contraste: [],
      para_mthd: {
        es: [
          "Es **un unicornio de la región que crece sobre una plataforma global** en vez de competirle. Uber prefiere asociarse con operadores locales antes que armar su propia flota.",
        ],
        en: [
          "It is **a regional unicorn growing on top of a global platform** instead of competing with it. Uber prefers partnering with local operators to building its own fleet.",
        ],
      },
      fuentes: [
        { titulo: "TechCrunch: Uber backs Brazil's newest unicorn Mottu in $125M deal", url: "https://techcrunch.com/2026/12/08/uber-backs-brazils-newest-unicorn-mottu-in-125m-deal/", primaria: false, tipo: "medio" },
      ],
      sin_verificar: {
        es: "Cuánto dura la exclusividad con Uber y qué países siguen: Mottu no lo dijo.",
        en: "How long the Uber exclusivity lasts and which countries are next: Mottu did not say.",
      },
      origen: "TechCrunch",
      cruce: false,
      lugar: { ciudad: "San Pablo", pais: "Brasil", lat: -23.55, lon: -46.63, motivo: "sede de Mottu" },
      otros_lugares: [{ ciudad: "Ciudad de México", pais: "México", lat: 19.43, lon: -99.13, motivo: "el otro mercado del acuerdo" }],
    },
  ],

  breves: [
    // v0 CMS
    {
      id: "v0-cms",
      kicker: "vercel · v0 · cms",
      titulo: {
        es: "v0, la herramienta de Vercel para hacer sitios con IA, sumó un CMS en beta que guarda el contenido como Markdown en el repo",
        en: "v0, Vercel's AI site builder, added a CMS in beta that saves content as Markdown in the repo",
      },
      hechos: [
        {
          es: "Desde el 8 de diciembre, v0 tiene un CMS en beta: una pestaña al lado de la vista previa para editar posteos, productos y artículos sin código. El contenido se guarda como Markdown en el repositorio y se commitea en cada guardado.",
          en: "Since December 8, v0 has a CMS in beta: a tab next to the preview to edit posts, products and articles without code. Content is saved as Markdown in the repository and committed on every save.",
          confirman: [0],
        },
      ],
      fuentes: [
        { titulo: "v0 en X: v0 CMS is now in beta", url: "https://x.com/v0/status/2130276389123428529", primaria: true, tipo: "redes", interes: "Es la cuenta oficial de v0." },
        { titulo: "v0: documentación del CMS", url: "https://v0.app/docs/cms", primaria: true, tipo: "primaria" },
      ],
      origen: "La cuenta de v0 en X",
      lugar: { ...SAN_FRANCISCO, motivo: "sede de Vercel" },
    },
    // Anthropic y la criptografía
    {
      id: "anthropic-criptografia",
      kicker: "anthropic · claude · criptografía",
      titulo: {
        es: "Anthropic prohibió usar Claude para buscar formas nuevas de romper el cifrado que protege internet",
        en: "Anthropic banned using Claude to find new ways to break the encryption that protects the internet",
      },
      hechos: [
        {
          es: "Desde el 8 de diciembre, la política de uso de Anthropic prohíbe usar Claude para desarrollar métodos nuevos o mejores para romper la criptografía de uso común. Vale para todos los clientes, incluso los del programa de verificación para ciberseguridad.",
          en: "Since December 8, Anthropic's usage policy bans using Claude to develop new or better methods to break widely used cryptography. It applies to every customer, including those in the cyber verification program.",
          confirman: [0, 1],
        },
        {
          es: "Sigue permitido usar o implementar cifrado en una app, enseñar trabajos publicados y buscar errores en código criptográfico. Llega después de que la NSA pidiera pasar ya a la criptografía poscuántica.",
          en: "Using or implementing encryption in an app, teaching published work and finding bugs in cryptographic code are still allowed. It follows the NSA's call to move to post-quantum cryptography right away.",
          confirman: [0, 1],
        },
      ],
      fuentes: [
        { titulo: "The Verge: Anthropic blocks Claude from cybersecurity research that could crack encryption", url: "https://www.theverge.com/ai-artificial-intelligence/1052360/anthropic-claude-cryptography-encryption-research", primaria: false, tipo: "medio" },
        { titulo: "The Register: Anthropic forbids Claude from being used to conjure hostile math", url: "https://www.theregister.com/ai-and-ml/2026/12/08/anthropic-forbids-claude-from-being-used-to-conjure-hostile-math/5315434", primaria: false, tipo: "medio" },
      ],
      origen: "The Verge y The Register",
      lugar: { ...SAN_FRANCISCO, motivo: "sede de Anthropic" },
    },
  ],

  inspiracion: [],

  correcciones: {
    es: [
      "La armó Claude, el agente que hace la redacción, el 9 de diciembre de 2026: eligió las notas del radar con el criterio del diario y verificó cada dato en sus fuentes.",
      "No entró el logo nuevo de Renault que circuló en X: no encontramos un anuncio de Renault ni de Landor de diciembre de 2026, y el logo que Landor hizo para Renault es de 2021.",
    ],
    en: [
      "Put together by Claude, the agent that runs the newsroom, on December 9, 2026: it picked the stories from the radar with the paper's criteria and checked every fact against its sources.",
      "Renault's new logo, which circulated on X, did not make it: we found no December 2026 announcement from Renault or Landor, and the logo Landor made for Renault dates from 2021.",
    ],
  },

  pendientes: [
    "En qué productos y planes de Figma y Adobe aparece Nano Banana 3.",
    "Fecha de venta y países de los Nothing Ear (note).",
    "El posteo de Spotify sobre los despidos, en su propio sitio.",
    "Anuncio de Anthropic sobre la política de criptografía, en su propio sitio.",
  ],
};

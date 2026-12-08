// Quién está detrás de cada medio. Cada dato tiene al menos un link que lo respalda (páginas leídas, no resultados de búsqueda).
// Lo que no se pudo verificar dice "no verificado". Investigado en diciembre de 2026; revisar cada tanto, los medios cambian de dueño.

export interface Dueno {
  dueno: string;
  tipo: "independiente" | "grupo de medios" | "empresa del sector" | "sin fines de lucro" | "comunidad" | "la empresa misma";
  financiamiento: string;
  interes: string;
  sede: string;
  fuentes: string[];
}

const empresa = (nombre: string, sede: string, fuente: string): Dueno => ({
  dueno: `${nombre} (la empresa)`,
  tipo: "la empresa misma",
  financiamiento: "",
  interes: "Fuente primaria: publica sobre sus propios productos.",
  sede,
  fuentes: [fuente],
});

export const DUENOS: Record<string, Dueno> = {
  "The Verge": {
    dueno: "PMX Global, de Penske Media Corporation (PMC), que compró las marcas de Vox Media en junio de 2026. De 2011 a 2026 fue de Vox Media.",
    tipo: "grupo de medios",
    financiamiento: "Publicidad y suscripción paga (muro de pago parcial desde diciembre de 2024).",
    interes: "PMC también es dueño de ARTnews.",
    sede: "Nueva York",
    fuentes: [
      "https://www.adweek.com/dealroom/penske-media-vox-media-brands-pmx/",
      "https://www.thewrap.com/industry-news/business/penske-media-corp-acquires-vox-media-digital-brands",
      "https://en.wikipedia.org/wiki/The_Verge",
    ],
  },
  "Rest of World": {
    dueno: "Rest of World Media, Inc., sin fines de lucro (501(c)(3)), fundada en 2019 por Sophie Schmidt.",
    tipo: "sin fines de lucro",
    financiamiento: "Principalmente la Schmidt Family Foundation; también Ford Foundation, Henry Luce Foundation y Luminate. Según Semafor (octubre de 2026), deja de publicar como medio independiente a fines de enero de 2027.",
    interes: "Su fundadora y principal financiadora es hija de Eric Schmidt, ex CEO de Google.",
    sede: "Nueva York",
    fuentes: [
      "https://restofworld.org/about/",
      "https://www.semafor.com/article/10/25/2026/rest-of-world-faces-prospect-of-shutting-down",
      "https://en.wikipedia.org/wiki/Rest_of_World",
    ],
  },
  Dezeen: {
    dueno: "JP/Politikens Hus, grupo de medios danés propiedad de dos fundaciones privadas. Lo compró en marzo de 2021.",
    tipo: "grupo de medios",
    financiamiento: "Dezeen Jobs, Dezeen Awards, Dezeen Showroom (productos) y Dezeen Studio (contenido de marca).",
    interes: "Vende espacio de producto y contenido de marca a las empresas del sector que cubre.",
    sede: "Londres",
    fuentes: ["https://www.dezeen.com/2021/03/09/dezeen-acquired-jp-politiken-media-group/", "https://en.wikipedia.org/wiki/Dezeen"],
  },
  designboom: {
    dueno: "DAAily Platforms, grupo dueño también de ArchDaily (ubicado bajo el grupo suizo NZZ). En 2026 vendió Architonic a SANDOW.",
    tipo: "grupo de medios",
    financiamiento: "no verificado (organiza concursos con empresas, según Wikipedia).",
    interes: "",
    sede: "Milán",
    fuentes: [
      "https://www.dezeen.com/2022/01/13/designboom-acquired-architonic-archdaily/",
      "https://www.bakermckenzie.com/en/newsroom/2026/01/daaily-sells-architonic",
      "https://en.wikipedia.org/wiki/Designboom",
    ],
  },
  "It's Nice That": {
    dueno: "Residence, red de compañías creativas de Los Ángeles fundada por el equipo de BUCK. El fondo Gemspring tiene una inversión no controlante desde 2025.",
    tipo: "grupo de medios",
    financiamiento: "Publicidad, colaboraciones con marcas, eventos y cuentas pagas.",
    interes: "Comparte red con estudios y agencias creativas (BUCK, Giant Ant) del mismo sector que cubre.",
    sede: "Londres",
    fuentes: [
      "https://www.itsnicethat.com/news/residence-announcement-creative-industry-061022",
      "https://www.prnewswire.com/news-releases/gemspring-invests-in-residence-a-premier-network-of-creative-companies-302479745.html",
    ],
  },
  Colossal: {
    dueno: "Christopher Jobson, fundador y editor (2010).",
    tipo: "independiente",
    financiamiento: "Membresías de lectores, publicidad y tienda online.",
    interes: "",
    sede: "Chicago",
    fuentes: ["https://www.thisiscolossal.com/about/", "https://en.wikipedia.org/wiki/Colossal_(blog)"],
  },
  Hyperallergic: {
    dueno: "Hrag Vartanian y Veken Gueyikian, cofundadores (2009).",
    tipo: "independiente",
    financiamiento: "Membresías y publicidad del mundo del arte; patrocinio fiscal de Investigative Reporters and Editors.",
    interes: "",
    sede: "Nueva York",
    fuentes: ["https://hyperallergic.com/about/", "https://en.wikipedia.org/wiki/Hyperallergic"],
  },
  ARTnews: {
    dueno: "Penske Media Corporation, que compró Art Media Holdings en 2018.",
    tipo: "grupo de medios",
    financiamiento: "no verificado",
    interes: "PMC también es dueño de The Verge desde 2026.",
    sede: "Nueva York",
    fuentes: ["https://en.wikipedia.org/wiki/ARTnews"],
  },
  CoinDesk: {
    dueno: "Bullish, exchange de cripto, que lo compró a Digital Currency Group en noviembre de 2023.",
    tipo: "empresa del sector",
    financiamiento: "no verificado en detalle; Bullish financia medios, eventos (Consensus) e índices.",
    interes: "Su dueño opera un exchange de cripto. En 2024 se reportó que Bullish ordenó retirar una nota sobre Justin Sun.",
    sede: "Nueva York",
    fuentes: [
      "https://www.bullish.com/us/news-insights/bullish-global-acquires-coindesk-from-digital-currency-group",
      "https://en.wikipedia.org/wiki/CoinDesk",
    ],
  },
  "The Defiant": {
    dueno: "Defiant Media Inc., fundada en 2019 por la periodista Camila Russo.",
    tipo: "independiente",
    financiamiento: "Ronda de 1,4 millones de dólares con fondos cripto (ParaFi, Mechanism, DeFiance, entre otros); publicidad, contenido patrocinado y membresía paga.",
    interes: "Entre sus inversores hay fondos cripto del sector que cubre.",
    sede: "no verificado",
    fuentes: [
      "https://thedefiant.io/news/defi/defiant-media-raises-1-4m-to-build-the-financial-information-platform-for-web3",
      "https://thedefiant.io/about",
    ],
  },
  Highsnobiety: {
    dueno: "Zalando, minorista online de moda, con participación mayoritaria desde 2022. Fundado en 2005 por David Fischer.",
    tipo: "empresa del sector",
    financiamiento: "Medio, agencia de marketing, líneas de ropa propias y tienda online.",
    interes: "Su accionista mayoritario vende moda, el sector que cubre.",
    sede: "Berlín",
    fuentes: [
      "https://fashionunited.com/news/business/zalando-acquires-majority-stake-in-high-snobiety/2022061348105",
      "https://en.wikipedia.org/wiki/Highsnobiety",
    ],
  },
  Hypebeast: {
    dueno: "Hypebeast Ltd., cotiza en Hong Kong (0150). Accionista controlante: CORE Capital Group, del que es director el fundador Kevin Ma.",
    tipo: "independiente",
    financiamiento: "Medios (Hypemedia), agencia creativa (Hypemaker) y comercio (HBX).",
    interes: "La misma empresa vende moda en HBX y hace trabajos de agencia para marcas.",
    sede: "Hong Kong",
    fuentes: ["https://en.wikipedia.org/wiki/Hypebeast_(company)", "https://hypebeast.com/board/kevin-ma"],
  },
  Codrops: {
    dueno: "no verificado (Manoela Ilic figura como su diseñadora y desarrolladora desde 2009).",
    tipo: "independiente",
    financiamiento: "Membresías en Patreon; sin muro de pago.",
    interes: "",
    sede: "no verificado",
    fuentes: ["https://tympanus.net/codrops/about/", "https://www.patreon.com/codrops"],
  },
  Sidebar: {
    dueno: "Lo mantiene Fabricio Teixeira (UX Collective); lo creó Sacha Greif.",
    tipo: "independiente",
    financiamiento: "Patrocinios, marcados como 'Sponsored'.",
    interes: "",
    sede: "no verificado",
    fuentes: ["https://sidebar.io/about"],
  },
  "Simon Willison": {
    dueno: "Simon Willison, programador independiente (cocreador de Django, creador de Datasette).",
    tipo: "independiente",
    financiamiento: "Patrocinios, GitHub Sponsors, EthicalAds, consultoría y un día por semana para Prime Radiant.",
    interes: "Recibe accesos anticipados, créditos de API e invitaciones de OpenAI, Anthropic, Google y Mistral, empresas sobre las que escribe.",
    sede: "no verificado",
    fuentes: ["https://simonwillison.net/about/"],
  },
  "Hacker News": {
    dueno: "Y Combinator, aceleradora y fondo de capital de riesgo.",
    tipo: "empresa del sector",
    financiamiento: "no verificado (proyecto de Y Combinator).",
    interes: "Lo opera un fondo que invierte en las startups que aparecen en el sitio.",
    sede: "San Francisco",
    fuentes: ["https://en.wikipedia.org/wiki/Hacker_News"],
  },
  TechCrunch: {
    dueno: "Regent, firma de inversión de Los Ángeles. Yahoo se lo vendió en marzo de 2025.",
    tipo: "grupo de medios",
    financiamiento: "no verificado en detalle; organiza la conferencia TechCrunch Disrupt.",
    interes: "",
    sede: "San Francisco",
    fuentes: ["https://www.thewrap.com/yahoo-sells-techcrunch-regent/", "https://en.wikipedia.org/wiki/TechCrunch"],
  },
  "Ars Technica": {
    dueno: "Condé Nast (desde 2008), de Advance Publications (familia Newhouse).",
    tipo: "grupo de medios",
    financiamiento: "Publicidad, suscripción paga, afiliados y contenido patrocinado.",
    interes: "Condé Nast firmó en 2024 un acuerdo de contenidos con OpenAI, empresa que el medio cubre.",
    sede: "no verificado (equipo remoto)",
    fuentes: ["https://en.wikipedia.org/wiki/Ars_Technica"],
  },
  WIRED: {
    dueno: "Condé Nast, de Advance Publications (familia Newhouse).",
    tipo: "grupo de medios",
    financiamiento: "Publicidad y muro de pago con suscripción.",
    interes: "Condé Nast firmó en 2024 un acuerdo de contenidos con OpenAI, empresa que el medio cubre.",
    sede: "San Francisco",
    fuentes: ["https://en.wikipedia.org/wiki/Wired_(magazine)", "https://en.wikipedia.org/wiki/Ars_Technica"],
  },
  "404 Media": {
    dueno: "Dark Mode, LLC: sus cuatro periodistas fundadores, 25% cada uno.",
    tipo: "independiente",
    financiamiento: "Suscripciones pagas, publicidad, patrocinios y donaciones. Rentable desde febrero de 2024.",
    interes: "",
    sede: "no verificado (equipo remoto)",
    fuentes: [
      "https://www.404media.co/about/",
      "https://www.niemanlab.org/2024/02/six-months-in-journalist-owned-tech-publication-404-media-is-profitable/",
    ],
  },
  Vercel: empresa("Vercel", "San Francisco", "https://en.wikipedia.org/wiki/Vercel"),
  OpenAI: empresa("OpenAI", "San Francisco", "https://en.wikipedia.org/wiki/OpenAI"),
  Supabase: empresa("Supabase", "no verificado (empresa remota)", "https://supabase.com/company"),
  "Hugging Face": empresa("Hugging Face", "Nueva York", "https://en.wikipedia.org/wiki/Hugging_Face"),
};

export function duenoDe(fuente: string): Dueno | undefined {
  if (fuente.startsWith("GitHub ")) {
    return { dueno: "La empresa o el proyecto mismo", tipo: "la empresa misma", financiamiento: "", interes: "", sede: "", fuentes: [] };
  }
  return DUENOS[fuente];
}

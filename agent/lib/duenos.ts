// Quién está detrás de cada medio. Cada dato tiene al menos un link que lo respalda (páginas leídas, no resultados de búsqueda).
// Lo que no se pudo verificar dice "no verificado". Investigado en diciembre de 2026; revisar cada tanto, los medios cambian de dueño.

export interface Dueno {
  dueno: string;
  tipo: "independiente" | "grupo de medios" | "empresa del sector" | "sin fines de lucro" | "comunidad" | "la empresa misma" | "medio público";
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
    interes: "PMC también es dueño de Artforum, Variety y parte de Music Business Worldwide.",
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
  "The Art Newspaper": { dueno: "The Generation Essentials Group (TGE), que cotiza en la bolsa de Nueva York y es subsidiaria de AMTD Digital, del grupo AMTD de Hong Kong. AMTD la compró en 2023 a Inna Bazhenova.", tipo: "grupo de medios", financiamiento: "Publicación impresa y digital con newsletter, ediciones regionales y diarios especiales en ferias como Art Basel y Frieze. La composición de sus ingresos no está verificada.", interes: "Produce diarios especiales durante Art Basel y Frieze. En 2025 hizo una edición especial de Singapur en colaboración con Cartier. TGE aprobó un plan para abrir hoteles con la marca The Art Newspaper a partir de 2026/27.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/The_Art_Newspaper", "https://www.theartnewspaper.com/2026/08/21/amtd-appoints-benjamin-sutton-global-editor-chief-the-art-newspaper", "https://www.finviz.com/news/216768/tge-confirms-plan-to-build-the-worlds-first-the-art-newspaper-hotel-in-202627"] },
  ArtReview: { dueno: "ArtReview Ltd. Desde 2019 su accionista mayoritario es Modern Media Holdings, hoy llamada Meta Media Group/Holdings: un grupo chino que cotiza en Hong Kong, fundado y presidido por Thomas Shao.", tipo: "grupo de medios", financiamiento: "Venta de ejemplares impresos y digitales, publicidad, eventos y contenidos por encargo para marcas asociadas.", interes: "Cura programas y eventos para ferias de arte e instituciones. Por ejemplo, en 2016 y 2017 hizo proyectos para la feria West Bund de Shanghái. Su grupo dueño también edita la versión china de The Art Newspaper.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/ArtReview", "https://artreview.com/about/", "https://artreview.com/news-11-june-2019-modern-media-holdings-ltd/"] },
  "Artnet News": { dueno: "Artnet, controlada por el fondo Beowolff Capital de Andrew Wolff, que la sacó de la bolsa de Fráncfort en 2025. En abril de 2026 Beowolff la combinó con Artsy, bajo la dirección de Jeffrey Yin.", tipo: "empresa del sector", financiamiento: "Las subastas online de arte generan la mayor parte de los ingresos de Artnet. Suma suscripciones a su base de precios de arte y servicios para galerías.", interes: "El medio pertenece a una empresa que vende arte en subastas y que desde 2026 está unida al marketplace Artsy. Además, armó plataformas de venta online junto con ferias como Art Basel.", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/Artnet", "https://fadmagazine.com/2026/04/16/artsy-artnet-partnership-art-world/"] },
  Artforum: { dueno: "Artforum Media LLC, subsidiaria de Penske Media Corporation desde diciembre de 2022. Jay Penske controla cerca del 60% de PMC.", tipo: "grupo de medios", financiamiento: "Publicidad de galerías, con muchos avisos de página completa, y venta de la revista.", interes: "Depende en buena medida de los avisos de galerías: en 2023, tras la polémica por una carta abierta, Lucas Zwirner dejó de comprarle publicidad. En 2018 PMC recibió una inversión de 200 millones de dólares de SRMG, un grupo vinculado al gobierno saudí.", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/Artforum", "https://en.wikipedia.org/wiki/Penske_Media_Corporation", "https://www.thewrap.com/jay-penske-saudi-stake-media-company-200-million-khashoggi-murder/"] },
  Artsy: { dueno: "Artsy, fundada por Carter Cleveland. Beowolff Capital, de Andrew Wolff, tomó el control mayoritario y en abril de 2026 la combinó con Artnet. Wolff es presidente y Jeffrey Yin, CEO.", tipo: "empresa del sector", financiamiento: "Funciona como intermediaria online de arte: arma y aloja sitios para galerías y vende obras para ellas. Recaudó unos 100 millones de dólares de inversores.", interes: "Vende las obras del mercado que cubre en su contenido editorial. Entre sus primeros inversores estuvo el galerista Larry Gagosian, y desde 2026 comparte dueño con Artnet, que hace subastas.", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/Artsy_(website)", "https://fadmagazine.com/2026/04/16/artsy-artnet-partnership-art-world/"] },
  "NYT Arte y Diseño": { dueno: "The New York Times Company, que cotiza en la bolsa de Nueva York. La familia Ochs-Sulzberger la controla a través de acciones clase B, en más del 90% vía The 1997 Trust.", tipo: "grupo de medios", financiamiento: "En 2025 facturó 2.825 millones de dólares: 1.951 millones por suscripciones, 566 millones por publicidad y 308 millones por afiliados, licencias y otros.", interes: "", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/The_New_York_Times_Company", "https://www.sec.gov/Archives/edgar/data/71691/000007169126000008/pressrelease12312025.htm"] },
  "BBC World": { dueno: "La BBC, corporación pública británica creada por Carta Real. El canal internacional lo gestiona BBC Global News Ltd., subsidiaria comercial de BBC Studios.", tipo: "medio público", financiamiento: "El canal internacional se financia con publicidad y suscripciones, no con la tasa de licencia. El World Service combina tasa de licencia, ganancias de BBC Studios y fondos del Ministerio de Relaciones Exteriores británico (FCDO).", interes: "Parte del servicio internacional la financia el Ministerio de Relaciones Exteriores del Reino Unido, un Estado con intereses de política exterior en lo que se cubre.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/BBC", "https://en.wikipedia.org/wiki/BBC_World_News", "https://en.wikipedia.org/wiki/BBC_World_Service"] },
  "The Guardian": { dueno: "Guardian Media Group, propiedad de Scott Trust Limited. Las ganancias se reinvierten en el periodismo y no se reparten a accionistas. En diciembre de 2024 vendió The Observer a Tortoise Media.", tipo: "independiente", financiamiento: "Aportes y suscripciones voluntarias de lectores, sin muro de pago, más la renta del fondo patrimonial de la Scott Trust.", interes: "Como parte de la venta de The Observer, la Scott Trust tomó una participación accionaria importante en Tortoise Media.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/The_Guardian"] },
  "Al Jazeera": { dueno: "Al Jazeera Media Network, una fundación privada de beneficio público creada por ley en Qatar. La fundó el exemir Hamad bin Khalifa Al Thani.", tipo: "medio público", financiamiento: "Lo financia principalmente el gobierno de Qatar.", interes: "Es propiedad del Estado qatarí y depende de su financiamiento. Académicos y críticos señalan influencia de la política exterior de Qatar, sobre todo en la versión en árabe, y que rara vez critica al gobierno qatarí. La cadena sostiene que el gobierno no dirige sus contenidos.", sede: "Doha", fuentes: ["https://en.wikipedia.org/wiki/Al_Jazeera"] },
  "France 24": { dueno: "El Estado francés, a través de la sociedad pública France Médias Monde, que también controla RFI y Monte Carlo Doualiya. Es 100% estatal desde 2008.", tipo: "medio público", financiamiento: "Fondos públicos: hasta 2022, la tasa audiovisual y subsidios; desde entonces, una parte de la recaudación del IVA. France Médias Monde tiene un presupuesto de unos 300 millones de euros al año.", interes: "Lo financia el Estado francés, que tiene intereses de política exterior en los países que cubre. En 2026 fue suspendido en Guinea.", sede: "París", fuentes: ["https://en.wikipedia.org/wiki/France_24"] },
  NPR: { dueno: "National Public Radio, organización estadounidense sin fines de lucro cuyos miembros son principalmente emisoras públicas no comerciales.", tipo: "sin fines de lucro", financiamiento: "Cuotas de sus emisoras miembro y patrocinio de empresas (underwriting). Las subvenciones federales vía la CPB terminaron en 2025, cuando el Congreso las recortó y la CPB anunció su cierre ordenado.", interes: "En 2025 demandó al gobierno de Trump por una orden ejecutiva que buscaba cortarle los fondos federales. En marzo de 2026 un juez bloqueó esa orden.", sede: "Washington D.C.", fuentes: ["https://en.wikipedia.org/wiki/NPR"] },
  "El País América": { dueno: "PRISA, grupo español que cotiza en bolsa. Su principal accionista es Amber Capital, el fondo de Joseph Oughourlian, que también preside el grupo.", tipo: "grupo de medios", financiamiento: "Suscripciones digitales (unas 404.000 a fines de 2024) y venta de ejemplares. La parte de publicidad no está verificada.", interes: "El accionista de control es un fondo de inversión. PRISA también tiene negocios en educación (Santillana) y radio (Cadena SER).", sede: "Madrid", fuentes: ["https://en.wikipedia.org/wiki/El_País", "https://en.wikipedia.org/wiki/Prisa"] },
  ArchDaily: { dueno: "DAAily Platforms, grupo que comparte con designboom. En 2020 lo compró Architonic, entonces del grupo suizo NZZ. En enero de 2026 Architonic fue vendida a Sandow, pero ArchDaily siguió en DAAily.", tipo: "grupo de medios", financiamiento: "Publicidad, alianzas y contenido patrocinado hecho con socios. También tiene una base de datos de productos para arquitectos.", interes: "Publica contenido patrocinado y une la cobertura de proyectos con la información de productos de fabricantes.", sede: "Santiago de Chile", fuentes: ["https://www.archdaily.com/content/about", "https://www.dezeen.com/2020/05/04/archdaily-sold-architonic-architecture-website/", "https://www.dezeen.com/2026/01/08/architonic-azure-sandow-companies/"] },
  "The Architect's Newspaper": { dueno: "AN Media Group, fundada en 2003 por Diana Darling y William Menking con recursos propios. La composición accionaria actual no está verificada.", tipo: "independiente", financiamiento: "Publicidad, sobre todo de fabricantes de productos, conferencias (Facades+, Tech+), premios, educación continua y la revista AN Interior.", interes: "Gran parte de la publicidad la ponen fabricantes de productos de construcción y diseño, y además organiza premios a productos.", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/The_Architect%27s_Newspaper", "https://www.madamearchitect.org/interviews/2019/4/2/the-architects-newspaper-diana-darling"] },
  "Wallpaper*": { dueno: "Future plc, grupo editorial británico que cotiza en la Bolsa de Londres. Lo incorporó al comprar TI Media.", tipo: "grupo de medios", financiamiento: "Publicidad, la tienda online WallpaperSTORE*, que vende productos que aparecen en la revista, y Bespoke, su área de contenidos y eventos para marcas.", interes: "Hace contenido por encargo para marcas (una historia del Submariner para Rolex en 2024) y vende productos que publica.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/Wallpaper_(magazine)", "https://en.wikipedia.org/wiki/Future_plc"] },
  "Business of Fashion": { dueno: "Empresa privada fundada y dirigida por Imran Amed, con inversores minoritarios: Index Ventures, Felix Capital, LVMH y, desde 2019, el Financial Times.", tipo: "independiente", financiamiento: "Membresías pagas, eventos, cursos online, herramientas de empleo y alianzas corporativas.", interes: "LVMH, el mayor grupo de lujo, invirtió en 2013 en la empresa que cubre esa industria. BoF afirma que LVMH no tiene injerencia editorial.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/The_Business_of_Fashion", "https://beautymatter.com/articles/the-financial-times-leads-a-series-b-investment-in-business-of-fashion"] },
  Pitchfork: { dueno: "Condé Nast desde 2015, de Advance Publications (familia Newhouse). En 2024 quedó integrado dentro de GQ.", tipo: "grupo de medios", financiamiento: "Publicidad y patrocinios; desde enero de 2026, una suscripción de 5 dólares al mes para funciones extra y el archivo.", interes: "Tuvo un negocio propio de festivales con patrocinadores (Pitchfork Music Festival).", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/Pitchfork_(website)", "https://en.wikipedia.org/wiki/Condé_Nast"] },
  "Music Business Worldwide": { dueno: "Lo comparten su fundador Tim Ingham y Penske Media Corporation, que invirtió en 2020.", tipo: "grupo de medios", financiamiento: "Publicidad y una bolsa de empleo. El detalle de ingresos no está verificado.", interes: "Su coaccionista Penske Media también es dueño de Billboard y Rolling Stone, y tiene el 50% de SXSW.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/Music_Business_Worldwide", "https://en.wikipedia.org/wiki/Penske_Media_Corporation"] },
  Variety: { dueno: "Penske Media Corporation desde 2012. Jay Penske tiene cerca del 60%.", tipo: "grupo de medios", financiamiento: "Publicidad, con mucho peso en la temporada de premios, más suscripciones y eventos.", interes: "Penske Media es dueña de Dick Clark Productions, que produce los Globos de Oro, y Variety cubre esos premios y cobra publicidad de campañas de premios.", sede: "Los Ángeles", fuentes: ["https://en.wikipedia.org/wiki/Variety_(magazine)", "https://en.wikipedia.org/wiki/Penske_Media_Corporation"] },
  Dazed: { dueno: "Dazed Media, grupo independiente fundado por Jefferson Hack, actual CEO, y Rankin.", tipo: "independiente", financiamiento: "Revista impresa y digital, más Dazed Studio, que hace campañas para marcas de lujo. El detalle de ingresos no está verificado.", interes: "Su agencia Dazed Studio hace campañas para marcas de lujo, un sector que cubre en sus páginas.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/Dazed"] },
  "La Nación Cultura": { dueno: "S.A. La Nación. En 2019 MNMS Holding tenía el 62,95%; esa sociedad la controlan en un 70% la offshore Barton Corp, de dueños no informados, y en un 30% la familia Noble Mitre Saguier.", tipo: "grupo de medios", financiamiento: "Venta de ejemplares impresos y digitales, el canal LN+ y el Club La Nación. La mezcla de ingresos no está verificada.", interes: "Es accionista de Papel Prensa, el fabricante de papel de diario, junto con el Grupo Clarín y el Estado. El diario no informa oficialmente quiénes son sus accionistas.", sede: "Buenos Aires", fuentes: ["https://es.wikipedia.org/wiki/La_Nación_(Argentina)"] },
  "Revista Ñ": { dueno: "El diario Clarín, del Grupo Clarín, que cotiza en Buenos Aires y Londres.", tipo: "grupo de medios", financiamiento: "Se vende como suplemento de Clarín. La mezcla de ingresos no está verificada.", interes: "El Grupo Clarín es accionista de Papel Prensa y dueño de El Trece, TN y Radio Mitre, y tiene participación en Telecom Argentina vía Cablevisión Holding.", sede: "Buenos Aires", fuentes: ["https://es.wikipedia.org/wiki/Revista_Ñ", "https://es.wikipedia.org/wiki/Grupo_Clarín"] },
  "The Register": { dueno: "Situation Publishing Ltd, editorial privada británica.", tipo: "independiente", financiamiento: "Publicidad, webinars y eventos, y espacios de contenido de proveedores (Vendor Voice).", interes: "Publica contenido con marca de empresas tecnológicas (Vendor Voice) y cubre a esas mismas empresas.", sede: "Londres", fuentes: ["https://en.wikipedia.org/wiki/The_Register", "https://www.theregister.com/Profile/about_the_register/"] },
  "MIT Technology Review": { dueno: "Technology Review, Inc., empresa de medios sin fines de lucro que pertenece en su totalidad al MIT.", tipo: "sin fines de lucro", financiamiento: "Suscripciones, publicidad, eventos y contenido por encargo.", interes: "Pertenece a una universidad que investiga y desarrolla tecnologías del mismo sector que la revista cubre.", sede: "Cambridge (Massachusetts)", fuentes: ["https://en.wikipedia.org/wiki/MIT_Technology_Review", "https://www.technologyreview.com/about/"] },
  "The Block": { dueno: "Foresight Ventures, fondo de Singapur ligado al exchange cripto Bitget, que compró la mayoría en noviembre de 2023.", tipo: "empresa del sector", financiamiento: "No verificado. Publica informes de investigación e índices cripto.", interes: "Su dueño es el brazo de inversión de un exchange cripto e invierte en proyectos del sector que el medio cubre. Entre 2020 y 2022 su CEO anterior financió el medio con préstamos secretos de Alameda Research, la firma de Sam Bankman-Fried.", sede: "Nueva York", fuentes: ["https://en.wikipedia.org/wiki/The_Block_(website)", "https://www.coindesk.com/business/2023/11/13/asia-fund-picks-up-majority-stake-in-the-block-buys-out-shares-tied-to-sam-bankman-fried-loan/"] },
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

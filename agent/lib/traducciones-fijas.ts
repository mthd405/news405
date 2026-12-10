// Los datos fijos del diario, en inglés: ciudades, países, quién es dueño de cada medio, quién publica
// las cuentas de X que seguimos y la edición del día. Lo nuevo que aparezca lo traduce el agente
// traductor (agent/subagents/traductor) y se suma a esto. Si se cambia un texto en castellano en
// duenos.ts, x.ts o lugares.ts, hay que cambiar acá su traducción.

const CIUDADES: Record<string, string> = {
  "San José": "San Jose",
  "Los Ángeles": "Los Angeles",
  "Nueva York": "New York",
  "Ciudad de México": "Mexico City",
  "Río de Janeiro": "Rio de Janeiro",
  "San Pablo": "São Paulo",
  Córdoba: "Córdoba",
  Londres: "London",
  Dublín: "Dublin",
  París: "Paris",
  Ámsterdam: "Amsterdam",
  Bruselas: "Brussels",
  Berlín: "Berlin",
  Múnich: "Munich",
  Hamburgo: "Hamburg",
  Zúrich: "Zurich",
  Basilea: "Basel",
  Ginebra: "Geneva",
  Milán: "Milan",
  Venecia: "Venice",
  Roma: "Rome",
  Lisboa: "Lisbon",
  Copenhague: "Copenhagen",
  Estocolmo: "Stockholm",
  Viena: "Vienna",
  Praga: "Prague",
  Varsovia: "Warsaw",
  Kiev: "Kyiv",
  Estambul: "Istanbul",
  Dubái: "Dubai",
  "Abu Dabi": "Abu Dhabi",
  Riad: "Riyadh",
  "El Cairo": "Cairo",
  Johannesburgo: "Johannesburg",
  "Ciudad del Cabo": "Cape Town",
  Bombay: "Mumbai",
  Bangalore: "Bengaluru",
  "Nueva Delhi": "New Delhi",
  Singapur: "Singapore",
  Yakarta: "Jakarta",
  Shanghái: "Shanghai",
  Pekín: "Beijing",
  Taipéi: "Taipei",
  Seúl: "Seoul",
  Tokio: "Tokyo",
  Kioto: "Kyoto",
  Sídney: "Sydney",
  Atenas: "Athens",
  Filadelfia: "Philadelphia",
  "Santiago de Chile": "Santiago, Chile",
  "Cambridge (Massachusetts)": "Cambridge, Massachusetts",
};

const PAISES: Record<string, string> = {
  "EE.UU.": "US",
  Canadá: "Canada",
  México: "Mexico",
  Perú: "Peru",
  Brasil: "Brazil",
  "Reino Unido": "UK",
  Irlanda: "Ireland",
  Francia: "France",
  "Países Bajos": "Netherlands",
  Bélgica: "Belgium",
  Alemania: "Germany",
  Suiza: "Switzerland",
  Italia: "Italy",
  España: "Spain",
  Dinamarca: "Denmark",
  Suecia: "Sweden",
  Noruega: "Norway",
  Finlandia: "Finland",
  Chequia: "Czechia",
  Polonia: "Poland",
  Ucrania: "Ukraine",
  Turquía: "Türkiye",
  "Emiratos Árabes": "UAE",
  "Arabia Saudita": "Saudi Arabia",
  Egipto: "Egypt",
  Kenia: "Kenya",
  Sudáfrica: "South Africa",
  Tailandia: "Thailand",
  Filipinas: "Philippines",
  Taiwán: "Taiwan",
  "Corea del Sur": "South Korea",
  Japón: "Japan",
  "Nueva Zelanda": "New Zealand",
  Grecia: "Greece",
  Catar: "Qatar",
};

// Quién es dueño de cada medio (agent/lib/duenos.ts).
const DUENOS: Record<string, string> = {
  "grupo de medios": "media group",
  "sin fines de lucro": "nonprofit",
  "empresa del sector": "industry company",
  independiente: "independent",
  "la empresa misma": "the company itself",
  "medio público": "public broadcaster",
  comunidad: "community",
  "no verificado": "not verified",
  "PMX Global, de Penske Media Corporation (PMC), que compró las marcas de Vox Media en junio de 2026. De 2011 a 2026 fue de Vox Media.":
    "PMX Global, part of Penske Media Corporation (PMC), which bought Vox Media's brands in June 2026. From 2011 to 2026 it belonged to Vox Media.",
  "Publicidad y suscripción paga (muro de pago parcial desde diciembre de 2024).": "Advertising and paid subscriptions (partial paywall since December 2024).",
  "PMC también es dueño de Artforum, Variety y parte de Music Business Worldwide.": "PMC also owns Artforum, Variety and part of Music Business Worldwide.",
  "Rest of World Media, Inc., sin fines de lucro (501(c)(3)), fundada en 2019 por Sophie Schmidt.": "Rest of World Media, Inc., a nonprofit (501(c)(3)) founded in 2019 by Sophie Schmidt.",
  "Principalmente la Schmidt Family Foundation; también Ford Foundation, Henry Luce Foundation y Luminate. Según Semafor (octubre de 2026), deja de publicar como medio independiente a fines de enero de 2027.":
    "Mainly the Schmidt Family Foundation; also the Ford Foundation, the Henry Luce Foundation and Luminate. According to Semafor (October 2026), it stops publishing as an independent outlet at the end of January 2027.",
  "Su fundadora y principal financiadora es hija de Eric Schmidt, ex CEO de Google.": "Its founder and main funder is the daughter of Eric Schmidt, Google's former CEO.",
  "JP/Politikens Hus, grupo de medios danés propiedad de dos fundaciones privadas. Lo compró en marzo de 2021.": "JP/Politikens Hus, a Danish media group owned by two private foundations. It bought it in March 2021.",
  "Dezeen Jobs, Dezeen Awards, Dezeen Showroom (productos) y Dezeen Studio (contenido de marca).": "Dezeen Jobs, Dezeen Awards, Dezeen Showroom (products) and Dezeen Studio (branded content).",
  "Vende espacio de producto y contenido de marca a las empresas del sector que cubre.": "It sells product placement and branded content to companies in the industry it covers.",
  "DAAily Platforms, grupo dueño también de ArchDaily (ubicado bajo el grupo suizo NZZ). En 2026 vendió Architonic a SANDOW.":
    "DAAily Platforms, the group that also owns ArchDaily (under the Swiss NZZ group). In 2026 it sold Architonic to SANDOW.",
  "no verificado (organiza concursos con empresas, según Wikipedia).": "not verified (it runs competitions with companies, according to Wikipedia).",
  "Residence, red de compañías creativas de Los Ángeles fundada por el equipo de BUCK. El fondo Gemspring tiene una inversión no controlante desde 2025.":
    "Residence, a network of creative companies in Los Angeles founded by the BUCK team. The Gemspring fund has held a non-controlling investment since 2025.",
  "Publicidad, colaboraciones con marcas, eventos y cuentas pagas.": "Advertising, brand partnerships, events and paid accounts.",
  "Comparte red con estudios y agencias creativas (BUCK, Giant Ant) del mismo sector que cubre.": "It shares a network with creative studios and agencies (BUCK, Giant Ant) in the same industry it covers.",
  "Bullish, exchange de cripto, que lo compró a Digital Currency Group en noviembre de 2023.": "Bullish, a crypto exchange, which bought it from Digital Currency Group in November 2023.",
  "no verificado en detalle; Bullish financia medios, eventos (Consensus) e índices.": "not verified in detail; Bullish funds media, events (Consensus) and indexes.",
  "Su dueño opera un exchange de cripto. En 2024 se reportó que Bullish ordenó retirar una nota sobre Justin Sun.": "Its owner runs a crypto exchange. In 2024 Bullish was reported to have ordered a story about Justin Sun taken down.",
  "no verificado (Manoela Ilic figura como su diseñadora y desarrolladora desde 2009).": "not verified (Manoela Ilic is listed as its designer and developer since 2009).",
  "Membresías en Patreon; sin muro de pago.": "Patreon memberships; no paywall.",
  "Lo mantiene Fabricio Teixeira (UX Collective); lo creó Sacha Greif.": "Maintained by Fabricio Teixeira (UX Collective); created by Sacha Greif.",
  "Patrocinios, marcados como 'Sponsored'.": "Sponsorships, marked as 'Sponsored'.",
  "Simon Willison, programador independiente (cocreador de Django, creador de Datasette).": "Simon Willison, an independent programmer (co-creator of Django, creator of Datasette).",
  "Patrocinios, GitHub Sponsors, EthicalAds, consultoría y un día por semana para Prime Radiant.": "Sponsorships, GitHub Sponsors, EthicalAds, consulting and one day a week for Prime Radiant.",
  "Recibe accesos anticipados, créditos de API e invitaciones de OpenAI, Anthropic, Google y Mistral, empresas sobre las que escribe.":
    "He gets early access, API credits and invitations from OpenAI, Anthropic, Google and Mistral, companies he writes about.",
  "Y Combinator, aceleradora y fondo de capital de riesgo.": "Y Combinator, an accelerator and venture capital fund.",
  "no verificado (proyecto de Y Combinator).": "not verified (a Y Combinator project).",
  "Lo opera un fondo que invierte en las startups que aparecen en el sitio.": "It is run by a fund that invests in startups that appear on the site.",
  "Regent, firma de inversión de Los Ángeles. Yahoo se lo vendió en marzo de 2025.": "Regent, a Los Angeles investment firm. Yahoo sold it to Regent in March 2025.",
  "no verificado en detalle; organiza la conferencia TechCrunch Disrupt.": "not verified in detail; it runs the TechCrunch Disrupt conference.",
  "Condé Nast (desde 2008), de Advance Publications (familia Newhouse).": "Condé Nast (since 2008), part of Advance Publications (the Newhouse family).",
  "Publicidad, suscripción paga, afiliados y contenido patrocinado.": "Advertising, paid subscriptions, affiliate links and sponsored content.",
  "Condé Nast firmó en 2024 un acuerdo de contenidos con OpenAI, empresa que el medio cubre.": "In 2024 Condé Nast signed a content deal with OpenAI, a company the outlet covers.",
  "no verificado (equipo remoto)": "not verified (remote team)",
  "Condé Nast, de Advance Publications (familia Newhouse).": "Condé Nast, part of Advance Publications (the Newhouse family).",
  "Publicidad y muro de pago con suscripción.": "Advertising and a subscription paywall.",
  "Dark Mode, LLC: sus cuatro periodistas fundadores, 25% cada uno.": "Dark Mode, LLC: its four founding journalists, 25% each.",
  "Suscripciones pagas, publicidad, patrocinios y donaciones. Rentable desde febrero de 2024.": "Paid subscriptions, advertising, sponsorships and donations. Profitable since February 2024.",
  "The Generation Essentials Group (TGE), que cotiza en la bolsa de Nueva York y es subsidiaria de AMTD Digital, del grupo AMTD de Hong Kong. AMTD la compró en 2023 a Inna Bazhenova.":
    "The Generation Essentials Group (TGE), listed on the New York Stock Exchange and a subsidiary of AMTD Digital, part of Hong Kong's AMTD group. AMTD bought it from Inna Bazhenova in 2023.",
  "Publicación impresa y digital con newsletter, ediciones regionales y diarios especiales en ferias como Art Basel y Frieze. La composición de sus ingresos no está verificada.":
    "Print and digital publication with a newsletter, regional editions and special dailies at fairs such as Art Basel and Frieze. Its revenue mix is not verified.",
  "Produce diarios especiales durante Art Basel y Frieze. En 2025 hizo una edición especial de Singapur en colaboración con Cartier. TGE aprobó un plan para abrir hoteles con la marca The Art Newspaper a partir de 2026/27.":
    "It produces special dailies during Art Basel and Frieze. In 2025 it made a special Singapore edition in collaboration with Cartier. TGE approved a plan to open The Art Newspaper-branded hotels from 2026/27.",
  "ArtReview Ltd. Desde 2019 su accionista mayoritario es Modern Media Holdings, hoy llamada Meta Media Group/Holdings: un grupo chino que cotiza en Hong Kong, fundado y presidido por Thomas Shao.":
    "ArtReview Ltd. Since 2019 its majority shareholder has been Modern Media Holdings, now called Meta Media Group/Holdings: a Chinese group listed in Hong Kong, founded and chaired by Thomas Shao.",
  "Venta de ejemplares impresos y digitales, publicidad, eventos y contenidos por encargo para marcas asociadas.": "Print and digital sales, advertising, events and commissioned content for partner brands.",
  "Cura programas y eventos para ferias de arte e instituciones. Por ejemplo, en 2016 y 2017 hizo proyectos para la feria West Bund de Shanghái. Su grupo dueño también edita la versión china de The Art Newspaper.":
    "It curates programs and events for art fairs and institutions. For example, in 2016 and 2017 it did projects for the West Bund fair in Shanghai. Its parent group also publishes the Chinese edition of The Art Newspaper.",
  "Artnet, controlada por el fondo Beowolff Capital de Andrew Wolff, que la sacó de la bolsa de Fráncfort en 2025. En abril de 2026 Beowolff la combinó con Artsy, bajo la dirección de Jeffrey Yin.":
    "Artnet, controlled by Andrew Wolff's Beowolff Capital fund, which took it off the Frankfurt stock exchange in 2025. In April 2026 Beowolff combined it with Artsy, led by Jeffrey Yin.",
  "Las subastas online de arte generan la mayor parte de los ingresos de Artnet. Suma suscripciones a su base de precios de arte y servicios para galerías.":
    "Online art auctions bring in most of Artnet's revenue. It adds subscriptions to its art price database and services for galleries.",
  "El medio pertenece a una empresa que vende arte en subastas y que desde 2026 está unida al marketplace Artsy. Además, armó plataformas de venta online junto con ferias como Art Basel.":
    "The outlet belongs to a company that sells art at auction and has been combined with the Artsy marketplace since 2026. It has also built online sales platforms with fairs such as Art Basel.",
  "Artforum Media LLC, subsidiaria de Penske Media Corporation desde diciembre de 2022. Jay Penske controla cerca del 60% de PMC.":
    "Artforum Media LLC, a subsidiary of Penske Media Corporation since December 2022. Jay Penske controls about 60% of PMC.",
  "Publicidad de galerías, con muchos avisos de página completa, y venta de la revista.": "Gallery advertising, with many full-page ads, and magazine sales.",
  "Depende en buena medida de los avisos de galerías: en 2023, tras la polémica por una carta abierta, Lucas Zwirner dejó de comprarle publicidad. En 2018 PMC recibió una inversión de 200 millones de dólares de SRMG, un grupo vinculado al gobierno saudí.":
    "It relies heavily on gallery ads: in 2023, after the controversy over an open letter, Lucas Zwirner stopped buying advertising from it. In 2018 PMC received a $200 million investment from SRMG, a group linked to the Saudi government.",
  "Artsy, fundada por Carter Cleveland. Beowolff Capital, de Andrew Wolff, tomó el control mayoritario y en abril de 2026 la combinó con Artnet. Wolff es presidente y Jeffrey Yin, CEO.":
    "Artsy, founded by Carter Cleveland. Andrew Wolff's Beowolff Capital took majority control and in April 2026 combined it with Artnet. Wolff is chairman and Jeffrey Yin is CEO.",
  "Funciona como intermediaria online de arte: arma y aloja sitios para galerías y vende obras para ellas. Recaudó unos 100 millones de dólares de inversores.":
    "It works as an online art broker: it builds and hosts sites for galleries and sells works for them. It raised about $100 million from investors.",
  "Vende las obras del mercado que cubre en su contenido editorial. Entre sus primeros inversores estuvo el galerista Larry Gagosian, y desde 2026 comparte dueño con Artnet, que hace subastas.":
    "It sells works from the market it covers in its editorial content. Gallerist Larry Gagosian was among its early investors, and since 2026 it shares an owner with Artnet, which runs auctions.",
  "The New York Times Company, que cotiza en la bolsa de Nueva York. La familia Ochs-Sulzberger la controla a través de acciones clase B, en más del 90% vía The 1997 Trust.":
    "The New York Times Company, listed on the New York Stock Exchange. The Ochs-Sulzberger family controls it through Class B shares, more than 90% of them via The 1997 Trust.",
  "En 2025 facturó 2.825 millones de dólares: 1.951 millones por suscripciones, 566 millones por publicidad y 308 millones por afiliados, licencias y otros.":
    "In 2025 it had $2.825 billion in revenue: $1.951 billion from subscriptions, $566 million from advertising and $308 million from affiliates, licensing and other sources.",
  "La BBC, corporación pública británica creada por Carta Real. El canal internacional lo gestiona BBC Global News Ltd., subsidiaria comercial de BBC Studios.":
    "The BBC, a British public corporation created by Royal Charter. The international channel is run by BBC Global News Ltd., a commercial subsidiary of BBC Studios.",
  "El canal internacional se financia con publicidad y suscripciones, no con la tasa de licencia. El World Service combina tasa de licencia, ganancias de BBC Studios y fondos del Ministerio de Relaciones Exteriores británico (FCDO).":
    "The international channel is funded by advertising and subscriptions, not the licence fee. The World Service combines the licence fee, BBC Studios profits and funds from the UK Foreign Office (FCDO).",
  "Parte del servicio internacional la financia el Ministerio de Relaciones Exteriores del Reino Unido, un Estado con intereses de política exterior en lo que se cubre.":
    "Part of the international service is funded by the UK Foreign Office, a state with foreign-policy interests in what it covers.",
  "Guardian Media Group, propiedad de Scott Trust Limited. Las ganancias se reinvierten en el periodismo y no se reparten a accionistas. En diciembre de 2024 vendió The Observer a Tortoise Media.":
    "Guardian Media Group, owned by Scott Trust Limited. Profits are reinvested in journalism and not paid out to shareholders. In December 2024 it sold The Observer to Tortoise Media.",
  "Aportes y suscripciones voluntarias de lectores, sin muro de pago, más la renta del fondo patrimonial de la Scott Trust.":
    "Voluntary reader contributions and subscriptions, with no paywall, plus income from the Scott Trust's endowment.",
  "Como parte de la venta de The Observer, la Scott Trust tomó una participación accionaria importante en Tortoise Media.": "As part of the sale of The Observer, the Scott Trust took a significant stake in Tortoise Media.",
  "Al Jazeera Media Network, una fundación privada de beneficio público creada por ley en Qatar. La fundó el exemir Hamad bin Khalifa Al Thani.":
    "Al Jazeera Media Network, a private foundation for public benefit created by law in Qatar. It was founded by the former emir Hamad bin Khalifa Al Thani.",
  "Lo financia principalmente el gobierno de Qatar.": "It is funded mainly by the government of Qatar.",
  "Es propiedad del Estado qatarí y depende de su financiamiento. Académicos y críticos señalan influencia de la política exterior de Qatar, sobre todo en la versión en árabe, y que rara vez critica al gobierno qatarí. La cadena sostiene que el gobierno no dirige sus contenidos.":
    "It is owned by the Qatari state and depends on its funding. Academics and critics point to the influence of Qatar's foreign policy, especially in the Arabic version, and say it rarely criticizes the Qatari government. The network says the government does not direct its content.",
  "El Estado francés, a través de la sociedad pública France Médias Monde, que también controla RFI y Monte Carlo Doualiya. Es 100% estatal desde 2008.":
    "The French state, through the public company France Médias Monde, which also controls RFI and Monte Carlo Doualiya. It has been 100% state-owned since 2008.",
  "Fondos públicos: hasta 2022, la tasa audiovisual y subsidios; desde entonces, una parte de la recaudación del IVA. France Médias Monde tiene un presupuesto de unos 300 millones de euros al año.":
    "Public funds: until 2022, the broadcasting licence fee and subsidies; since then, a share of VAT revenue. France Médias Monde has a budget of about €300 million a year.",
  "Lo financia el Estado francés, que tiene intereses de política exterior en los países que cubre. En 2026 fue suspendido en Guinea.":
    "It is funded by the French state, which has foreign-policy interests in the countries it covers. In 2026 it was suspended in Guinea.",
  "National Public Radio, organización estadounidense sin fines de lucro cuyos miembros son principalmente emisoras públicas no comerciales.":
    "National Public Radio, a US nonprofit whose members are mainly noncommercial public radio stations.",
  "Cuotas de sus emisoras miembro y patrocinio de empresas (underwriting). Las subvenciones federales vía la CPB terminaron en 2025, cuando el Congreso las recortó y la CPB anunció su cierre ordenado.":
    "Fees from its member stations and corporate sponsorship (underwriting). Federal grants via the CPB ended in 2025, when Congress cut them and the CPB announced an orderly wind-down.",
  "En 2025 demandó al gobierno de Trump por una orden ejecutiva que buscaba cortarle los fondos federales. En marzo de 2026 un juez bloqueó esa orden.":
    "In 2025 it sued the Trump administration over an executive order that sought to cut its federal funding. In March 2026 a judge blocked that order.",
  "PRISA, grupo español que cotiza en bolsa. Su principal accionista es Amber Capital, el fondo de Joseph Oughourlian, que también preside el grupo.":
    "PRISA, a listed Spanish group. Its main shareholder is Amber Capital, the fund of Joseph Oughourlian, who also chairs the group.",
  "Suscripciones digitales (unas 404.000 a fines de 2024) y venta de ejemplares. La parte de publicidad no está verificada.": "Digital subscriptions (about 404,000 at the end of 2024) and copy sales. The advertising share is not verified.",
  "El accionista de control es un fondo de inversión. PRISA también tiene negocios en educación (Santillana) y radio (Cadena SER).":
    "The controlling shareholder is an investment fund. PRISA also has businesses in education (Santillana) and radio (Cadena SER).",
  "DAAily Platforms, grupo que comparte con designboom. En 2020 lo compró Architonic, entonces del grupo suizo NZZ. En enero de 2026 Architonic fue vendida a Sandow, pero ArchDaily siguió en DAAily.":
    "DAAily Platforms, a group it shares with designboom. In 2020 it was bought by Architonic, then part of the Swiss NZZ group. In January 2026 Architonic was sold to Sandow, but ArchDaily stayed with DAAily.",
  "Publicidad, alianzas y contenido patrocinado hecho con socios. También tiene una base de datos de productos para arquitectos.":
    "Advertising, partnerships and sponsored content made with partners. It also has a product database for architects.",
  "Publica contenido patrocinado y une la cobertura de proyectos con la información de productos de fabricantes.": "It publishes sponsored content and ties its project coverage to manufacturers' product information.",
  "AN Media Group, fundada en 2003 por Diana Darling y William Menking con recursos propios. La composición accionaria actual no está verificada.":
    "AN Media Group, founded in 2003 by Diana Darling and William Menking with their own money. Its current ownership is not verified.",
  "Publicidad, sobre todo de fabricantes de productos, conferencias (Facades+, Tech+), premios, educación continua y la revista AN Interior.":
    "Advertising, mostly from product manufacturers, conferences (Facades+, Tech+), awards, continuing education and AN Interior magazine.",
  "Gran parte de la publicidad la ponen fabricantes de productos de construcción y diseño, y además organiza premios a productos.":
    "Much of its advertising comes from building and design product manufacturers, and it also runs product awards.",
  "Future plc, grupo editorial británico que cotiza en la Bolsa de Londres. Lo incorporó al comprar TI Media.": "Future plc, a British publishing group listed on the London Stock Exchange. It acquired it when it bought TI Media.",
  "Publicidad, la tienda online WallpaperSTORE*, que vende productos que aparecen en la revista, y Bespoke, su área de contenidos y eventos para marcas.":
    "Advertising, the WallpaperSTORE* online shop, which sells products featured in the magazine, and Bespoke, its content and events arm for brands.",
  "Hace contenido por encargo para marcas (una historia del Submariner para Rolex en 2024) y vende productos que publica.":
    "It makes commissioned content for brands (a history of the Submariner for Rolex in 2024) and sells products it features.",
  "Empresa privada fundada y dirigida por Imran Amed, con inversores minoritarios: Index Ventures, Felix Capital, LVMH y, desde 2019, el Financial Times.":
    "A private company founded and run by Imran Amed, with minority investors: Index Ventures, Felix Capital, LVMH and, since 2019, the Financial Times.",
  "Membresías pagas, eventos, cursos online, herramientas de empleo y alianzas corporativas.": "Paid memberships, events, online courses, job tools and corporate partnerships.",
  "LVMH, el mayor grupo de lujo, invirtió en 2013 en la empresa que cubre esa industria. BoF afirma que LVMH no tiene injerencia editorial.":
    "LVMH, the largest luxury group, invested in 2013 in the company that covers that industry. BoF says LVMH has no editorial say.",
  "Condé Nast desde 2015, de Advance Publications (familia Newhouse). En 2024 quedó integrado dentro de GQ.": "Condé Nast since 2015, part of Advance Publications (the Newhouse family). In 2024 it was folded into GQ.",
  "Publicidad y patrocinios; desde enero de 2026, una suscripción de 5 dólares al mes para funciones extra y el archivo.":
    "Advertising and sponsorships; since January 2026, a $5-a-month subscription for extra features and the archive.",
  "Tuvo un negocio propio de festivales con patrocinadores (Pitchfork Music Festival).": "It had its own festival business with sponsors (Pitchfork Music Festival).",
  "Lo comparten su fundador Tim Ingham y Penske Media Corporation, que invirtió en 2020.": "Shared by its founder Tim Ingham and Penske Media Corporation, which invested in 2020.",
  "Publicidad y una bolsa de empleo. El detalle de ingresos no está verificado.": "Advertising and a job board. The revenue breakdown is not verified.",
  "Su coaccionista Penske Media también es dueño de Billboard y Rolling Stone, y tiene el 50% de SXSW.": "Its co-owner Penske Media also owns Billboard and Rolling Stone, and holds 50% of SXSW.",
  "Penske Media Corporation desde 2012. Jay Penske tiene cerca del 60%.": "Penske Media Corporation since 2012. Jay Penske holds about 60%.",
  "Publicidad, con mucho peso en la temporada de premios, más suscripciones y eventos.": "Advertising, weighted heavily toward awards season, plus subscriptions and events.",
  "Penske Media es dueña de Dick Clark Productions, que produce los Globos de Oro, y Variety cubre esos premios y cobra publicidad de campañas de premios.":
    "Penske Media owns Dick Clark Productions, which produces the Golden Globes, and Variety covers those awards and takes advertising from awards campaigns.",
  "Dazed Media, grupo independiente fundado por Jefferson Hack, actual CEO, y Rankin.": "Dazed Media, an independent group founded by Jefferson Hack, its current CEO, and Rankin.",
  "Revista impresa y digital, más Dazed Studio, que hace campañas para marcas de lujo. El detalle de ingresos no está verificado.":
    "Print and digital magazine, plus Dazed Studio, which makes campaigns for luxury brands. The revenue breakdown is not verified.",
  "Su agencia Dazed Studio hace campañas para marcas de lujo, un sector que cubre en sus páginas.": "Its agency Dazed Studio makes campaigns for luxury brands, an industry it covers in its pages.",
  "S.A. La Nación. En 2019 MNMS Holding tenía el 62,95%; esa sociedad la controlan en un 70% la offshore Barton Corp, de dueños no informados, y en un 30% la familia Noble Mitre Saguier.":
    "S.A. La Nación. In 2019 MNMS Holding held 62.95%; that company is 70% controlled by the offshore Barton Corp, whose owners are not disclosed, and 30% by the Noble Mitre Saguier family.",
  "Venta de ejemplares impresos y digitales, el canal LN+ y el Club La Nación. La mezcla de ingresos no está verificada.": "Print and digital sales, the LN+ channel and Club La Nación. The revenue mix is not verified.",
  "Es accionista de Papel Prensa, el fabricante de papel de diario, junto con el Grupo Clarín y el Estado. El diario no informa oficialmente quiénes son sus accionistas.":
    "It is a shareholder in Papel Prensa, the newsprint maker, together with Grupo Clarín and the Argentine state. The paper does not officially disclose its shareholders.",
  "El diario Clarín, del Grupo Clarín, que cotiza en Buenos Aires y Londres.": "The newspaper Clarín, part of Grupo Clarín, listed in Buenos Aires and London.",
  "Se vende como suplemento de Clarín. La mezcla de ingresos no está verificada.": "It is sold as a Clarín supplement. The revenue mix is not verified.",
  "El Grupo Clarín es accionista de Papel Prensa y dueño de El Trece, TN y Radio Mitre, y tiene participación en Telecom Argentina vía Cablevisión Holding.":
    "Grupo Clarín is a shareholder in Papel Prensa and owns El Trece, TN and Radio Mitre, and holds a stake in Telecom Argentina via Cablevisión Holding.",
  "Situation Publishing Ltd, editorial privada británica.": "Situation Publishing Ltd, a private British publisher.",
  "Publicidad, webinars y eventos, y espacios de contenido de proveedores (Vendor Voice).": "Advertising, webinars and events, and vendor content sections (Vendor Voice).",
  "Publica contenido con marca de empresas tecnológicas (Vendor Voice) y cubre a esas mismas empresas.": "It publishes branded content from tech companies (Vendor Voice) and covers those same companies.",
  "Technology Review, Inc., empresa de medios sin fines de lucro que pertenece en su totalidad al MIT.": "Technology Review, Inc., a nonprofit media company wholly owned by MIT.",
  "Suscripciones, publicidad, eventos y contenido por encargo.": "Subscriptions, advertising, events and commissioned content.",
  "Pertenece a una universidad que investiga y desarrolla tecnologías del mismo sector que la revista cubre.": "It belongs to a university that researches and develops technology in the same field the magazine covers.",
  "Foresight Ventures, fondo de Singapur ligado al exchange cripto Bitget, que compró la mayoría en noviembre de 2023.": "Foresight Ventures, a Singapore fund linked to the crypto exchange Bitget, which bought a majority stake in November 2023.",
  "No verificado. Publica informes de investigación e índices cripto.": "Not verified. It publishes research reports and crypto indexes.",
  "Su dueño es el brazo de inversión de un exchange cripto e invierte en proyectos del sector que el medio cubre. Entre 2020 y 2022 su CEO anterior financió el medio con préstamos secretos de Alameda Research, la firma de Sam Bankman-Fried.":
    "Its owner is the investment arm of a crypto exchange and invests in projects in the industry the outlet covers. Between 2020 and 2022 its former CEO funded the outlet with secret loans from Alameda Research, Sam Bankman-Fried's firm.",
  "Fuente primaria: publica sobre sus propios productos.": "Primary source: it publishes about its own products.",
  "no verificado (empresa remota)": "not verified (remote company)",
};

// Quién publica cada cuenta de X que seguimos (agent/lib/x.ts).
const QUIEN: Record<string, string> = {
  "JOYCO es un estudio creativo argentino de 12 personas (marcas, productos digitales, web y 3D). Lo levantaron su propio equipo (Lucero, dirección de arte; Matías Pérez; Joaco Kahdri; joyboy) y gente de afuera: mrdoob, el creador de Three.js, y Matías de Vercel.":
    "JOYCO is a 12-person Argentine creative studio (brands, digital products, web and 3D). It was picked up by its own team (Lucero, art direction; Matías Pérez; Joaco Kahdri; joyboy) and by people outside it: mrdoob, the creator of Three.js, and Matías from Vercel.",
  "Maximiliano Firtman es desarrollador y docente argentino, especialista en web y mobile. No es una fuente oficial de Meta: falta el anuncio de la empresa.":
    "Maximiliano Firtman is an Argentine developer and teacher who specializes in web and mobile. He is not an official Meta source: the company's announcement is missing.",
  "v0 es la herramienta de Vercel para armar sitios y apps con IA. San Francisco.": "v0 is Vercel's tool for building sites and apps with AI. San Francisco.",
  "Benji Taylor es el jefe de diseño de X y de SpaceX SI; antes hizo Agentation, una herramienta para darles indicaciones visuales a los agentes.":
    "Benji Taylor is head of design at X and SpaceX SI; before that he made Agentation, a tool for giving agents visual instructions.",
  "Ryo Lu diseñó Cursor; antes trabajó en Notion y Stripe.": "Ryo Lu designed Cursor; before that he worked at Notion and Stripe.",
  "ComfyUI es el motor open source de flujos para generar imagen y video con IA más usado por estudios y artistas.":
    "ComfyUI is the open-source workflow engine for AI image and video generation most used by studios and artists.",
  "OpenCode es un agente de programación open source.": "OpenCode is an open-source coding agent.",
  "objkt es el mayor mercado de arte digital sobre Tezos.": "objkt is the largest digital art marketplace on Tezos.",
  "Ovrnundr sigue lanzamientos de moda y zapatillas. Es una filtración: Louis Vuitton todavía no lo anunció.": "Ovrnundr tracks fashion and sneaker releases. This is a leak: Louis Vuitton has not announced it yet.",
  "Juan Cereigido es de Ato. Nahue Alberti, CTIO de Paisanos, lo destacó.": "Juan Cereigido is from Ato. Nahue Alberti, CTIO of Paisanos, highlighted it.",
};

// La edición del día (agent/lib/edicion-del-dia.ts).
const EDICION: Record<string, string> = {
  "google · nano banana 3 · imagen": "google · nano banana 3 · image",
  "nothing · ear (note) · diseño de producto": "nothing · ear (note) · product design",
  "spotify · reestructuración": "spotify · restructuring",
  "vercel · v0 · cms": "vercel · v0 · cms",
  "anthropic · claude · criptografía": "anthropic · claude · cryptography",
  "Es la empresa que lo lanza.": "It is the company launching it.",
  "Es la cuenta oficial de v0.": "It is v0's official account.",
  "v0: documentación del CMS": "v0: CMS documentation",
  "el otro mercado del acuerdo": "the deal's other market",
};

const empresaMisma = (s: string) => s.replace(/ \(la empresa\)$/, " (the company)");

export function traduccionesFijas(): Record<string, string> {
  return { ...CIUDADES, ...PAISES, ...DUENOS, ...QUIEN, ...EDICION };
}

// Lo que se arma con una fórmula: "sede de Google", "pasa en Milán", "Vercel tiene sede en San Francisco",
// "Vercel (la empresa)".
export function traducirFormula(s: string, fijas: Record<string, string>): string | null {
  const c = (x: string) => fijas[x] ?? x;
  let m = s.match(/^sede de (.+)$/);
  if (m) return `${m[1]}'s headquarters`;
  m = s.match(/^pasa en (.+)$/);
  if (m) return `happens in ${c(m[1])}`;
  m = s.match(/^(.+) tiene sede en (.+)$/);
  if (m) return `${m[1]} is based in ${c(m[2])}`;
  m = s.match(/^quien lo publica está en (.+)$/);
  if (m) return `the poster is based in ${c(m[1])}`;
  if (s === "lo ubicó la redacción") return "placed by the newsroom";
  if (/ \(la empresa\)$/.test(s)) return empresaMisma(s);
  return null;
}

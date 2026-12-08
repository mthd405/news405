// Vista previa local, sin gastar en el modelo: levanta un servidor en http://localhost:4050 con
//   /                    el globo (portada), con una edición de muestra y el radar real de hoy
//   /eve/v1/diario/e/4   la edición de muestra, en el formato de hechos
// La muestra usa contenido de la edición 004, reescrito en el formato nuevo. Uso: npm run vista-previa
import { createServer } from "node:http";
import { puntosDeEdiciones, renderMapa } from "../agent/lib/mapa";
import { radar } from "../agent/lib/radar";
import { renderEdicion } from "../agent/lib/render";
import { Edicion } from "../agent/lib/schema";

const SF = { ciudad: "San Francisco", pais: "EE.UU.", lat: 37.77, lon: -122.42 };

const muestra = Edicion.parse({
  numero: 4,
  fecha: "2026-12-02",
  principal: [
    {
      id: "skills",
      kicker: "Claude Code, Vercel y Figma · skills",
      titulo: {
        es: "En ocho días, Claude Code, Figma y Vercel habilitaron publicar e instalar skills",
        en: "In eight days, Claude Code, Figma and Vercel enabled publishing and installing skills",
      },
      resumen: {
        es: "Entre el 25 de noviembre y el 2 de diciembre, tres empresas distintas sumaron formas de distribuir skills entre herramientas y equipos.",
        en: "Between November 25 and December 2, three different companies added ways to distribute skills across tools and teams.",
      },
      hechos: [
        { es: "**25 de noviembre**: Claude Code **2.1.332** acepta skills servidas por servidores MCP.", en: "**November 25**: Claude Code **2.1.332** accepts skills served by MCP servers.", confirman: [0] },
        { es: "**30 de noviembre**: Figma habilita publicar plantillas y skills a un espacio de trabajo.", en: "**November 30**: Figma enables publishing templates and skills to a workspace.", confirman: [1] },
        { es: "Ninguno de los tres anuncios menciona a los otros dos.", en: "None of the three announcements mentions the other two.", confirman: [0, 1] },
      ],
      contraste: [],
      cruce: true,
      origen: "Changelogs y un repost de shadcn",
      figura: { tipo: "nodos", epigrafe: { es: "Lo mismo viajando entre herramientas distintas.", en: "The same thing travelling between different tools." } },
      para_mthd: {
        es: ["Las skills del estudio dejan de ser archivos sueltos en cada repo y pasan a ser algo que se publica una vez."],
        en: ["The studio's skills stop being loose files in every repo and become something you publish once."],
      },
      fuentes: [
        { titulo: "changelog de Claude Code", url: "https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md", primaria: true, tipo: "primaria" },
        { titulo: "Figma, release notes", url: "https://www.figma.com/release-notes/", primaria: true, tipo: "primaria" },
      ],
      lugar: { ...SF, motivo: "sede de Anthropic, Figma y Vercel" },
      otros_lugares: [],
    },
  ],
  breves: [
    {
      id: "mschf",
      kicker: "MSCHF · drop",
      titulo: { es: "The Zeta Set vuelve el 9 de diciembre por 24 horas", en: "The Zeta Set returns on December 9 for 24 hours" },
      hechos: [{ es: "**The Zeta Set** vuelve el **9 de diciembre** por 24 horas.", en: "**The Zeta Set** returns on **December 9** for 24 hours.", confirman: [0] }],
      fuentes: [{ titulo: "Wizards, Chaos Vault", url: "https://magic.wizards.com/en/news", primaria: true, tipo: "primaria" }],
      origen: "Lo mandó Santi al grupo",
      lugar: { ciudad: "Nueva York", pais: "EE.UU.", lat: 40.71, lon: -74.01, motivo: "sede de MSCHF" },
    },
  ],
  inspiracion: [],
  correcciones: {
    es: ["Vista previa local con contenido de la edición 004 en el formato nuevo. No es una edición real."],
    en: ["Local preview with content from issue 004 in the new format. Not a real issue."],
  },
});

const PUERTO = Number(process.env.PORT ?? 4050);
createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PUERTO}`);
  try {
    if (url.pathname === "/" || url.pathname === "/eve/v1/diario") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(renderMapa({ puntos: puntosDeEdiciones([muestra]), ultima: 4 }));
    } else if (url.pathname === "/eve/v1/diario/radar.json") {
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(await radar(48)));
    } else if (url.pathname.startsWith("/eve/v1/diario/e/")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
      res.end(renderEdicion(muestra, [0, 1, 2, 3, 4], true));
    } else {
      res.writeHead(404).end("no");
    }
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
}).listen(PUERTO, () => console.log(`Vista previa en http://localhost:${PUERTO}`));

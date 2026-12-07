// Genera una edición de muestra con contenido real de la 004 y la renderiza a HTML,
// para revisar el diseño sin gastar en el modelo. Uso: npm run vista-previa
// Deja el archivo en .data/vista-previa.html
import { mkdir, writeFile } from "node:fs/promises";
import { renderEdicion } from "../agent/lib/render";
import { Edicion } from "../agent/lib/schema";

const muestra = Edicion.parse({
  numero: 4,
  fecha: "2026-12-02",
  principal: [
    {
      id: "skills",
      kicker: "Claude Code, Vercel y Figma · skills",
      titulo: {
        es: "En ocho días, tres empresas distintas convirtieron la skill en la unidad que se publica y se instala. Ninguna lo contó junto",
        en: "In eight days, three different companies turned the skill into the unit you publish and install. None of them told it together",
      },
      cruce: true,
      origen: "Changelogs y un repost de shadcn",
      figura: { tipo: "nodos", epigrafe: { es: "Lo mismo viajando entre herramientas distintas.", en: "The same thing travelling between different tools." } },
      cuerpo: {
        es: [
          "Por separado, los tres anuncios se leen como mejoras menores de producto. Puestos en fila dicen otra cosa.",
          "**El 25 de noviembre**, Claude Code **2.1.332** empezó a aceptar **skills servidas por los servidores MCP**.",
          "**El 30**, Figma habilitó **publicar plantillas y skills a un espacio de trabajo**.",
        ],
        en: [
          "Taken one by one, the three announcements read like minor product updates. Lined up, they say something else.",
          "**On November 25**, Claude Code **2.1.332** started accepting **skills served by MCP servers**.",
          "**On the 30th**, Figma enabled **publishing templates and skills to a workspace**.",
        ],
      },
      para_mthd: {
        es: ["Las skills del estudio dejan de ser archivos sueltos en cada repo y pasan a ser algo que se publica una vez."],
        en: ["The studio's skills stop being loose files in every repo and become something you publish once."],
      },
      fuentes: [
        { titulo: "changelog de Claude Code", url: "https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md", primaria: true },
        { titulo: "Figma, release notes", url: "https://www.figma.com/release-notes/", primaria: true },
      ],
    },
    {
      id: "review",
      kicker: "Claude Code · 2.1.334",
      titulo: {
        es: "Las reglas de revisión ahora bajan por carpeta",
        en: "Review rules now cascade per folder",
      },
      figura: { tipo: "salto", epigrafe: { es: "Un cambio de versión.", en: "A version change." } },
      cuerpo: {
        es: ["**/code-review ahora lee archivos REVIEW.md por carpeta**."],
        en: ["**/code-review now reads REVIEW.md files per folder**."],
      },
      para_mthd: {
        es: ["Un **REVIEW.md** por proyecto evita repetir las mismas correcciones."],
        en: ["One **REVIEW.md** per project saves repeating the same corrections."],
      },
      fuentes: [{ titulo: "changelog de Claude Code", url: "https://raw.githubusercontent.com/anthropics/claude-code/main/CHANGELOG.md", primaria: true }],
    },
  ],
  breves: [
    {
      id: "mschf",
      kicker: "MSCHF · drop",
      titulo: { es: "Faltan siete días", en: "Seven days to go" },
      texto: { es: ["**The Zeta Set** vuelve el **9 de diciembre** por 24 horas."], en: ["**The Zeta Set** returns on **December 9** for 24 hours."] },
      fuentes: [{ titulo: "Wizards, Chaos Vault", url: "https://magic.wizards.com/en/news", primaria: true }],
      origen: "Lo mandó Santi al grupo",
    },
  ],
  inspiracion: [
    {
      id: "r1",
      titulo: "Referencia de muestra",
      autor: "Are.na",
      url: "https://www.are.na/mthd-405",
      por_que: { es: "Lugar donde va la sección de inspiración.", en: "Where the inspiration section goes." },
      canal: "mthd-405",
    },
  ],
  correcciones: {
    es: ["Esta es una vista previa local con contenido de la edición 004."],
    en: ["This is a local preview with content from issue 004."],
  },
});

await mkdir(".data", { recursive: true });
await writeFile(".data/vista-previa.html", renderEdicion(muestra, [0, 1, 2, 3, 4], true));
console.log("Listo: .data/vista-previa.html");

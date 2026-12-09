import { z } from "zod";

// Texto bilingüe: el diario sale en español y se puede pasar a inglés con un botón.
export const Bi = z.object({
  es: z.string().min(1),
  en: z.string().min(1),
});
export type Bi = z.infer<typeof Bi>;

// Párrafos: se permite **negrita** para marcar la palabra que importa.
const Parrafos = z.object({
  es: z.array(z.string().min(1)).min(1),
  en: z.array(z.string().min(1)).min(1),
});

export const Fuente = z.object({
  titulo: z.string().min(1),
  url: z.string().url(),
  primaria: z.boolean().describe("true si es la fuente original (changelog, newsroom, repo, post del autor)."),
  tipo: z
    .enum(["primaria", "medio", "redes", "comunidad"])
    .default("medio")
    .describe("primaria: la empresa o persona que lo hizo. medio: prensa. redes: X, Bluesky. comunidad: Hacker News, foros."),
  interes: z
    .string()
    .optional()
    .describe("Interés conocido y documentado de la fuente en el tema (ej. 'medio financiado por la industria cripto', 'es la empresa que lo vende'). Solo si está documentado."),
});

// Un hecho: una frase verificable, sin adjetivos de valor ni opinión. Dice qué fuentes lo confirman.
export const Hecho = z.object({
  es: z.string().min(1),
  en: z.string().min(1),
  confirman: z
    .array(z.number().int().nonnegative())
    .min(1)
    .describe("Índices (desde 0) en `fuentes` de las fuentes que dicen esto. Fuentes que se copian entre sí cuentan como una."),
});

export const Figura = z.object({
  tipo: z
    .enum(["nodos", "salto", "onda", "grilla"])
    .describe(
      "Ilustración generativa en dithering: nodos (cosas conectándose), salto (un cambio brusco, un número que se mueve), onda (señal, audio, ruido), grilla (estructura, espacio, 3D).",
    ),
  epigrafe: Bi,
});

// Dónde pasa la noticia, para el globo. Si pasa en un lugar físico, ahí. Si es digital, la sede
// de la empresa, estudio o persona de la que se habla (Vercel → San Francisco, Mercado Libre → Buenos Aires).
export const Lugar = z.object({
  ciudad: z.string().min(1).describe("Ciudad en castellano, ej. 'San Francisco', 'Buenos Aires', 'Milán'"),
  pais: z.string().min(1).describe("País en castellano, corto: 'EE.UU.', 'Argentina', 'Reino Unido'"),
  lat: z.number().min(-90).max(90).describe("Latitud de la ciudad, dos decimales"),
  lon: z.number().min(-180).max(180).describe("Longitud de la ciudad, dos decimales"),
  motivo: z
    .string()
    .min(1)
    .describe("Por qué ahí, en pocas palabras: 'pasa en Milán', 'sede de Vercel', 'donde vive la artista'"),
});
export type Lugar = z.infer<typeof Lugar>;

export const Involucrado = z.object({ nombre: z.string().min(1), rol: z.string().min(1) });

export const Nota = z.object({
  id: z.string().min(1).describe("slug corto, único en la edición"),
  kicker: z.string().min(1).describe("Empresa o persona · tema, ej. 'Vercel · AI Gateway'"),
  titulo: Bi.describe("Dice el hecho principal. Sin adjetivos de valor."),
  resumen: Bi.describe("Una o dos frases: qué pasó, quién, cuándo, dónde. Solo hechos."),
  hechos: z.array(Hecho).min(2).max(7).describe("Los hechos en viñetas, del más importante al menos."),
  contraste: z
    .array(Bi)
    .max(4)
    .default([])
    .describe("Dónde las fuentes no coinciden o qué dice cada parte interesada, atribuido: 'La empresa dice X; Reuters reporta Y'."),
  quien_primero: z
    .object({ fuente: z.string(), cuando: z.string().describe("ISO o 'hace 3 h'"), url: z.string().url().optional() })
    .optional()
    .describe("Quién lo publicó primero, si se sabe (sale de los temas calientes del cronista)."),
  figura: Figura.optional(),
  para_mthd: Parrafos.describe(
    "Cómo le sirve al estudio: mercado, herramientas, clientes, proyectos. Va aparte de los hechos y se marca como lectura del estudio.",
  ),
  fuentes: z.array(Fuente).min(1),
  involucrados: z
    .object({ es: z.array(Involucrado).max(5), en: z.array(Involucrado).max(5) })
    .optional()
    .describe("Hasta cinco empresas o personas que aparecen en la nota, cada una con su papel en una frase corta, en los dos idiomas."),
  sin_verificar: Bi.optional().describe("Lo que no se pudo confirmar en fuente primaria."),
  origen: z
    .string()
    .optional()
    .describe("De dónde salió la señal: 'Lo mandó Santi al grupo', 'Hacker News', 'changelog de Vercel', etc."),
  cruce: z.boolean().default(false).describe("true si la nota conecta fuentes que ninguna dice junta."),
  lugar: Lugar.describe("Dónde pasa, para el globo. Si es un cruce, el lugar del anuncio más fuerte."),
  otros_lugares: z
    .array(Lugar)
    .max(4)
    .default([])
    .describe("Si la nota cruza cosas que pasan en otras ciudades, esas ciudades (el globo las une con un arco)."),
});

export const Breve = z.object({
  id: z.string().min(1),
  kicker: z.string().min(1),
  titulo: Bi,
  hechos: z.array(Hecho).min(1).max(3),
  fuentes: z.array(Fuente).min(1),
  origen: z.string().optional(),
  lugar: Lugar.describe("Dónde pasa, para el globo."),
});

export const Inspiracion = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1).describe("Nombre de la obra, proyecto o bloque"),
  autor: z.string().optional().describe("Autor o estudio, si se conoce"),
  url: z.string().url().describe("Link a la fuente original"),
  imagen: z.string().url().optional().describe("URL de la imagen tal como la sirve la fuente (no se re-sube)"),
  por_que: Bi.describe("Una línea: por qué entra, en el criterio del estudio"),
  canal: z.string().optional().describe("Canal de Are.na u origen"),
  lugar: Lugar.optional().describe("Dónde vive o trabaja el autor, si se sabe con certeza. Si no, se omite."),
});

export const Edicion = z.object({
  numero: z.number().int().nonnegative(),
  fecha: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  principal: z.array(Nota).min(1).max(5).describe("La primera es la portada."),
  breves: z.array(Breve).max(8).default([]),
  inspiracion: z.array(Inspiracion).max(12).default([]),
  correcciones: Parrafos.optional().describe("Errores, cosas que no entraron y por qué, y pendientes de ediciones anteriores."),
  pendientes: z
    .array(z.string())
    .default([])
    .describe("Datos que siguen sin confirmar y hay que seguir mirando en la próxima edición."),
});
export type Edicion = z.infer<typeof Edicion>;
export type Nota = z.infer<typeof Nota>;

export type EstadoEdicion = "borrador" | "publicada";

export interface EdicionGuardada {
  estado: EstadoEdicion;
  creada: string;
  publicada?: string;
  edicion: Edicion;
}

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
});

export const Figura = z.object({
  tipo: z
    .enum(["nodos", "salto", "onda", "grilla"])
    .describe(
      "Ilustración generativa en dithering: nodos (cosas conectándose), salto (un cambio brusco, un número que se mueve), onda (señal, audio, ruido), grilla (estructura, espacio, 3D).",
    ),
  epigrafe: Bi,
});

export const Nota = z.object({
  id: z.string().min(1).describe("slug corto, único en la edición"),
  kicker: z.string().min(1).describe("Empresa o persona · tema, ej. 'Vercel · AI Gateway'"),
  titulo: Bi,
  cuerpo: Parrafos,
  figura: Figura.optional(),
  para_mthd: Parrafos.describe("Qué hace el estudio con esto, concreto y atado a sus proyectos."),
  fuentes: z.array(Fuente).min(1),
  sin_verificar: Bi.optional().describe("Lo que no se pudo confirmar en fuente primaria."),
  origen: z
    .string()
    .optional()
    .describe("De dónde salió la señal: 'Lo mandó Santi al grupo', 'Hacker News', 'changelog de Vercel', etc."),
  cruce: z.boolean().default(false).describe("true si la nota conecta fuentes que ninguna dice junta."),
});

export const Breve = z.object({
  id: z.string().min(1),
  kicker: z.string().min(1),
  titulo: Bi,
  texto: Parrafos,
  fuentes: z.array(Fuente).min(1),
  origen: z.string().optional(),
});

export const Inspiracion = z.object({
  id: z.string().min(1),
  titulo: z.string().min(1).describe("Nombre de la obra, proyecto o bloque"),
  autor: z.string().optional().describe("Autor o estudio, si se conoce"),
  url: z.string().url().describe("Link a la fuente original"),
  imagen: z.string().url().optional().describe("URL de la imagen tal como la sirve la fuente (no se re-sube)"),
  por_que: Bi.describe("Una línea: por qué entra, en el criterio del estudio"),
  canal: z.string().optional().describe("Canal de Are.na u origen"),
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

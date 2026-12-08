// Muestra qué tira el filtro anti slop, los temas que levantan varias fuentes y quién llegó primero.
// Uso: npx tsx scripts/probar-cruces.ts
import { filtrar } from "../agent/lib/antislop";
import { cruzar } from "../agent/lib/cruces";
import { leerTodo } from "../agent/lib/lectores";
const { items } = await leerTodo({ horas: 48 });
const f = filtrar(items);
const out: string[] = [`${items.length} items · pasan ${f.pasan.length} · descartados ${f.descartes.length}`];
out.push(...Object.entries(f.porMotivo).map(([m, n]) => `  ${n}  ${m}`));
for (const d of f.descartes) out.push(`    x [${d.motivo}] [${d.fuente}] ${d.titulo.slice(0, 80)}`);
const { temas, primeros } = cruzar(f.pasan);
out.push(`\n${temas.length} temas cruzados`);
for (const t of temas.slice(0, 25)) {
  out.push(`\n[${t.calor.toFixed(1)}] ${t.etiqueta}  — primero: ${t.primero.fuente}${t.ventaja_min != null ? ` (+${t.ventaja_min} min)` : ""}`);
  for (const x of t.items) out.push(`    ${(x.fecha ?? "").slice(5, 16)} [${x.fuente}] ${x.titulo.slice(0, 80)}`);
}
out.push("\nQuién llega primero:", ...primeros.map((p) => `  ${p.veces}  ${p.fuente}${p.ventaja_media_min != null ? ` (ventaja media ${p.ventaja_media_min} min)` : ""}`));
process.stdout.write(out.join("\n") + "\n");

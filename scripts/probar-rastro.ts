// Muestra los temas calientes con su rastro: a quién cita cada nota. Uso: npx tsx scripts/probar-rastro.ts
import { radar } from "../agent/lib/radar";
const d = await radar(48);
const out: string[] = [`${d.revisados} revisadas · ${d.temas.length} temas`];
for (const t of d.temas.slice(0, 10)) {
  out.push(`\n${t.etiqueta} [${t.rastro?.veredicto}] comunes: ${t.rastro?.comunes.join(", ")}`);
  for (const it of t.rastro?.items ?? []) out.push(`   ${it.fuente.padEnd(16)} ${it.citas.leida ? "" : "(no se pudo leer) "}cita: ${it.citas.dominios.map((x) => x.dominio).join(", ")}`);
}
process.stdout.write(out.join("\n") + "\n");

// Muestra qué entra a la portada y qué queda afuera, con puntaje y razones.
// Uso: npx tsx scripts/probar-curaduria.ts [tema]
import { radar } from "../agent/lib/radar";

const t0 = Date.now();
const r = await radar(48);
const tema = process.argv[2];
const notas = r.notas.filter((n) => !tema || n.tema === tema);
const portada = notas.filter((n) => n.portada);
console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s · ${r.notas.length} notas · ${portada.length} en portada · ${r.cruces.length} cruces · con imagen ${r.notas.filter((n) => n.imagen).length}`);
console.log("errores:", r.errores.map((e) => `${e.fuente}: ${e.error}`).join(" | ") || "ninguno");
const fila = (n: (typeof notas)[number]) =>
  `${n.puntaje.toFixed(1).padStart(5)} ${n.tema.padEnd(7)} ${n.confirmacion.padEnd(15)} ${n.imagen ? "img" : "   "} [${n.fuente}] ${n.titulo.slice(0, 90)}  {${n.razones.join("; ")}}`;
console.log("\nPORTADA");
for (const n of portada) console.log(fila(n));
console.log("\nAFUERA (los 30 más cerca del umbral)");
for (const n of notas.filter((n) => !n.portada).slice(0, 30)) console.log(fila(n));

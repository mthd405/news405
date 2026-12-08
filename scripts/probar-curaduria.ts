// Muestra el recorte, la ampliada y lo que queda afuera, con puntaje y razones.
// Uso: npx tsx scripts/probar-curaduria.ts [tema]
import { radar } from "../agent/lib/radar";

const t0 = Date.now();
const r = await radar(48);
const tema = process.argv[2];
const notas = r.notas.filter((n) => !tema || n.tema === tema);
const recorte = notas.filter((n) => n.portada);
const ampliada = notas.filter((n) => n.ampliada);
console.log(`${((Date.now() - t0) / 1000).toFixed(1)} s · ${r.notas.length} notas · recorte ${recorte.length} · ampliada ${ampliada.length} · under en recorte ${recorte.filter((n) => n.under).length}`);
console.log("errores:", r.errores.map((e) => `${e.fuente}: ${e.error}`).join(" | ") || "ninguno");
const fila = (n: (typeof notas)[number]) =>
  `${n.puntaje.toFixed(1).padStart(5)} ${n.tema.padEnd(7)} ${n.under ? "UNDER" : "     "} [${n.fuente}] ${n.titulo.slice(0, 90)}  {${n.razones.join("; ")}}`;
console.log("\nRECORTE");
for (const n of recorte) console.log(fila(n));
console.log("\nAMPLIADA");
for (const n of ampliada) console.log(fila(n));
console.log("\nAFUERA (los 25 más cerca)");
for (const n of notas.filter((n) => !n.portada && !n.ampliada).slice(0, 25)) console.log(fila(n));

// Prueba todas las fuentes fijas y muestra cuántos items trajo cada una y cuáles fallan.
// Uso: npm run probar-fuentes   (opcional: horas como argumento, ej. npm run probar-fuentes -- 72)
import { leerTodo } from "../agent/lib/lectores";

const horas = Number(process.argv[2] ?? 48);
const r = await leerTodo({ horas });
const porFuente = new Map<string, number>();
for (const i of r.items) porFuente.set(i.fuente, (porFuente.get(i.fuente) ?? 0) + 1);
console.log(`\nÚltimas ${horas} horas: ${r.items.length} items\n`);
for (const [f, n] of [...porFuente].sort((a, b) => b[1] - a[1])) console.log(`  ${String(n).padStart(3)}  ${f}`);
if (r.errores.length) {
  console.log(`\nFallaron ${r.errores.length}:`);
  for (const e of r.errores) console.log(`  x  ${e.fuente}: ${e.error}`);
}
console.log("\nPrimeros 10:");
for (const i of r.items.slice(0, 10)) console.log(`  - [${i.fuente}] ${i.titulo}\n    ${i.url}`);

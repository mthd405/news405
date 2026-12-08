// Muestra los cruces (lo que publican varias fuentes) con sus items. Uso: npx tsx scripts/probar-cruces.ts
import { filtrar } from "../agent/lib/antislop";
import { cruzar } from "../agent/lib/cruces";
import { leerTodo } from "../agent/lib/lectores";

const { items } = await leerTodo({ horas: 48 });
const { temas } = cruzar(filtrar([...new Map(items.map((i) => [i.url, i])).values()]).pasan);
for (const t of temas) {
  console.log(`\n${t.fuentes.length} medios · ${t.etiqueta}`);
  for (const i of t.items) console.log(`   [${i.fuente}] ${i.titulo.slice(0, 100)}`);
}

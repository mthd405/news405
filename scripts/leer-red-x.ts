// Lee la red del estudio en X a mano (lo mismo que hacen las tareas de la madrugada) y la guarda en
// el store local (.data/red-x.json), o en Vercel Blob si está BLOB_READ_WRITE_TOKEN.
//   npx tsx scripts/leer-red-x.ts [desde] [hasta]
import { leerRed, itemsDeRed } from "../agent/lib/redx";
import { RED_X } from "../agent/lib/x";
(async () => {
  const [a, b] = process.argv.slice(2).map(Number);
  const r = await leerRed(RED_X.slice(a || 0, b || RED_X.length));
  console.log(`${r.ok} leídas, ${r.mal.length} fallaron: ${r.mal.join(", ")}`);
  const items = await itemsDeRed(new Date(Date.now() - 48 * 3.6e6));
  console.log(`${items.length} posts pasan a la curaduría`);
  for (const it of items.slice(0, 40)) console.log(`${it.puntaje ?? 0}\t${it.fuente}\t${it.ecos?.join(",") ?? ""}\t${it.titulo.slice(0, 90)}`);
})();

// Muestra cómo el radar ubica en el globo lo que entra de las fuentes. Uso: npx tsx scripts/probar-radar.ts
import { radar } from "../agent/lib/radar";
const { puntos, sinLugar } = await radar(48);
const porCiudad = new Map<string, number>();
for (const p of puntos) porCiudad.set(p.lugar.ciudad, (porCiudad.get(p.lugar.ciudad) ?? 0) + 1);
console.log(`${puntos.length} ubicados, ${sinLugar} sin lugar`);
console.log([...porCiudad].sort((a, b) => b[1] - a[1]).map(([c, n]) => `${n} ${c}`).join(" · "));
for (const p of puntos.slice(0, 40)) console.log(`  ${p.lugar.ciudad.padEnd(16)} ${p.motivo.padEnd(34)} [${p.fuente}] ${p.titulo.slice(0, 70)}`);

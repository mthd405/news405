// El resumen de cada nota del radar, sin modelo: un abstract y un punteo. Al abrir una nota, lo
// primero que se lee es esto; después, quién la publicó primero, quién la levantó y el link a la nota
// completa.
//
// El abstract es la bajada del medio (o, si no tiene, el primer párrafo). El punteo son hasta cuatro
// frases textuales de la nota, las que más dicen: con cifras, con los nombres del título, de arriba.
// Van en el idioma original y marcadas como textuales.

const VACIAS = new Set(
  "the a an and or of to in on for with from by at as is are was were be its it this that new how why what who when your our their says said will can has have had more than into over after about".split(" "),
);

function terminos(t: string): Set<string> {
  return new Set(
    t
      .toLowerCase()
      .split(/[^\p{L}\p{N}$%.]+/u)
      .filter((w) => w.length >= 3 && !VACIAS.has(w)),
  );
}

function frases(parrafo: string): string[] {
  return parrafo
    .split(/(?<=[.!?…])\s+(?=[\p{Lu}“"‘'(\d])/u)
    .map((s) => s.trim())
    .filter(Boolean);
}

function corta(t: string, max: number): string {
  if (t.length <= max) return t;
  const c = t.slice(0, max);
  const fin = Math.max(c.lastIndexOf(". "), c.lastIndexOf("; "));
  return (fin > max * 0.6 ? c.slice(0, fin + 1) : c.replace(/\s+\S*$/, "") + "…").trim();
}

export function resumir(titulo: string, bajada: string | undefined, parrafos: string[] = []): { abstract?: string; puntos: string[] } {
  const b = (bajada ?? "").trim();
  const abstract = b.length >= 60 ? corta(b, 320) : parrafos[0] ? corta(parrafos[0], 320) : b || undefined;
  const delTitulo = terminos(titulo);
  const yaDicho = terminos(abstract ?? "");

  const candidatas: Array<{ t: string; pos: number; p: number }> = [];
  let pos = 0;
  for (const par of parrafos) {
    for (const f of frases(par)) {
      pos++;
      if (f.length < 50 || f.length > 260) continue;
      // Restos de widgets y menús: palabras pegadas ("FinanceGoogle"), casilleros, pocos espacios.
      if ((f.match(/\p{Ll}\p{Lu}|\d\p{Lu}\p{Ll}/gu) ?? []).length >= 2 || /_{2,}|·\S|\|/.test(f)) continue;
      if ((f.match(/\s/g) ?? []).length < f.length / 9) continue;
      if (/opens in a new window|originally (shared|published)|can be read here|npx |npm |```/i.test(f)) continue;
      if (!/[.!…”"’)]$/.test(f)) continue;
      if (abstract && (abstract.includes(f.slice(0, 40)) || f.includes(abstract.slice(0, 40)))) continue;
      // Las citas textuales largas y las preguntas no resumen: dicen lo que opina alguien.
      if (/^[“"‘']|\?$/.test(f)) continue;
      const ts = terminos(f);
      let p = 0;
      if (/\d/.test(f)) p += 2; // cifras, fechas, precios
      for (const w of ts) if (delTitulo.has(w)) p += 1.2;
      let repetidas = 0;
      for (const w of ts) if (yaDicho.has(w)) repetidas++;
      p -= Math.max(0, repetidas - 3) * 0.4; // si repite el abstract, no agrega
      p += Math.max(0, 2 - pos * 0.15); // lo de arriba de la nota pesa más
      if (/\b(said|says|told|according to|dijo|según)\b/i.test(f)) p -= 0.6;
      candidatas.push({ t: f, pos, p });
    }
  }
  const puntos = candidatas
    .sort((a, b) => b.p - a.p)
    .slice(0, 4)
    .sort((a, b) => a.pos - b.pos)
    .map((c) => corta(c.t, 240));
  return { abstract, puntos };
}

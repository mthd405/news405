// El resumen de cada nota del radar, sin modelo: un brief y un punteo. Al abrir una nota, lo
// primero que se lee es esto; después, quién la publicó primero, quién la levantó y el link a la nota
// completa.
//
// El brief tiene de dos a cuatro párrafos (si la nota se puede leer; si no, queda la bajada sola): la bajada del medio (o, si no tiene, el primer párrafo) y
// después los párrafos de arriba de la nota, cada uno con sus frases que cuentan hechos. La mayoría
// queda en dos o tres; cuatro solo cuando la nota es muy completa. Nada de opinión: se saltean las
// frases en primera persona, con adjetivos de valor, conjeturas, preguntas y declaraciones. El punteo
// son hasta cuatro frases más, las que más dicen y no están en el brief. Todo textual, en el idioma
// original.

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

// Una frase sirve si es texto de la nota y no un resto de la página (menús, widgets, código, créditos).
function limpia(f: string): boolean {
  if (f.length < 50 || f.length > 300) return false;
  // Restos de widgets y menús: palabras pegadas ("FinanceGoogle"), casilleros, pocos espacios.
  if ((f.match(/\p{Ll}\p{Lu}|\d\p{Lu}\p{Ll}/gu) ?? []).length >= 2 || /_{2,}|·\S|\|/.test(f)) return false;
  if ((f.match(/\s/g) ?? []).length < f.length / 9) return false;
  if (/opens in a new window|originally (shared|published)|can be read here|npx |npm |```|subscribe|newsletter|sign up|cookies?\b|all rights reserved|click here|read more/i.test(f)) return false;
  if (!/[.!…”"’)]$/.test(f)) return false;
  return true;
}

// Opinión, no hecho: primera persona, valoraciones, conjeturas, preguntas, citas y declaraciones.
const OPINION = new RegExp(
  [
    String.raw`\b(I|I'm|I've|we|we're|we've|my|our|us|me)\b`,
    String.raw`\b(perhaps|arguably|probably|likely|seems?|appears? to|might|should|would argue|could be)\b`,
    String.raw`\b(interesting(ly)?|surprising(ly)?|annoying|exciting|impressive|amazing|stunning|incredible|beautiful|gorgeous|brilliant|clever|cute|delightful|awesome|great|best|worst|love|hate|favorite|unfortunately|fortunately|sadly|hopefully|of course|clearly|obviously|frankly|honestly|undoubtedly|remarkabl[ey]|game-?changer|must-see|shines?)\b`,
    String.raw`\b(said|says|told|according to|dijo|según|opina|cree que)\b`,
  ].join("|"),
  "i",
);
const esOpinion = (f: string) => OPINION.test(f.replace(/“[^”]*”|"[^"]*"/g, "")) || /^[“"‘']|\?$/.test(f);

export function resumir(titulo: string, bajada: string | undefined, parrafos: string[] = []): { abstract?: string; puntos: string[] } {
  const b = (bajada ?? "").trim();
  const primero = b.length >= 60 ? corta(b, 480) : parrafos[0] ? corta(parrafos[0], 480) : b || undefined;
  const repite = (f: string) => !!primero && (primero.includes(f.slice(0, 40)) || f.includes(primero.slice(0, 40)));

  // Cada párrafo del brief sale de un párrafo de la nota: sus frases de hechos, hasta tres. Los cortos
  // se juntan con el siguiente. Cuatro párrafos en total solo si la nota tiene mucho para contar.
  const usables = parrafos.map((p) => frases(p).filter((f) => limpia(f) && !esOpinion(f) && !repite(f)));
  // Dos párrafos en total si la nota da para poco, tres si da para más, cuatro si es muy completa.
  const conHechos = usables.filter((fs) => fs.length).length;
  const maxParrafos = conHechos >= 12 ? 3 : conHechos >= 7 ? 2 : 1;
  const cuerpo: string[] = [];
  const usadas = new Set<string>();
  let actual: string[] = [];
  let total = (primero ?? "").length;
  for (const fs of usables) {
    if (cuerpo.length >= maxParrafos || total >= 1600) break;
    for (const f of fs.slice(0, 3)) {
      if (actual.join(" ").length + f.length > 520) break;
      actual.push(f); usadas.add(f); total += f.length + 1;
    }
    if (actual.join(" ").length >= 160) { cuerpo.push(actual.join(" ")); actual = []; }
  }
  if (actual.length && cuerpo.length < maxParrafos && actual.join(" ").length >= 80) cuerpo.push(actual.join(" "));
  const brief = [primero, ...cuerpo].filter(Boolean) as string[];
  const abstract = brief.length ? brief.join("\n\n") : undefined;

  const delTitulo = terminos(titulo);
  const yaDicho = terminos(abstract ?? "");
  const candidatas: Array<{ t: string; pos: number; p: number }> = [];
  let pos = 0;
  for (const par of parrafos) {
    for (const f of frases(par)) {
      pos++;
      if (!limpia(f) || usadas.has(f) || repite(f) || esOpinion(f)) continue;
      const ts = terminos(f);
      let p = 0;
      if (/\d/.test(f)) p += 2; // cifras, fechas, precios
      for (const w of ts) if (delTitulo.has(w)) p += 1.2;
      let repetidas = 0;
      for (const w of ts) if (yaDicho.has(w)) repetidas++;
      p -= Math.max(0, repetidas - 3) * 0.4; // si repite el brief, no agrega
      p += Math.max(0, 2 - pos * 0.15); // lo de arriba de la nota pesa más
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

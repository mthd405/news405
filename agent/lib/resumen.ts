// El resumen de cada nota del radar, sin modelo: un brief y un punteo. Al abrir una nota, lo
// primero que se lee es esto; después, quién la publicó primero, quién la levantó y el link a la nota
// completa.
//
// El brief tiene dos o tres párrafos (si la nota se puede leer; si no, queda la bajada sola): la bajada
// del medio (o, si no tiene o viene cortada, el primer párrafo) y después los párrafos de arriba de la
// nota, cada uno con sus frases que cuentan hechos. Tres solo cuando la nota es completa: no matar de
// texto. Nada de opinión: se saltean las frases en primera persona, con adjetivos de valor,
// conjeturas, preguntas y declaraciones. Tampoco instrucciones ("Set…", "Try…"), avisos del sitio
// (suscripción, contacto, publicidad) ni frases cortadas a mitad de una cita. El punteo son hasta
// cuatro frases más, las que más dicen, no están en el brief y se entienden solas. Todo textual, en el
// idioma original.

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

// "Mr. Baby", "Dr. Smith": la abreviatura no corta la frase.
export function frases(parrafo: string): string[] {
  return parrafo
    .split(/(?<!(?:^|[^\p{L}])(?:Mr|Mrs|Ms|Dr|St|Jr|Sr|Sra|Inc|Co|vs|No)\.)(?<=[.!?…])\s+(?=[\p{Lu}“"‘'(\d])/u)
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
  if (f.length < 50 || f.length > 420) return false;
  // Restos de widgets y menús: palabras pegadas ("FinanceGoogle"), casilleros, pocos espacios.
  if ((f.match(/\p{Ll}\p{Lu}|\d\p{Lu}\p{Ll}/gu) ?? []).length >= 2 || /_{2,}|·\S|\|/.test(f)) return false;
  if ((f.match(/\s/g) ?? []).length < f.length / 9) return false;
  if (/opens in a new window|originally (shared|published)|can be read here|npx |npm |```|subscribe|newsletter|sign up|cookies?\b|all rights reserved|click here|read more/i.test(f)) return false;
  if (!/[.!…”"’)]$/.test(f)) return false;
  if (AVISO.test(f) || INSTRUCCION.test(f)) return false;
  // Pedazo de una cita: cierra comillas que no abrió.
  if ((f.match(/”/g) ?? []).length > (f.match(/“/g) ?? []).length || (f.match(/"/g) ?? []).length % 2) return false;
  return true;
}

// Avisos del sitio, no de la noticia: suscripción, contacto con el periodista, publicidad, links a docs.
const AVISO = /your subscription|payment has been received|contact or verify|\[email[^\]]*\]|\bon Signal\b|act on the news|go long or short|refer to the|see the [\w\s-]{0,40}(guide|docs|documentation|release notes)|model playground|this story (was|is) (supported|sponsored)|^(Update|Correction|Editor['’]s note)\b|^An? (screenshot|photo|still|image|view) (of|from)\b|tools for professionals/i;
// Instrucciones de uso (changelogs, docs): "Set the output size…", "Try it in…", "To install…".
const INSTRUCCION = /^(Set|Try|Use|Add|Click|Read|See|Visit|Download|Install|Sign|Check|Learn|Get|Join|Follow|Watch|Tap|Open|Go|Make|Type|Pick|Toggle|Head|Find|Explore|Discover|Start|Run|Enable|Update|Upgrade|Configure|Pass|Call|Import|Register|Apply|Book|Buy|Shop|Order) |^To \p{Ll}+ /u;
// Un punto del punteo se lee suelto: no puede arrancar colgado de la frase anterior.
const COLGADA = /^(But|However|Instead|Even then|Even so|That|This|These|Those|Together|Still|Also|And|Meanwhile|Besides|Yet|So|Then|Plus|Otherwise|Suddenly|Pero|Sin embargo|Además|Eso|Esto)\b|^\p{Ll}|^\(/u;

// Para comparar frases: sin diferencias de comillas, mayúsculas ni espacios.
const norm = (t: string) => t.replace(/[’‘]/g, "'").replace(/[“”]/g, '"').replace(/\s+/g, " ").toLowerCase();

// La bajada sirve si es texto del medio: no el contador de Hacker News, no un "[Watch]", no cortada.
function bajadaUtil(raw: string | undefined): { texto: string; cortada: boolean } {
  let b = (raw ?? "").replace(/\s*\[(Watch|Read|More|Video)[^\]]*\]\s*$/i, "").trim();
  if (/\b\d+ puntos, \d+ comentarios\b|https?:\/\//.test(b)) b = "";
  const cortada = /(…|\.\.\.)$/.test(b);
  if (cortada) {
    // Se queda hasta la última frase entera, si queda algo que se lea.
    const fin = Math.max(b.lastIndexOf(". "), b.lastIndexOf("! "), b.lastIndexOf("? "));
    if (fin >= 60) return { texto: b.slice(0, fin + 1), cortada: false };
  }
  return { texto: b, cortada };
}

// Opinión, no hecho: primera persona, valoraciones, conjeturas, preguntas, citas y declaraciones.
const OPINION = new RegExp(
  [
    String.raw`\b(I|I'm|I've|we|we're|we've|my|our|us|me)\b`,
    String.raw`\b(perhaps|arguably|probably|likely|seems?|appears? to|might|should|would argue|could be)\b`,
    String.raw`\b(interesting(ly)?|surprising(ly)?|annoying|exciting|impressive|amazing|stunning|incredible|beautiful|gorgeous|brilliant|clever|cute|delightful|awesome|great|best|worst|love|hate|favorite|unfortunately|fortunately|sadly|hopefully|of course|clearly|obviously|frankly|honestly|undoubtedly|remarkabl[ey]|game-?changer|must-see|shines?)\b`,
    String.raw`\b(said|says|told|added|noted|explained|claimed|according to|dijo|según|opina|cree que|agregó|explicó)\b`,
  ].join("|"),
  "i",
);
const esOpinion = (f: string) => OPINION.test(f.replace(/“[^”]*”|"[^"]*"/g, "")) || /^[“"‘']|\?$/.test(f);

// excluir: frases que el mismo sitio repite en todas sus notas (el "AI Gateway provides…" de cada
// changelog): no son de esta noticia.
export function resumir(titulo: string, bajada: string | undefined, parrafos: string[] = [], excluir?: Set<string>): { abstract?: string; puntos: string[] } {
  const { texto: b, cortada } = bajadaUtil(bajada);
  parrafos = parrafos.map((p) => frases(p).filter((f) => !excluir?.has(norm(f))).join(" ")).filter((p) => p.length >= 40);
  // El primer párrafo de la nota, sin avisos ni instrucciones; si no queda nada, tal cual.
  const p0 = parrafos[0] ? frases(parrafos[0]).filter((f) => !AVISO.test(f) && !INSTRUCCION.test(f)).join(" ") || parrafos[0] : undefined;
  const primero = b.length >= 60 && !(cortada && p0) ? corta(b, 480) : p0 ? corta(p0, 480) : b || undefined;
  const P = primero ? norm(primero) : "";
  const repite = (f: string) => !!P && (P.includes(norm(f).slice(0, 40)) || norm(f).includes(P.slice(0, 40)));

  // Cada párrafo del brief sale de un párrafo de la nota: sus frases de hechos, hasta tres. Los cortos
  // se juntan con el siguiente. Cuatro párrafos en total solo si la nota tiene mucho para contar.
  const usables = parrafos.map((p) => frases(p).filter((f) => limpia(f) && !esOpinion(f) && !repite(f)));
  // Dos párrafos en total; tres si la nota es completa. Nunca más: no matar de texto.
  const conHechos = usables.filter((fs) => fs.length).length;
  const maxParrafos = conHechos >= 7 ? 2 : 1;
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
      if (!limpia(f) || usadas.has(f) || repite(f) || esOpinion(f) || COLGADA.test(f)) continue;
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
    .slice(0, conHechos >= 12 ? 8 : conHechos >= 7 ? 6 : 4)
    .sort((a, b) => a.pos - b.pos)
    .map((c) => corta(c.t, 240));
  return { abstract, puntos };
}

// Frases que aparecen en dos o más páginas del mismo sitio: plantilla del sitio, no noticia.
export function repetidas(paginas: string[][]): Set<string> {
  const veces = new Map<string, number>();
  for (const ps of paginas) {
    const vistas = new Set(ps.flatMap(frases).map(norm).filter((f) => f.length >= 50));
    for (const f of vistas) veces.set(f, (veces.get(f) ?? 0) + 1);
  }
  return new Set([...veces].filter(([, n]) => n >= 2).map(([f]) => f));
}

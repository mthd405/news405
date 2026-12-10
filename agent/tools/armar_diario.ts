// El armado del diario: reparte el trabajo de la redacción entre los subagentes de eve y guarda lo que
// hacen. Lo dispara el schedule, cada 3 horas (agent/schedules/armado.ts).
//
//   0. El buscador (Haiku, con búsqueda web) encuentra dónde leer las notas que no se pudieron leer.
//   1. El editor de notas (Sonnet para las del recorte, Haiku para el resto) arma cada nota curada nueva, en castellano y en inglés. El código
//      revisa el formato y el idioma; si no cumple, se la pide de nuevo una vez.
//   2. El traductor (Haiku) pasa al inglés los datos que están escritos solo en castellano.
//      El titulero (Haiku) escribe en castellano y en inglés el título y la bajada de las notas curadas
//      que el editor todavía no armó: todo lo que se ve queda en el idioma del lector.
//      El conector (Haiku) junta las noticias curadas conectadas entre sí y ubica las que no tienen ciudad.
//   3. El redactor (Haiku) escribe los hilos que cambiaron.
//   4. El jefe de redacción (Sonnet) ordena el recorte de hoy, solo si cambió.
//
// Cada paso tiene tope por corrida. Lo hecho se guarda y no se vuelve a pagar.

import { defineWorkflowTool, type WorkflowToolContext } from "eve/tools";
import { z } from "zod";
import type { Editada, NotaEditada } from "../lib/editor";

const Version = z.object({
  titulo: z.string(),
  brief: z.array(z.string()),
  hechos: z.array(z.string()),
  involucrados: z.array(z.object({ nombre: z.string(), rol: z.string() })),
});
const BuscaSalida = z.object({ urls: z.array(z.string()) });
const NotaSalida = z.object({ alcanza: z.boolean(), es: Version, en: Version });
const OrdenSalida = z.object({ orden: z.array(z.string()), bajar: z.array(z.object({ id: z.string(), motivo: z.string() })) });
const TradSalida = z.object({ textos: z.array(z.object({ n: z.number(), en: z.string() })) });
const TitVersion = z.object({ titulo: z.string(), bajada: z.string() });
const TitSalida = z.object({ textos: z.array(z.object({ n: z.number(), es: TitVersion, en: TitVersion })) });
const ConSalida = z.object({
  hilos: z.array(z.object({ es: z.string(), en: z.string(), notas: z.array(z.number()) })),
  lugares: z.array(z.object({ n: z.number(), ciudad: z.string(), pais: z.string().optional(), lat: z.number().optional(), lon: z.number().optional() })),
});
const HiloTexto = z.object({ titulo: z.string(), parrafos: z.array(z.string()) });
const HiloSalida = z.object({ es: HiloTexto, en: HiloTexto });

type Salida = z.infer<typeof NotaSalida>;
type Ctx = WorkflowToolContext;

export default defineWorkflowTool({
  description:
    "Arma el diario: el editor de notas edita y traduce las notas nuevas, el traductor pasa al inglés los datos pendientes, el redactor escribe los hilos que cambiaron y el jefe de redacción ordena el recorte de hoy. Devuelve cuánto hizo cada uno.",
  inputSchema: z.object({}),
  async execute(_input, ctx) {
    "use workflow";
    await paso("revisando qué hay de nuevo", "checking what's new");
    const t = await tareas();

    // 0. El buscador, para las notas con poco texto: encuentra la fuente original u otro medio.
    let encontradas = 0;
    if (t.buscar.length) await paso(`buscando la fuente de ${t.buscar.length} ${t.buscar.length === 1 ? "nota" : "notas"}`, `finding the source of ${t.buscar.length} ${t.buscar.length === 1 ? "story" : "stories"}`);
    for (const b of t.buscar) {
      const r = await pedir(ctx, "buscador", b.mensaje, BuscaSalida);
      if (await leerLoEncontrado(b.url, b.largo, r?.urls ?? [])) encontradas++;
    }

    // 1. El editor de notas, de a cinco por vez.
    const editadas: Record<string, { firma: string; salida: Salida; ok: boolean }> = {};
    if (t.notas.length) await paso(`editando ${t.notas.length} ${t.notas.length === 1 ? "nota" : "notas"}`, `editing ${t.notas.length} ${t.notas.length === 1 ? "story" : "stories"}`);
    for (let i = 0; i < t.notas.length; i += 5) {
      const lote = t.notas.slice(i, i + 5);
      const res = await Promise.all(
        lote.map(async (p) => {
          let r = await pedir(ctx, "editor", p.mensaje, NotaSalida, p.modelo);
          let prob = r ? await revisar(r, p.hechos) : ["sin respuesta"];
          if (r && prob.length) {
            const r2 = await pedir(ctx, "editor", `${p.mensaje}\n\nTu versión anterior tenía estos problemas; corregilos:\n- ${prob.join("\n- ")}`, NotaSalida, p.modelo);
            if (r2) {
              r = r2;
              prob = await revisar(r2, p.hechos);
            }
          }
          return { p, r, ok: !!r && prob.length === 0 };
        }),
      );
      for (const { p, r, ok } of res) if (r) editadas[p.url] = { firma: p.firma, salida: r, ok };
    }
    await guardarNotas(editadas);

    // 2. El traductor, en tandas de 30 textos.
    let traducidos = 0;
    if (t.traducir.length) await paso("traduciendo", "translating");
    for (let i = 0; i < t.traducir.length; i += 30) {
      const tanda = t.traducir.slice(i, i + 30);
      const r = await pedir(ctx, "traductor", tanda.map((s, k) => `${k + 1}. ${s}`).join("\n"), TradSalida);
      const pares = (r?.textos ?? []).filter((x) => Number.isInteger(x.n) && x.n >= 1 && x.n <= tanda.length && x.en.trim()).map((x) => [tanda[x.n - 1], x.en.trim()] as [string, string]);
      if (pares.length) {
        await guardarTrad(Object.fromEntries(pares));
        traducidos += pares.length;
      }
    }

    // 2b. El titulero, en tandas de 20 notas.
    let titulares = 0;
    if (t.titular.length) await paso(`titulando ${t.titular.length} ${t.titular.length === 1 ? "nota" : "notas"}`, `writing ${t.titular.length} ${t.titular.length === 1 ? "headline" : "headlines"}`);
    for (let i = 0; i < t.titular.length; i += 20) {
      const tanda = t.titular.slice(i, i + 20);
      const r = await pedir(ctx, "titulero", tanda.map((x, k) => `${k + 1}. Publicado por: ${x.quien}\n   Título: ${x.titulo}${x.bajada ? `\n   Bajada: ${x.bajada}` : ""}`).join("\n"), TitSalida);
      // Sin emojis (sí ©, ® y ™). Lo que quedó en primera persona fuera de una cita ("our new model"), en el
      // título o en la bajada, se guarda como malo: no se muestra y se pide otra vez, hasta dos veces.
      const sinEmoji = (s: string) => s.replace(/(?![\u00A9\u00AE\u2122])[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim();
      const limpio = (v: { titulo: string; bajada: string }) => ({ titulo: sinEmoji(v.titulo), bajada: sinEmoji(v.bajada) });
      const fuera = (s: string) => s.replace(/“[^”]*”|"[^"]*"|«[^»]*»|‘[^’]*’/g, " ");
      const yo = /\b(we|we're|we've|our|ours|i'm|i've|nuestr[oa]s?|nosotros|lanzamos|presentamos|sacamos)\b/i;
      const hechos = (r?.textos ?? [])
        .filter((x) => Number.isInteger(x.n) && x.n >= 1 && x.n <= tanda.length)
        .map((x) => ({ ...x, es: limpio(x.es), en: limpio(x.en) }))
        .filter((x) => x.es.titulo && x.en.titulo)
        .map((x) => ({ ...x, mala: yo.test(fuera(`${x.es.titulo} ${x.es.bajada} ${x.en.titulo} ${x.en.bajada}`)) }));
      if (hechos.length) {
        await guardarTit(Object.fromEntries(hechos.map((x) => { const p = tanda[x.n - 1]; return [p.url, { firma: p.firma, es: x.es, en: x.en, ...(x.mala ? { mala: true } : {}), intentos: p.intentos + 1 }]; })));
        titulares += hechos.filter((x) => !x.mala).length;
      }
    }

    // 2c. El conector: hilos nuevos y ciudades, solo si cambiaron las notas curadas.
    let conexiones = 0;
    if (t.conectar) {
      await paso("conectando las noticias", "connecting the stories");
      const r = await pedir(ctx, "conector", t.conectar.mensaje, ConSalida);
      if (r) conexiones = await guardarCon(t.conectar.firma, t.conectar.urls, t.conectar.sinCiudad, r);
    }

    // 3. El redactor de hilos.
    let hilos = 0;
    if (t.hilos.length) await paso(`escribiendo ${t.hilos.length} ${t.hilos.length === 1 ? "hilo" : "hilos"}`, `writing ${t.hilos.length} ${t.hilos.length === 1 ? "thread" : "threads"}`);
    for (const h of t.hilos) {
      const r = await pedir(ctx, "redactor", h.mensaje, HiloSalida);
      if (r) {
        await guardarHilo(h.horas, h.id, h.firma, r);
        hilos++;
      }
    }

    // 4. El jefe de redacción, con las notas ya editadas.
    const j = await paraElJefe(Object.keys(editadas).length > 0);
    let ordenado = false;
    if (j) {
      await paso("ordenando el recorte", "ordering the cut");
      const r = await pedir(ctx, "jefe", j.mensaje, OrdenSalida);
      if (r) {
        await guardarElOrden(r, j.ids);
        ordenado = true;
      }
    }

    await reaplicar();
    const ok = Object.values(editadas).filter((e) => e.ok).length;
    const hizo = [
      ok ? [`${ok} ${ok === 1 ? "nota" : "notas"}`, `${ok} ${ok === 1 ? "story" : "stories"}`] : null,
      titulares ? [`${titulares} ${titulares === 1 ? "título" : "títulos"}`, `${titulares} ${titulares === 1 ? "headline" : "headlines"}`] : null,
      hilos ? [`${hilos} ${hilos === 1 ? "hilo" : "hilos"}`, `${hilos} ${hilos === 1 ? "thread" : "threads"}`] : null,
    ].filter((x): x is string[] => !!x);
    await paso(
      hizo.length ? `editó ${hizo.map((x) => x[0]).join(", ")}` : "sin novedades",
      hizo.length ? `edited ${hizo.map((x) => x[1]).join(", ")}` : "nothing new",
      true,
    );
    return {
      notas_buscadas: t.buscar.length,
      textos_encontrados: encontradas,
      notas_editadas: Object.values(editadas).filter((e) => e.ok).length,
      notas_que_no_alcanzan: Object.values(editadas).filter((e) => !e.ok).length,
      notas_pendientes: t.quedan,
      textos_traducidos: traducidos,
      titulares_traducidos: titulares,
      hilos_conectados: conexiones,
      hilos_escritos: hilos,
      recorte_ordenado: ordenado,
    };
  },
});

async function pedir<T extends z.ZodTypeAny>(ctx: Ctx, agente: string, mensaje: string, esquema: T, modelo?: string): Promise<z.infer<T> | null> {
  try {
    const res = await (modelo ? ctx.agent(agente, { model: modelo }) : ctx.agent(agente)).send(mensaje, { outputSchema: esquema, signal: ctx.abortSignal });
    const { data, status } = await res.result();
    return status === "failed" || data === undefined ? null : (data as z.infer<T>);
  } catch {
    return null;
  }
}

// ---------- Pasos: todo lo que lee o escribe datos va en un step ----------

// La marca de la cabecera: en qué paso va el armado y, al terminar, qué hizo.
async function paso(es: string, en: string, fin = false) {
  "use step";
  const { marcar } = await import("../lib/estado");
  await marcar("armado", { es, en }, fin);
}

async function tareas() {
  "use step";
  const { leerPendientes, leerEditadas, leerTraducciones, hechosPara, textosEnCastellano, reeditar } = await import("../lib/editor");
  const { radaresGuardados } = await import("../lib/radar");
  const { armarHilos, hilosPendientes } = await import("../lib/hilos");
  // Apagada hasta que se prenda a propósito: es lo único del diario que gasta modelo.
  if (process.env.REDACCION_CON_MODELO !== "1") return { buscar: [] as Array<{ url: string; largo: number; mensaje: string }>, notas: [], quedan: 0, traducir: [] as string[], titular: [] as Array<{ url: string; firma: string; titulo: string; bajada: string; quien: string; intentos: number }>, hilos: [] as Array<{ horas: number; id: string; firma: string; mensaje: string }>, conectar: null as null | { firma: string; mensaje: string; urls: string[]; sinCiudad: number[] } };
  const tope = Number(process.env.EDITOR_POR_CORRIDA ?? 60);

  // Las notas: primero las del recorte, después las más recientes.
  const hechasYa = await leerEditadas();
  const pend = Object.values(await leerPendientes()).filter((p) => hechasYa[p.url]?.firma !== p.firma || reeditar(hechasYa[p.url])).sort((a, b) => Number(b.recorte) - Number(a.recorte) || Date.parse(b.visto) - Date.parse(a.visto));
  const notas = pend.slice(0, tope).map((p) => {
    const hechos = hechosPara(p.texto);
    return {
      url: p.url,
      firma: p.firma,
      // Las notas del recorte (las que se leen primero) las escribe Sonnet, que escribe mejor; el resto, Haiku.
      modelo: p.recorte ? (process.env.EDITOR_RECORTE_MODELO ?? "anthropic/claude-sonnet-5.5") : undefined,
      hechos,
      mensaje: `Medio: ${p.fuente}. El texto sale de: ${p.sitio}.\nTítulo original: ${p.titulo}\nEscribí ${hechos} hechos (menos si el texto no tiene tantos datos).\n\nTexto:\n\n${p.texto}`,
    };
  });

  // Lo que hay que traducir: lo que se sirve en los radares y en las ediciones.
  const radares = await radaresGuardados();

  // Las notas curadas con poco texto que el buscador todavía no buscó (o buscó hace más de una semana
  // sin encontrar): primero las del recorte.
  const { leerBuscadas } = await import("../lib/editor");
  const buscadas = await leerBuscadas();
  const vistas = new Set<string>();
  const buscar = radares
    .flatMap((r) => r.d.notas)
    .filter((n) => (n.portada || n.ampliada) && (n.largo ?? 0) < 1200)
    .filter((n) => !vistas.has(n.url) && vistas.add(n.url))
    .filter((n) => { const b = buscadas[n.url]; return !b || (!b.texto && Date.now() - Date.parse(b.fecha) > 7 * 864e5); })
    .sort((a, b) => Number(!!b.portada) - Number(!!a.portada))
    .slice(0, Number(process.env.BUSCADOR_POR_CORRIDA ?? 10))
    .map((n) => ({
      url: n.url,
      largo: n.largo ?? 0,
      mensaje: `Título: ${n.titulo}\nMedio: ${n.fuente}\nFecha: ${n.fecha ?? "?"}\nLink: ${n.url}${n.enlace ? `\nLink que cita: ${n.enlace}` : ""}\nLo que se sabe: ${(n.abstract ?? n.resumen ?? "").replace(/\s+/g, " ").slice(0, 600)}`,
    }));
  const { numerosDeEdiciones, leerEdicion } = await import("../lib/redaccion");
  const { EDICION_DEL_DIA } = await import("../lib/edicion-del-dia");
  const eds = await Promise.all((await numerosDeEdiciones()).map((n) => leerEdicion(n).catch(() => null)));
  const fuentes = [EDICION_DEL_DIA, ...eds.map((e) => e?.edicion), ...radares.map((r) => ({ duenos: r.d.duenos, notas: r.d.notas.filter((n) => n.portada || n.ampliada) }))];
  const hechas = await leerTraducciones();
  const { traduccionesFijas, traducirFormula } = await import("../lib/traducciones-fijas");
  const fijas = traduccionesFijas();
  const traducir = textosEnCastellano(fuentes).filter((s) => !hechas[s] && !fijas[s] && !traducirFormula(s, fijas)).slice(0, Number(process.env.TRADUCTOR_POR_CORRIDA ?? 300));

  // Lo que el titulero tiene que hacer: las notas curadas sin editar que todavía no tienen título en los dos idiomas.
  const { leerTitulares, hash } = await import("../lib/editor");
  const tits = await leerTitulares();
  const vistasT = new Set<string>();
  // También las notas de afuera del recorte que entran a un hilo: se leen en Conexiones y en el hilo.
  const { armarHilos: hilosDe } = await import("../lib/hilos");
  const enHilo = new Set(radares.flatMap((r) => hilosDe(r.d.notas, r.d.hilos_ia).flatMap((h) => h.notas.map((n) => n.id))));
  const titular = radares
    .flatMap((r) => r.d.notas)
    .filter((n) => (n.portada || n.ampliada || enHilo.has(n.id)) && !n.editada)
    .filter((n) => !vistasT.has(n.url) && vistasT.add(n.url))
    .filter((n) => { const t = tits[n.url]; return !t || t.firma !== hash(n.titulo) || (t.mala && (t.intentos ?? 1) < 2); })
    .sort((a, b) => Number(!!b.portada) - Number(!!a.portada))
    .slice(0, Number(process.env.TITULERO_POR_CORRIDA ?? 200))
    .map((n) => {
      const b = String(n.abstract ?? n.resumen ?? "").split(/\n\n+/)[0].replace(/\s+/g, " ").trim();
      // Quién publica: en X, la cuenta y su bio (la empresa o la persona que anuncia); si no, el medio.
      const quien = n.fuente.startsWith("X @") ? `${n.fuente}${n.quien ? ` (${n.quien.slice(0, 160)})` : ""}` : `el medio ${n.fuente}`;
      const t = tits[n.url];
      const intentos = t && t.firma === hash(n.titulo) ? (t.intentos ?? 1) : 0;
      return { url: n.url, firma: hash(n.titulo), titulo: n.titulo, bajada: /\d+ puntos, \d+ comentarios|https?:\/\//.test(b) ? "" : b.slice(0, 400), quien, intentos };
    });

  // El conector: las notas curadas de los tres períodos (las del mes primero), con su ciudad si la tienen.
  const { leerConexiones } = await import("../lib/conector");
  const { CIUDADES } = await import("../lib/lugares");
  const vistasC = new Set<string>();
  const curadas = [...radares]
    .sort((a, b) => b.horas - a.horas)
    .flatMap((r) => r.d.notas)
    .filter((n) => (n.portada || n.ampliada) && !vistasC.has(n.url) && vistasC.add(n.url))
    .slice(0, 160);
  const firmaC = hash("v2|" + curadas.map((n) => n.url).sort().join("|"));
  const previas = await leerConexiones();
  let conectar: null | { firma: string; mensaje: string; urls: string[]; sinCiudad: number[] } = null;
  if (curadas.length >= 4 && previas?.firma !== firmaC) {
    const sinCiudad: number[] = [];
    const lineas = curadas.map((n, i) => {
      const p = previas?.lugares[n.url];
      const lugar = n.lugar?.ciudad ?? (typeof p === "string" ? p : p?.ciudad);
      if (!lugar) sinCiudad.push(i + 1);
      const titulo = n.editada?.es.titulo ?? n.titular?.es.titulo ?? n.titulo;
      return `${i + 1}. [${n.tema} · ${lugar ?? "sin ciudad"} · ${n.fuente}] ${titulo}`;
    });
    conectar = {
      firma: firmaC,
      urls: curadas.map((n) => n.url),
      sinCiudad,
      mensaje: `Ciudades posibles: ${Object.keys(CIUDADES).join(", ")}.\n\nNoticias:\n\n${lineas.join("\n")}`,
    };
  }

  // Los hilos que cambiaron, en los tres períodos.
  const hilos: Array<{ horas: number; id: string; firma: string; mensaje: string }> = [];
  for (const { horas, d } of radares) for (const h of await hilosPendientes(armarHilos(d.notas, d.hilos_ia), horas, Object.fromEntries((d.hilos_ia ?? []).map((h) => [h.id, { es: h.es }])))) hilos.push({ horas, ...h });

  return { buscar, notas, quedan: Math.max(0, pend.length - notas.length), traducir, titular, hilos: hilos.slice(0, Number(process.env.HILOS_POR_CORRIDA ?? 8)), conectar };
}

// Lee los links del buscador como cualquier página. Se queda con el primero que tenga más texto que lo que
// ya había; lo anota igual si no encontró nada, para no volver a buscarlo enseguida.
async function leerLoEncontrado(url: string, largo: number, urls: string[]) {
  "use step";
  const { citasDe } = await import("../lib/citas");
  const { guardarBuscadas } = await import("../lib/editor");
  const sitio = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return ""; } };
  let texto: { url: string; sitio: string; parrafos: string[] } | undefined;
  for (const u of urls.filter((u) => /^https?:\/\//.test(u) && sitio(u) && sitio(u) !== sitio(url)).slice(0, 4)) {
    const c = await citasDe(u).catch(() => undefined);
    const ps = c?.parrafos ?? [];
    if (ps.length >= 2 && ps.join(" ").length > Math.max(600, largo)) {
      texto = { url: u, sitio: sitio(u), parrafos: ps.slice(0, 12) };
      break;
    }
  }
  await guardarBuscadas({ [url]: { fecha: new Date().toISOString(), ...(texto ? { texto } : {}) } });
  return !!texto;
}

async function revisar(r: { es: Editada; en: Editada }, hechos: number) {
  "use step";
  const { problemas } = await import("../lib/editor");
  return problemas(r, hechos);
}

async function guardarNotas(editadas: Record<string, { firma: string; salida: Salida; ok: boolean }>) {
  "use step";
  const { guardarEditadas } = await import("../lib/editor");
  const fecha = new Date().toISOString();
  const out: Record<string, NotaEditada> = {};
  // Una edición que no pasó el control queda anotada (ok: false): no se publica y no se vuelve a pagar; la
  // nota sale igual, con el formato armado del texto de la fuente.
  for (const [url, e] of Object.entries(editadas)) out[url] = { firma: e.firma, fecha, alcanza: e.salida.alcanza, ok: e.ok, es: e.salida.es, en: e.salida.en };
  await guardarEditadas(out);
}

async function guardarTrad(t: Record<string, string>) {
  "use step";
  const { guardarTraducciones } = await import("../lib/editor");
  await guardarTraducciones(t);
}

// Lo del conector: hilos de 2 o más notas, con nombre, sin repetir; ciudades solo de la lista. Lo anterior
// que no cambió se conserva (las ciudades), así no se pierde lo ubicado si una nota sale y vuelve.
async function guardarCon(firma: string, urls: string[], sinCiudad: number[], r: z.infer<typeof ConSalida>) {
  "use step";
  const { leerConexiones, guardarConexiones, slug } = await import("../lib/conector");
  type Conexiones = import("../lib/conector").Conexiones;
  const { CIUDADES } = await import("../lib/lugares");
  const previas = await leerConexiones();
  const sinEmoji = (s: string) => s.replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}!¡]/gu, "").replace(/\s+/g, " ").trim();
  const usados = new Set<string>();
  const hilos = r.hilos
    .map((h) => ({ es: sinEmoji(h.es), en: sinEmoji(h.en), urls: [...new Set(h.notas.filter((n) => Number.isInteger(n) && n >= 1 && n <= urls.length).map((n) => urls[n - 1]))] }))
    .filter((h) => h.es && h.en && h.urls.length >= 2 && h.urls.length <= 10)
    .map((h) => ({ ...h, id: slug(h.es) }))
    .filter((h) => h.id.length > 3 && !usados.has(h.id) && usados.add(h.id))
    .slice(0, 15);
  const puede = new Set(sinCiudad);
  const lugares: Conexiones["lugares"] = { ...(previas?.lugares ?? {}) };
  for (const l of r.lugares) {
    if (!puede.has(l.n)) continue;
    const c = l.ciudad.trim();
    // Una ciudad de la lista, con sus coordenadas; si no está, la que dio el conector, si son coordenadas válidas.
    if (CIUDADES[c]) lugares[urls[l.n - 1]] = c;
    else if (c && l.pais && typeof l.lat === "number" && typeof l.lon === "number" && Math.abs(l.lat) <= 90 && Math.abs(l.lon) <= 180 && (l.lat !== 0 || l.lon !== 0))
      lugares[urls[l.n - 1]] = { ciudad: c, pais: l.pais.trim(), lat: Math.round(l.lat * 100) / 100, lon: Math.round(l.lon * 100) / 100 };
  }
  await guardarConexiones({ firma, fecha: new Date().toISOString(), hilos, lugares });
  return hilos.length;
}

async function guardarTit(t: Record<string, { firma: string; es: { titulo: string; bajada: string }; en: { titulo: string; bajada: string }; mala?: boolean; intentos: number }>) {
  "use step";
  const { guardarTitulares } = await import("../lib/editor");
  const fecha = new Date().toISOString();
  await guardarTitulares(Object.fromEntries(Object.entries(t).map(([u, v]) => [u, { ...v, fecha }])));
}

async function guardarHilo(horas: number, id: string, firma: string, r: z.infer<typeof HiloSalida>) {
  "use step";
  const { guardarHilos } = await import("../lib/hilos");
  await guardarHilos(horas, { [id]: { notas: firma, es: r.es, en: r.en } });
}

// El jefe solo trabaja si cambió algo en el recorte de hoy o si su orden ya tiene más de 11 horas.
async function paraElJefe(huboNuevas: boolean) {
  "use step";
  const { radaresGuardados, aplicarRedaccion } = await import("../lib/radar");
  const { leerOrden } = await import("../lib/editor");
  if (process.env.REDACCION_CON_MODELO !== "1") return null;
  const hoy = (await radaresGuardados()).find((r) => r.horas === 48);
  if (!hoy) return null;
  const previa = await leerOrden();
  if (!huboNuevas && previa && Date.now() - Date.parse(previa.fecha) < 11 * 3.6e6) return null;
  await aplicarRedaccion(hoy.d, 48);
  const cand = hoy.d.notas.filter((n) => n.curada0 === 2).sort((a, b) => (b.puntaje0 ?? b.puntaje) - (a.puntaje0 ?? a.puntaje));
  if (cand.length < 3) return null;
  const ids: Record<string, string> = {};
  const lineas = cand.map((n, i) => {
    const id = `n${i + 1}`;
    ids[id] = n.url;
    const e = n.editada?.es ?? { titulo: n.titulo, brief: [(n.abstract ?? n.resumen ?? "").split(/\n\n+/)[0]], hechos: n.puntos ?? [] };
    const medios = n.cruce ? (hoy.d.cruces.find((c) => c.id === n.cruce)?.fuentes.length ?? 1) : 1;
    return `${id} | ${n.tema} | ${e.titulo} | ${(e.brief[0] ?? "").slice(0, 220)} | ${e.hechos.length} hechos | ${n.largo ?? "?"} caracteres de fuente | ${medios} medio(s) | ${n.confirmacion === "oficial" ? "confirmada por la fuente oficial" : "sin confirmación oficial"} | puntaje ${n.puntaje0 ?? n.puntaje}`;
  });
  return { ids, mensaje: `Las notas del recorte de hoy (${cand.length}):\n\n${lineas.join("\n")}` };
}

async function guardarElOrden(r: z.infer<typeof OrdenSalida>, ids: Record<string, string>) {
  "use step";
  const { guardarOrden } = await import("../lib/editor");
  await guardarOrden({
    fecha: new Date().toISOString(),
    orden: r.orden.map((id) => ids[id]).filter(Boolean),
    bajar: r.bajar.filter((b) => ids[b.id]).map((b) => ({ url: ids[b.id], motivo: b.motivo })),
  });
}

async function reaplicar() {
  "use step";
  const { reaplicarRedaccion } = await import("../lib/radar");
  await reaplicarRedaccion();
}

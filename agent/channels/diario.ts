// La web del diario. Rutas públicas de solo lectura:
//   /eve/v1/diario              portada: noticias curadas y el globo con dónde pasan (sin ediciones aprobadas, lleva la edición del día)
//   /eve/v1/diario/radar.json   el radar del globo: fuentes filtradas (anti slop), ubicadas y cruzadas
//   POST /eve/v1/diario/intereses  la redacción lee lo que cuenta un lector y propone sus intereses
//   /eve/v1/diario/hoy          la última edición publicada
//   /eve/v1/diario/e/:n         una edición (005 en adelante las arma el agente; 000 a 004 son las originales)
//   /eve/v1/diario/archivo      todas las ediciones
//   /eve/v1/diario/redaccion    los agentes trabajando, en vivo
//   /eve/v1/diario/borrador/:n?k=PREVIEW_TOKEN   vista previa de un borrador antes de aprobarlo
// No recibe mensajes: la conversación con el agente pasa por Telegram.

import { defineChannel, GET, POST } from "eve/channels";

const html = (cuerpo: string, status = 200) =>
  new Response(cuerpo, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=60" },
  });

// Números de las ediciones publicadas, de la más vieja a la más nueva. Las hechas a mano (000 a
// ULTIMA_EDICION_MANUAL) siempre cuentan; las del agente, solo si el equipo las aprobó.
async function publicadas(): Promise<number[]> {
  const { numerosDeEdiciones, leerEdicion, ULTIMA_EDICION_MANUAL } = await import("../lib/redaccion");
  const nums = await numerosDeEdiciones();
  const guardadas = await Promise.all(nums.map(leerEdicion));
  const ok = nums.filter((_, i) => guardadas[i]?.estado === "publicada");
  const manuales = Array.from({ length: ULTIMA_EDICION_MANUAL + 1 }, (_, i) => i);
  return [...new Set([...manuales, ...ok])].sort((a, b) => a - b);
}

// Las últimas `cuantas` ediciones publicadas, de la más nueva a la más vieja.
async function ultimasEdiciones(nums: number[], cuantas: number) {
  const { leerEdicion } = await import("../lib/redaccion");
  const guardadas = await Promise.all([...nums].reverse().slice(0, cuantas).map(leerEdicion));
  return guardadas.flatMap((g) => (g?.estado === "publicada" ? [g.edicion] : []));
}

async function servirEdicion(n: number): Promise<Response> {
  const { LEGACY } = await import("../lib/legacy");
  const { leerEdicion } = await import("../lib/redaccion");
  const { renderEdicion } = await import("../lib/render");
  const g = await leerEdicion(n);
  if (g?.estado === "publicada") return html(renderEdicion(g.edicion, await publicadas()));
  if (LEGACY[n]) return html(LEGACY[n]);
  return html("<h1>Esa edición no existe.</h1>", 404);
}

export default defineChannel({
  routes: [
    GET("/eve/v1/diario", async (req) => {
      const { leerEdicion } = await import("../lib/redaccion");
      const { renderPortada, notasDeEdiciones } = await import("../lib/portada");
      const u = new URL(req.url);
      const eds = await ultimasEdiciones(await publicadas(), 7);
      let privada = false;

      // Mientras no haya ediciones aprobadas en el archivo, la portada lleva la edición del día que
      // armó la redacción (edicion-del-dia.ts).
      if (eds.length === 0) {
        const { EDICION_DEL_DIA } = await import("../lib/edicion-del-dia");
        eds.unshift(EDICION_DEL_DIA);
      }
      let borrador = false;

      // ?b=5&k=PREVIEW_TOKEN: vista previa de un borrador antes de aprobarlo.
      const b = u.searchParams.get("b");
      if (b && process.env.PREVIEW_TOKEN && u.searchParams.get("k") === process.env.PREVIEW_TOKEN) {
        const g = await leerEdicion(Number(b));
        if (g) {
          eds.unshift(g.edicion);
          privada = true;
          borrador = g.estado !== "publicada";
        }
      }

      const r = html(renderPortada({ edicion: notasDeEdiciones(eds), prueba: borrador }));
      if (privada) {
        r.headers.set("cache-control", "no-store");
        r.headers.set("x-robots-tag", "noindex");
      }
      return r;
    }),

    GET("/eve/v1/diario/hoy", async () => {
      const nums = await publicadas();
      return servirEdicion(nums.at(-1) ?? 4);
    }),

    // Lo único que escribe un lector: un texto corto sobre qué hace. No se guarda en el servidor; la
    // respuesta (intereses, palabras, lugares) queda en su navegador. Tope de llamadas por día.
    POST("/eve/v1/diario/intereses", async (req) => {
      const { leerIntereses, MAX_TEXTO } = await import("../lib/intereses");
      const json = (cuerpo: unknown, status = 200) =>
        new Response(JSON.stringify(cuerpo), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });
      let texto = "";
      try {
        const b = (await req.json()) as { texto?: unknown };
        texto = typeof b.texto === "string" ? b.texto.trim().slice(0, MAX_TEXTO) : "";
      } catch { /* cuerpo inválido */ }
      if (texto.length < 8) return json({ error: "corto" }, 400);
      try {
        const l = await leerIntereses(texto);
        return l ? json(l) : json({ error: "tope" }, 429);
      } catch (e) {
        console.error("intereses:", e instanceof Error ? e.message : e);
        return json({ error: "modelo" }, 502);
      }
    }),
    GET("/eve/v1/diario/radar.json", async (req) => {
      const { radar, radarGuardado } = await import("../lib/radar");
      // Tres ventanas: hoy (48 h, por defecto), la semana (?horas=168) y el mes (?horas=720).
      const h = Number(new URL(req.url).searchParams.get("horas"));
      const d = h === 168 || h === 720 ? await radarGuardado(h) : await radar(48);
      return Response.json(d, {
        headers: { "cache-control": "public, max-age=120, s-maxage=600, stale-while-revalidate=1800" },
      });
    }),

    GET("/eve/v1/diario/mercados.json", async () => {
      const { mercados } = await import("../lib/mercados");
      return Response.json(await mercados(), {
        headers: { "cache-control": "public, max-age=120, s-maxage=300, stale-while-revalidate=900" },
      });
    }),

    GET("/eve/v1/diario/e/:n", async (_req, { params }) => servirEdicion(Number(params.n))),

    GET("/eve/v1/diario/borrador/:n", async (req, { params }) => {
      const k = new URL(req.url).searchParams.get("k");
      if (!process.env.PREVIEW_TOKEN || k !== process.env.PREVIEW_TOKEN) return html("<h1>No.</h1>", 403);
      const { leerEdicion } = await import("../lib/redaccion");
      const { renderEdicion } = await import("../lib/render");
      const g = await leerEdicion(Number(params.n));
      if (!g) return html("<h1>No hay borrador.</h1>", 404);
      const r = html(renderEdicion(g.edicion, await publicadas(), g.estado !== "publicada"));
      r.headers.set("cache-control", "no-store");
      r.headers.set("x-robots-tag", "noindex");
      return r;
    }),

    GET("/eve/v1/diario/archivo", async () => {
      const { leerEdicion } = await import("../lib/redaccion");
      const { pagina, navEdiciones, esc } = await import("../lib/render");
      const nums = await publicadas();
      const desc = [...nums].reverse();
      const guardadas = await Promise.all(desc.map(leerEdicion));
      const filas: string[] = [];
      for (const [i, n] of desc.entries()) {
        const g = guardadas[i];
        const titulo = g ? g.edicion.principal[0].titulo : null;
        filas.push(
          `<li><span class="n">${String(n).padStart(3, "0")}${g ? ` · ${g.edicion.fecha}` : ""}</span><a href="/eve/v1/diario/e/${n}"><h3>${
            titulo
              ? `<span class="l-es">${esc(titulo.es)}</span><span class="l-en">${esc(titulo.en)}</span>`
              : `<span class="l-es">Edición hecha a mano</span><span class="l-en">Hand-made issue</span>`
          }</h3></a></li>`,
        );
      }
      return html(
        pagina({
          titulo: "news_405 · archivo",
          zocaloIzq: "Archivo",
          zocaloDer: `${nums.length} ediciones`,
          nav: navEdiciones(nums),
          cuerpo: `<ul class="archivo">${filas.join("")}</ul>`,
        }),
      );
    }),

    GET("/eve/v1/diario/redaccion.json", async (req) => {
      const { actividadDe, bandejaPendiente, lecciones } = await import("../lib/redaccion");
      const dia = new URL(req.url).searchParams.get("dia") ?? undefined;
      const [actividad, bandeja, lecs] = await Promise.all([actividadDe(dia), bandejaPendiente(), lecciones()]);
      return Response.json(
        { actividad, bandeja: bandeja.length, lecciones: lecs.length },
        { headers: { "cache-control": "no-store" } },
      );
    }),

    GET("/eve/v1/diario/redaccion", async () => {
      const { pagina, navEdiciones } = await import("../lib/render");
      const nums = await publicadas();
      const cuerpo = `
<section style="border-top:none">
  <div class="kicker"><span class="l-es">Redacción · en vivo</span><span class="l-en">Newsroom · live</span></div>
  <h2><span class="l-es">Tres agentes arman el diario todas las mañanas. Acá se los ve trabajar.</span><span class="l-en">Three agents put the paper together every morning. Here you can watch them work.</span></h2>
  <p class="small" id="resumen"></p>
  <div class="red-grid">
    <div class="red-col" data-quien="cronista"><h3><span>Cronista</span><span class="st">—</span></h3><p class="small"><span class="l-es">Barre changelogs, Hacker News, Bluesky y lo que el equipo manda al grupo. Busca cruces.</span><span class="l-en">Sweeps changelogs, Hacker News, Bluesky and whatever the team drops in the group. Looks for crossings.</span></p><div class="evs"></div></div>
    <div class="red-col" data-quien="curador"><h3><span>Curador</span><span class="st">—</span></h3><p class="small"><span class="l-es">Lee los canales de Are.na del estudio y sale a buscar referencias que se les parezcan.</span><span class="l-en">Reads the studio's Are.na channels and goes looking for references that match.</span></p><div class="evs"></div></div>
    <div class="red-col" data-quien="editor"><h3><span>Editor</span><span class="st">—</span></h3><p class="small"><span class="l-es">Decide qué entra, verifica contra la fuente primaria, escribe en español e inglés y pide el OK por Telegram.</span><span class="l-en">Decides what runs, checks the primary source, writes in Spanish and English and asks for the OK on Telegram.</span></p><div class="evs"></div></div>
  </div>
</section>`;
      const extraJs = `<script>
(function(){
  function hora(t){ try{ return new Date(t).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',second:'2-digit',timeZone:'America/Argentina/Buenos_Aires'}); }catch(e){ return t; } }
  function esc(s){ return String(s||'').replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
  function tick(){
    fetch('/eve/v1/diario/redaccion.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
      var por={editor:[],cronista:[],curador:[]};
      (d.actividad||[]).forEach(function(a){ (por[a.quien]||por.editor).push(a); });
      Object.keys(por).forEach(function(q){
        var col=document.querySelector('.red-col[data-quien="'+q+'"]'); if(!col) return;
        var evs=por[q].slice(-14).reverse();
        col.querySelector('.evs').innerHTML = evs.map(function(a){ return '<div class="ev"><time>'+hora(a.t)+'</time>'+esc(a.que)+(a.detalle?'<div class="d">'+esc(a.detalle)+'</div>':'')+'</div>'; }).join('');
        var st=col.querySelector('.st'); var ult=por[q][por[q].length-1];
        var vivo = ult && (Date.now()-new Date(ult.t).getTime() < 120000);
        st.textContent = vivo ? 'trabajando' : (ult ? 'en pausa' : '—'); st.className='st'+(vivo?' on':'');
      });
      var r=document.getElementById('resumen');
      if(r) r.textContent = 'Links del equipo esperando: '+d.bandeja+' · Lecciones aprendidas: '+d.lecciones;
    }).catch(function(){});
  }
  tick(); setInterval(tick, 4000);
})();
</script>`;
      return html(
        pagina({ titulo: "news_405 · redacción", zocaloIzq: "Redacción", zocaloDer: "en vivo", nav: navEdiciones(nums), cuerpo, extraJs }),
      );
    }),
  ],
});

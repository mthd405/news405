// Arma el HTML de una edición a partir del JSON, con el diseño original de news_405.
// Todo el texto sale en español e inglés; el botón ES/EN cambia cuál se ve.

import { CSS, FUENTES_CSS, JS, LOGO } from "./plantilla";
import type { Edicion, Nota } from "./schema";

const BASE = "/eve/v1/diario";

export function esc(s: string): string {
  return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// **negrita** → <b>, y nada más: el texto del modelo nunca entra como HTML.
function inline(s: string): string {
  return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>");
}

function bi(t: { es: string; en: string }, tag = "span"): string {
  return `<${tag} class="l-es">${inline(t.es)}</${tag}><${tag} class="l-en">${inline(t.en)}</${tag}>`;
}

function parrafos(p: { es: string[]; en: string[] }, clase = ""): string {
  // Cada idioma va en su propio bloque para que la capitular y los :first-of-type funcionen en los dos.
  const c = clase ? ` class="${clase}"` : "";
  const bloque = (xs: string[]) => xs.map((x) => `<p${c}>${inline(x)}</p>`).join("\n");
  return `<div class="l-es">${bloque(p.es)}</div><div class="l-en">${bloque(p.en)}</div>`;
}

function fuentes(f: Nota["fuentes"], sinVerificar?: { es: string; en: string }): string {
  const links = f
    .map((x) => `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.titulo)}</a>`)
    .join(" · ");
  const sv = sinVerificar
    ? `<br><i><span class="l-es">Sin verificar en primaria:</span><span class="l-en">Not verified at the source:</span></i> ${bi(sinVerificar)}`
    : "";
  return `<div class="src"><span class="l-es">Fuentes:</span><span class="l-en">Sources:</span> ${links}${sv}</div>`;
}

function origen(o?: string, cruce?: boolean): string {
  if (!o && !cruce) return "";
  const c = cruce ? `<span class="cruce">CRUCE</span>` : "";
  return `<div class="origen">${o ? esc(o) : ""}${c}</div>`;
}

let figN = 0;
function nota(n: Nota, i: number): string {
  const fig = n.figura
    ? `<figure class="${i === 0 ? "span" : "inset"}"><canvas data-fig="${n.figura.tipo}" width="${i === 0 ? 620 : 300}" height="150" aria-hidden="true" id="fig${++figN}"></canvas><figcaption>Fig. ${figN} — ${bi(n.figura.epigrafe)}</figcaption></figure>`
    : "";
  return `
<section id="${esc(n.id)}">
  <div class="kicker">${esc(n.kicker)}</div>
  <h2>${bi(n.titulo)}</h2>
  ${origen(n.origen, n.cruce)}
  <div class="body">
    ${fig}
    ${parrafos(n.cuerpo)}
  </div>
  <div class="mthd">
    <div class="m-h">Para MTHD</div>
    ${parrafos(n.para_mthd)}
  </div>
  ${fuentes(n.fuentes, n.sin_verificar)}
</section>`;
}

function fechaCorta(iso: string): string {
  const [a, m, d] = iso.split("-");
  return `${d}.${m}.${a}`;
}

export function pagina(opciones: {
  titulo: string;
  zocaloIzq: string;
  zocaloDer: string;
  nav: string;
  cuerpo: string;
  extraJs?: string;
}): string {
  return `<!doctype html><html lang="es" data-lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(opciones.titulo)}</title>
${FUENTES_CSS}
<style>${CSS}</style>
<script>
(function(){try{var g=localStorage.getItem('news405-tema');if(g==='light'||g==='dark')document.documentElement.setAttribute('data-theme',g);
var l=localStorage.getItem('news405-lang');if(l==='en'||l==='es'){document.documentElement.setAttribute('data-lang',l);document.documentElement.lang=l;}}catch(e){}})();
</script></head><body>
<div class="wrap" id="top">
  <nav class="topbar">
    <div class="eds">${opciones.nav}</div>
    <div class="tools">
      <button class="lang" id="lang" type="button"><b id="langL">EN</b></button>
      <button class="tema" id="tema" type="button" aria-pressed="false"><span class="l-es">Modo</span><span class="l-en">Mode</span> <b id="temaL">claro</b></button>
    </div>
  </nav>
  <header class="mast">
    ${LOGO}
    <h1><span class="sr">news_405</span><canvas id="mastc" width="700" height="190" aria-hidden="true"></canvas></h1>
    <div class="rules"></div>
    <div class="zocalo"><span>${esc(opciones.zocaloIzq)}</span><canvas class="zdith" width="900" height="26" aria-hidden="true"></canvas><span>${esc(opciones.zocaloDer)}</span></div>
  </header>
  ${opciones.cuerpo}
  <footer class="pie">
    <span><span class="l-es">Lo arma una redacción de agentes para el estudio</span><span class="l-en">Put together by a newsroom of agents for the studio</span> <a href="https://mthd405.xyz" target="_blank" rel="noopener">mthd_405</a>.</span>
    <span><a href="${BASE}/redaccion"><span class="l-es">Redacción en vivo</span><span class="l-en">Live newsroom</span></a> · <a href="${BASE}/archivo"><span class="l-es">Archivo</span><span class="l-en">Archive</span></a></span>
  </footer>
</div>
<script>
(function(){
  var r=document.documentElement, b=document.getElementById('lang'), l=document.getElementById('langL');
  function pinta(){ var a=r.getAttribute('data-lang')||'es'; if(l) l.textContent = a==='es' ? 'EN' : 'ES'; }
  pinta();
  if(b) b.addEventListener('click', function(){
    var n=(r.getAttribute('data-lang')==='en')?'es':'en';
    r.setAttribute('data-lang',n); r.lang=n;
    try{ localStorage.setItem('news405-lang', n); }catch(e){}
    pinta();
  });
})();
</script>
<script>${JS}</script>
${opciones.extraJs ?? ""}
</body></html>`;
}

export function navEdiciones(numeros: number[], actual?: number): string {
  const ultimos = [...numeros].sort((a, b) => b - a).slice(0, 6);
  const links = ultimos
    .map((n) => {
      const on = n === actual;
      return `<a class="ed${on ? " is-on" : ""}" href="${BASE}/e/${n}"${on ? ' aria-current="page"' : ""}>${String(n).padStart(3, "0")}</a>`;
    })
    .join("");
  return `<span class="lbl"><span class="l-es">Ediciones</span><span class="l-en">Issues</span></span>${links}<a class="ed" href="${BASE}/archivo">+</a>`;
}

export function renderEdicion(e: Edicion, numeros: number[], borrador = false): string {
  figN = 0;
  const [portada, ...resto] = e.principal;
  const principal = [nota(portada, 0), ...resto.map((n, i) => nota(n, i + 1))].join(
    `\n<canvas class="sep" width="620" height="16" aria-hidden="true"></canvas>\n`,
  );
  const breves = e.breves
    .map(
      (b) => `
<section id="${esc(b.id)}">
  <div class="kicker">${esc(b.kicker)}</div>
  <div class="brief">
    <h3>${bi(b.titulo)}</h3>
    ${origen(b.origen)}
    ${parrafos(b.texto, "small")}
  </div>
  ${fuentes(b.fuentes)}
</section>`,
    )
    .join("\n");
  const correcciones = e.correcciones
    ? `<section><div class="kicker"><span class="l-es">Correcciones</span><span class="l-en">Corrections</span></div>${parrafos(e.correcciones, "small")}</section>`
    : "";
  const insp = e.inspiracion.length
    ? `<section class="insp"><div class="kicker"><span class="l-es">Inspiración · lo que encontró el curador</span><span class="l-en">Inspiration · what the curator found</span></div>
<div class="insp-grid">${e.inspiracion
        .map(
          (x) => `<a class="insp-item" href="${esc(x.url)}" target="_blank" rel="noopener">
  <div class="img">${x.imagen ? `<img src="${esc(x.imagen)}" alt="${esc(x.titulo)}" loading="lazy" referrerpolicy="no-referrer">` : ""}</div>
  <div class="tx"><h4>${esc(x.titulo)}</h4><div class="by">${esc([x.autor, x.canal].filter(Boolean).join(" · "))}</div><p class="small">${bi(x.por_que)}</p></div>
</a>`,
        )
        .join("\n")}</div></section>`
    : "";
  const cuerpo = `
  <div class="grid">
    <div class="col main">${principal}</div>
    <aside class="col side">${breves}${correcciones}</aside>
  </div>
  ${insp}`;
  return pagina({
    titulo: `news_405 · ${String(e.numero).padStart(3, "0")}${borrador ? " (borrador)" : ""}`,
    zocaloIzq: `${borrador ? "Borrador · " : ""}Edición ${String(e.numero).padStart(3, "0")}`,
    zocaloDer: fechaCorta(e.fecha),
    nav: navEdiciones(numeros, e.numero),
    cuerpo,
  });
}

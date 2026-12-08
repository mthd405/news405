// La portada del diario: un globo con las noticias ubicadas donde pasan, con el sistema de diseño de
// mthd405.xyz (barra negra, cinta de papel, Approach Mono, Helvetica bold, grano).
//
// Qué se ve:
// - el sol rojo: lo que eligió y verificó la redacción (notas y breves de las ediciones publicadas);
// - los puntos celestes: el radar, lo que entra de las fuentes después del filtro anti slop, sin verificar;
// - el anillo blanco: lo publicaron dos o más medios distintos (tema caliente).
// Al abrir un tema se ve el rastro: quién lo publicó primero, a quién cita cada medio y quién está detrás.
//
// Mapa: MapLibre GL (BSD) con los mapas vectoriales de OpenFreeMap (gratis, sin clave, datos de OpenStreetMap).

import { LOGO } from "./plantilla";
import type { Edicion, Lugar } from "./schema";

const BASE = "/eve/v1/diario";
const MAPLIBRE = "https://cdn.jsdelivr.net/npm/maplibre-gl@5.24.1/dist";

export interface PuntoEdicion {
  k: "nota" | "breve";
  n: number;
  fecha: string;
  kicker: string;
  titulo: { es: string; en: string };
  resumen?: { es: string; en: string };
  hechos: number;
  fuentes: number;
  lugar: Lugar;
  otros: Lugar[];
  primero?: { fuente: string; cuando: string };
  url: string;
}

export function puntosDeEdiciones(eds: Edicion[]): PuntoEdicion[] {
  const out: PuntoEdicion[] = [];
  for (const e of eds) {
    for (const n of e.principal) {
      if (!n.lugar) continue;
      out.push({
        k: "nota",
        n: e.numero,
        fecha: e.fecha,
        kicker: n.kicker,
        titulo: n.titulo,
        resumen: n.resumen,
        hechos: n.hechos?.length ?? 0,
        fuentes: n.fuentes.length,
        lugar: n.lugar,
        otros: n.otros_lugares ?? [],
        primero: n.quien_primero ? { fuente: n.quien_primero.fuente, cuando: n.quien_primero.cuando } : undefined,
        url: `${BASE}/e/${e.numero}#${n.id}`,
      });
    }
    for (const b of e.breves) {
      if (!b.lugar) continue;
      out.push({
        k: "breve",
        n: e.numero,
        fecha: e.fecha,
        kicker: b.kicker,
        titulo: b.titulo,
        hechos: b.hechos?.length ?? 0,
        fuentes: b.fuentes.length,
        lugar: b.lugar,
        otros: [],
        url: `${BASE}/e/${e.numero}#${b.id}`,
      });
    }
  }
  return out;
}

// El sol del estudio como SVG suelto, para usarlo de ícono en el mapa y en la leyenda.
function sol(color: string, px = 186): string {
  return LOGO.replace(/<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 185.48 185.48" width="${px}" height="${px}" fill="${color}">`);
}

const CSS = `
@font-face{font-family:"Approach Mono";src:url("https://www.mthd405.xyz/assets/ApproachMono-Medium.otf") format("opentype");font-weight:400 500;font-display:swap}
@font-face{font-family:"Approach Mono";src:url("https://www.mthd405.xyz/assets/ApproachMono-SemiBold.otf") format("opentype");font-weight:600 700;font-display:swap}
:root{
  --negro:#0a0a0a;--papel:#f1f1ee;--blanco:#f4f4f4;--dim:#9a9a9a;--mute:#5a5a5a;--linea:rgba(244,244,244,.22);--linea-2:#1f1f1f;
  --rojo:#ff2400;--celeste:#76abff;
  --mono:"Approach Mono","JetBrains Mono",ui-monospace,monospace;
  --helv:"Helvetica Neue","Helvetica","Arial",sans-serif;
  --bar:38px;--strip:26px;--m:clamp(14px,2.2vw,28px);--panel:420px;
}
*{margin:0;padding:0;box-sizing:border-box}
html,body{height:100%;background:var(--negro);color:var(--blanco)}
body{font-family:var(--mono);letter-spacing:-.05em;-webkit-font-smoothing:antialiased;overflow:hidden}
body::before{content:"";position:fixed;inset:0;pointer-events:none;z-index:9998;opacity:.14;mix-blend-mode:overlay;
  background-image:url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 0.5 0'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>")}
::selection{background:rgba(255,36,0,.3)}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;letter-spacing:inherit;background:none;border:none;cursor:pointer}
:focus-visible{outline:1px solid var(--blanco);outline-offset:2px}

/* barra y cinta, como mthd405.xyz */
.top{position:fixed;top:0;left:0;right:0;z-index:20}
.bar{display:flex;align-items:stretch;height:var(--bar);background:var(--negro);border-bottom:1px solid var(--linea)}
.pill{display:flex;align-items:center;margin:0 14px 0 var(--m)}
.pill span{display:flex;align-items:center;height:26px;padding:0 13px;border:1px solid currentColor;border-radius:999px;font-family:var(--helv);font-size:14px;letter-spacing:-.01em}
.pill b{font-weight:700}
.links{display:flex;align-items:stretch;gap:2px}
.links a{position:relative;z-index:0;display:flex;align-items:center;padding:0 9px;font-size:12px;color:var(--dim)}
.links a:hover{color:var(--blanco)}
.links a.on{color:var(--negro)}
.links a.on::before{content:"";position:absolute;left:4px;right:4px;top:10px;bottom:10px;background:var(--blanco);z-index:-1}
.der{display:flex;align-items:center;gap:10px;margin-left:auto;padding-right:var(--m)}
.der button{font-size:12px;color:var(--dim)}
.der button:hover{color:var(--blanco)}
.der .solcito{width:20px;height:20px;display:block}
.strip{display:flex;align-items:center;height:var(--strip);background:var(--papel);color:var(--negro);font-family:var(--helv);font-weight:700;white-space:nowrap;overflow:hidden}
.strip .t{padding:0 14px 0 var(--m);font-size:16px;letter-spacing:-.01em}
.strip canvas{flex:1;height:calc(var(--strip) - 10px);margin:0 16px;image-rendering:pixelated;min-width:0}
.strip .reloj{padding-right:var(--m);font-size:12px;font-variant-numeric:tabular-nums}

/* mapa */
#mapa{position:fixed;top:calc(var(--bar) + var(--strip));left:0;right:0;bottom:0}
.maplibregl-ctrl-attrib{background:rgba(10,10,10,.7)!important;font-family:var(--mono);font-size:10px}
.maplibregl-ctrl-attrib a{color:var(--mute)!important}
.maplibregl-ctrl-group{background:var(--negro)!important;border:1px solid var(--linea);border-radius:0!important;box-shadow:none!important}
.maplibregl-ctrl-group button{width:30px;height:30px}
.maplibregl-ctrl-group button+button{border-top:1px solid var(--linea)!important}
.maplibregl-ctrl-icon{filter:invert(1)}
.tip{position:fixed;z-index:30;pointer-events:none;max-width:300px;background:var(--papel);color:var(--negro);padding:8px 10px 9px;display:none}
.tip .m{font-size:11px;color:#555}
.tip .h{font-family:var(--helv);font-weight:700;font-size:14px;line-height:1.15;letter-spacing:-.01em;margin-top:3px}
.cargando{position:fixed;z-index:5;left:calc(var(--panel) + (100vw - var(--panel))/2);top:55%;transform:translate(-50%,-50%);font-size:12px;color:var(--dim)}

/* panel */
.panel{position:fixed;z-index:10;top:calc(var(--bar) + var(--strip));left:0;bottom:0;width:var(--panel);background:var(--negro);border-right:1px solid var(--linea);display:flex;flex-direction:column}
.intro{padding:18px var(--m) 14px;border-bottom:1px solid var(--linea-2)}
.intro h1{font-family:var(--helv);font-weight:700;font-size:30px;line-height:.98;letter-spacing:-.035em}
.intro p{font-size:12px;line-height:1.45;color:var(--dim);margin-top:10px;max-width:36ch}
.ley{display:grid;gap:7px;padding:12px var(--m);border-bottom:1px solid var(--linea-2);font-size:12px;color:var(--dim)}
.ley div{display:grid;grid-template-columns:22px 1fr;align-items:center;gap:8px}
.ley b{color:var(--blanco);font-weight:500}
.ley .sw{justify-self:center}
.sw-sol svg{width:16px;height:16px}
.sw-rad{width:9px;height:9px;border-radius:50%;background:var(--celeste)}
.sw-cal{width:15px;height:15px;border-radius:50%;border:1.5px solid var(--blanco);display:grid;place-items:center}
.sw-cal::after{content:"";width:7px;height:7px;border-radius:50%;background:var(--celeste)}
.tabs{display:flex;gap:2px;padding:0 calc(var(--m) - 9px);border-bottom:1px solid var(--linea-2);height:38px}
.tabs button{position:relative;z-index:0;display:flex;align-items:center;gap:6px;padding:0 9px;font-size:12px;color:var(--dim)}
.tabs button:hover{color:var(--blanco)}
.tabs button[aria-selected="true"]{color:var(--negro)}
.tabs button[aria-selected="true"]::before{content:"";position:absolute;left:4px;right:4px;top:10px;bottom:10px;background:var(--blanco);z-index:-1}
.tabs .c{color:var(--mute)}
.tabs button[aria-selected="true"] .c{color:#555}
.filtros{display:flex;flex-wrap:wrap;gap:4px;padding:10px var(--m);border-bottom:1px solid var(--linea-2)}
.filtros button{font-size:11px;color:var(--dim);border:1px solid var(--linea-2);padding:3px 7px}
.filtros button.on{background:var(--blanco);color:var(--negro);border-color:var(--blanco)}
.lista{flex:1;overflow:auto;scrollbar-width:thin;scrollbar-color:#2a2a2a transparent}
.it{display:block;width:100%;text-align:left;padding:13px var(--m) 14px;border-bottom:1px solid var(--linea-2)}
.it:hover{background:#141414}
.it.sel{background:var(--papel);color:var(--negro)}
.it .m{display:flex;gap:8px;align-items:center;font-size:11px;color:var(--mute)}
.it.sel .m{color:#666}
.it .m .ic{flex:none}
.it .m .f{color:var(--dim)}
.it.sel .m .f{color:#333}
.it h3{font-family:var(--helv);font-weight:700;font-size:16px;line-height:1.16;letter-spacing:-.015em;margin-top:6px}
.it .l{font-size:11px;color:var(--mute);margin-top:6px}
.it .tag{display:inline-block;font-size:11px;color:var(--negro);background:var(--blanco);padding:0 5px;margin-left:2px}
.it.sel .tag{background:var(--negro);color:var(--papel)}
.vacio{padding:18px var(--m);font-size:12px;line-height:1.5;color:var(--dim)}
.vacio b{color:var(--blanco);font-weight:500}
.pie{padding:10px var(--m);border-top:1px solid var(--linea-2);font-size:11px;color:var(--mute);line-height:1.5}
.pie button{color:var(--dim);text-decoration:underline;text-underline-offset:2px}

/* detalle: el rastro */
.det{flex:1;overflow:auto;padding:14px var(--m) 28px;scrollbar-width:thin;scrollbar-color:#2a2a2a transparent}
.det .volver{font-size:12px;color:var(--dim);margin-bottom:14px}
.det .volver:hover{color:var(--blanco)}
.det .tipo{font-size:11px;color:var(--mute)}
.det h2{font-family:var(--helv);font-weight:700;font-size:24px;line-height:1.05;letter-spacing:-.03em;margin:6px 0 10px}
.det p{font-size:13px;line-height:1.5;color:#cfcfcf;margin:8px 0}
.det .dato{font-size:12px;color:var(--dim);line-height:1.55}
.det .dato b{color:var(--blanco);font-weight:500}
.veredicto{background:var(--papel);color:var(--negro);padding:10px 12px;margin:14px 0;font-size:12.5px;line-height:1.45}
.veredicto b{font-family:var(--helv);font-weight:700;font-size:15px;letter-spacing:-.01em;display:block;margin-bottom:3px}
.det h4{font-size:11px;color:var(--mute);font-weight:400;margin:20px 0 8px;padding-top:12px;border-top:1px solid var(--linea-2)}
.grafo{width:100%;display:block;margin:4px 0}
.grafo text{font-family:var(--mono);font-size:10.5px;letter-spacing:-.04em;fill:var(--dim)}
.grafo .med text{fill:var(--blanco)}
.grafo .com text{fill:var(--rojo)}
.paso{display:grid;grid-template-columns:62px 1fr;gap:10px;padding:10px 0;border-top:1px solid var(--linea-2)}
.paso:first-of-type{border-top:none}
.paso time{font-size:11px;color:var(--mute);padding-top:2px}
.paso .f{font-size:12px;color:var(--blanco)}
.paso .f .uno{background:var(--rojo);color:var(--negro);padding:0 4px;margin-left:4px;font-size:10.5px}
.paso .du{font-size:11px;color:var(--dim);margin-top:2px;line-height:1.4}
.paso .du .int{color:var(--rojo)}
.paso a.h{display:block;font-family:var(--helv);font-weight:700;font-size:14px;line-height:1.2;letter-spacing:-.01em;margin-top:5px}
.paso a.h:hover{text-decoration:underline;text-underline-offset:2px}
.paso .ci{font-size:11px;color:var(--dim);margin-top:5px;line-height:1.5}
.paso .ci a{color:var(--celeste)}
.paso .ci a.c{color:var(--rojo)}
.ir{display:inline-flex;align-items:center;gap:6px;margin-top:14px;height:26px;padding:0 10px;background:var(--papel);color:var(--negro);font-family:var(--helv);font-weight:700;font-size:12px;letter-spacing:-.005em}
.ir svg{width:9px;height:9px}
.ir.sec{background:none;color:var(--blanco);border:1px solid var(--linea)}
.motivos{font-size:12px;color:var(--dim);line-height:1.7}
.motivos b{color:var(--blanco);font-weight:500;display:inline-block;min-width:2.2em}

html[data-lang="es"] .l-en,html[data-lang="en"] .l-es{display:none}

@media (max-width:820px){
  body{overflow:auto}
  :root{--panel:100vw}
  #mapa{position:relative;top:auto;height:56vh;margin-top:calc(var(--bar) + var(--strip))}
  .panel{position:relative;top:auto;width:auto;border-right:none;border-top:1px solid var(--linea);min-height:60vh}
  .lista,.det{overflow:visible}
  .links a:not(.on){display:none}
  .strip canvas{display:none}
  .intro h1{font-size:26px}
  .cargando{left:50%;top:calc(var(--bar) + var(--strip) + 28vh)}
}
@media (prefers-reduced-motion:reduce){.strip canvas{display:none}}
`;

export function renderMapa(opciones: { puntos: PuntoEdicion[]; ultima?: number }): string {
  const datos = JSON.stringify({
    ed: opciones.puntos,
    base: BASE,
    solRojo: sol("#ff2400"),
  }).replace(/</g, "\\u003c");
  const ultima = opciones.ultima;
  const flecha = `<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M2 8 8 2M3 2h5v5" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>`;
  return `<!doctype html><html lang="es" data-lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>news_405 · el mundo, filtrado</title>
<meta name="description" content="Noticias de diseño, arte, cultura y tecnología ubicadas donde pasan, filtradas y cruzadas entre medios. Las arma una redacción de agentes para el estudio mthd_405.">
<link rel="stylesheet" href="${MAPLIBRE}/maplibre-gl.css">
<style>${CSS}</style>
<script>(function(){try{var l=localStorage.getItem('news405-lang');if(l==='en'||l==='es'){document.documentElement.setAttribute('data-lang',l);document.documentElement.lang=l;}}catch(e){}})();</script>
</head><body>
<header class="top">
  <div class="bar">
    <a class="pill" href="${BASE}"><span><b>news</b>_405</span></a>
    <nav class="links" aria-label="Secciones">
      <a class="on" href="${BASE}" aria-current="page"><span class="l-es">globo</span><span class="l-en">globe</span></a>
      ${ultima != null ? `<a href="${BASE}/e/${ultima}"><span class="l-es">edición</span><span class="l-en">issue</span> ${String(ultima).padStart(3, "0")}</a>` : ""}
      <a href="${BASE}/redaccion"><span class="l-es">redacción</span><span class="l-en">newsroom</span></a>
      <a href="${BASE}/archivo"><span class="l-es">archivo</span><span class="l-en">archive</span></a>
    </nav>
    <div class="der">
      <button id="lang" type="button" aria-label="Cambiar idioma"><span class="l-es">en</span><span class="l-en">es</span></button>
      <a href="https://www.mthd405.xyz" target="_blank" rel="noopener" aria-label="mthd_405">${sol("#f4f4f4", 20).replace("<svg ", '<svg class="solcito" ')}</a>
    </div>
  </div>
  <div class="strip">
    <span class="t"><span class="l-es">el mundo, filtrado_</span><span class="l-en">the world, filtered_</span></span>
    <canvas id="dith" height="16" aria-hidden="true"></canvas>
    <span class="reloj" id="reloj"></span>
  </div>
</header>

<div id="mapa" role="application" aria-label="Globo con las noticias ubicadas"></div>
<div class="cargando" id="cargando"><span class="l-es">leyendo las fuentes…</span><span class="l-en">reading the sources…</span></div>
<div class="tip" id="tip"></div>

<aside class="panel" aria-label="Noticias">
  <div class="intro">
    <h1><span class="l-es">a new system for receiving the news_</span><span class="l-en">a new system for receiving the news_</span></h1>
    <p><span class="l-es">Diseño, arte, cultura y tecnología, ubicados donde pasan. Leemos los medios, sacamos el relleno y mostramos quién lo dijo primero y a quién cita cada uno.</span><span class="l-en">Design, art, culture and technology, placed where they happen. We read the outlets, drop the filler and show who said it first and whom each one cites.</span></p>
  </div>
  <div class="ley" aria-label="Cómo se lee el mapa">
    <div><span class="sw sw-sol">${sol("#ff2400", 16)}</span><span><span class="l-es"><b>Edición:</b> lo que eligió y verificó la redacción.</span><span class="l-en"><b>Issue:</b> what the newsroom picked and checked.</span></span></div>
    <div><span class="sw sw-rad"></span><span><span class="l-es"><b>Radar:</b> lo que publican los medios, filtrado, sin verificar.</span><span class="l-en"><b>Radar:</b> what outlets publish, filtered, not checked.</span></span></div>
    <div><span class="sw sw-cal"></span><span><span class="l-es"><b>Cruce:</b> lo publicaron dos o más medios distintos.</span><span class="l-en"><b>Crossing:</b> two or more outlets published it.</span></span></div>
  </div>
  <div class="tabs" role="tablist" id="tabs">
    <button role="tab" data-tab="cal" aria-selected="true"><span class="l-es">cruces</span><span class="l-en">crossings</span><span class="c" id="c-cal"></span></button>
    <button role="tab" data-tab="ed" aria-selected="false"><span class="l-es">edición</span><span class="l-en">issue</span><span class="c" id="c-ed"></span></button>
    <button role="tab" data-tab="rad" aria-selected="false">radar<span class="c" id="c-rad"></span></button>
  </div>
  <div class="filtros" id="filtros" hidden></div>
  <div class="lista" id="lista"></div>
  <div class="det" id="det" hidden></div>
  <div class="pie" id="pie"></div>
</aside>

<script id="datos" type="application/json">${datos}</script>
<script src="${MAPLIBRE}/maplibre-gl.js"></script>
<script>var FLECHA=${JSON.stringify(flecha)};</script>
<script>${CLIENTE}</script>
</body></html>`;
}

// El JS de la página. Va como texto plano, sin plantillas de JS adentro, para no chocar con el template de TS.
const CLIENTE = `
(function(){
var D=JSON.parse(document.getElementById('datos').textContent);
var ED=D.ed||[], RAD=[], TEMAS=[], PRIM=[], DESC=null, REV=0, DUENOS={};
var html=document.documentElement;
function lang(){ return html.getAttribute('data-lang')==='en'?'en':'es'; }
function L(es,en){ return lang()==='en'?en:es; }
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function bi(t){ return t ? esc(t[lang()]||t.es) : ''; }
function hace(iso){
  if(!iso) return ''; var m=Math.round((Date.now()-Date.parse(iso))/60000); if(isNaN(m)) return '';
  if(m<60) return L('hace '+m+' min', m+' min ago');
  var h=Math.round(m/60); if(h<48) return L('hace '+h+' h', h+' h ago');
  return L('hace '+Math.round(h/24)+' d', Math.round(h/24)+' d ago');
}
function dur(m){ if(m==null) return ''; if(m<60) return m+' min'; return (Math.round(m/6)/10)+' h'; }
function dom(u){ try{ return new URL(u).hostname.replace(/^www\\./,''); }catch(e){ return ''; } }

// ---------- idioma ----------
document.getElementById('lang').addEventListener('click',function(){
  var n=lang()==='en'?'es':'en'; html.setAttribute('data-lang',n); html.lang=n;
  try{ localStorage.setItem('news405-lang',n); }catch(e){}
  if(mapa && mapa.isStyleLoaded()) etiquetas();
  pintar();
});

// ---------- reloj y banda de dithering (la única animación que no pide nadie) ----------
function reloj(){
  var d=new Date(), f=function(tz){ return d.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',hour12:false,timeZone:tz}); };
  document.getElementById('reloj').textContent='ba '+f('America/Argentina/Buenos_Aires')+' · utc '+f('UTC');
}
reloj(); setInterval(reloj,15000);
(function(){
  var c=document.getElementById('dith'); if(!c) return; var x=c.getContext('2d');
  var B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
  function tam(){ c.width=Math.max(1,Math.floor(c.clientWidth/2)); }
  tam(); window.addEventListener('resize',tam);
  var t=0;
  function paso(){
    t+=0.025; var w=c.width,h=c.height; x.clearRect(0,0,w,h); x.fillStyle='#0a0a0a';
    for(var i=0;i<w;i++){ var v=(Math.sin(i*0.045-t*2)+Math.sin(i*0.013+t))*0.25+0.5;
      for(var j=0;j<h;j++){ if(v>(B[(j&3)*4+(i&3)]+0.5)/16) x.fillRect(i,j,1,1); } }
    setTimeout(function(){ requestAnimationFrame(paso); },80);
  }
  if(!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches)) paso();
})();

// ---------- mapa ----------
var mapa=null;
function nombre(){ return lang()==='en' ? ['coalesce',['get','name:en'],['get','name:latin'],['get','name']] : ['coalesce',['get','name:es'],['get','name:latin'],['get','name']]; }
function estilo(){
  var gris='#1b1b1b';
  return {
    version:8,
    glyphs:'https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf',
    projection:{type:'globe'},
    sky:{'sky-color':'#0a0a0a','horizon-color':'#2a2a2a','fog-color':'#0a0a0a','atmosphere-blend':['interpolate',['linear'],['zoom'],0,0.9,4,0.6,7,0]},
    sources:{ofm:{type:'vector',url:'https://tiles.openfreemap.org/planet'}},
    layers:[
      {id:'tierra',type:'background',paint:{'background-color':gris}},
      {id:'hielo',type:'fill',source:'ofm','source-layer':'landcover',filter:['==',['get','class'],'ice'],paint:{'fill-color':'#202020'}},
      {id:'agua',type:'fill',source:'ofm','source-layer':'water',paint:{'fill-color':'#070707'}},
      {id:'costa',type:'line',source:'ofm','source-layer':'water',minzoom:2,paint:{'line-color':'#333','line-width':0.5}},
      {id:'rios',type:'line',source:'ofm','source-layer':'waterway',minzoom:6,paint:{'line-color':'#101010','line-width':1}},
      {id:'urbano',type:'fill',source:'ofm','source-layer':'landuse',minzoom:5,filter:['in',['get','class'],['literal',['residential','suburb','neighbourhood','commercial','industrial']]],paint:{'fill-color':'#222'}},
      {id:'rutas',type:'line',source:'ofm','source-layer':'transportation',minzoom:5,filter:['in',['get','class'],['literal',['motorway','trunk','primary']]],paint:{'line-color':'#2c2c2c','line-width':['interpolate',['linear'],['zoom'],5,0.4,10,1.4]}},
      {id:'calles',type:'line',source:'ofm','source-layer':'transportation',minzoom:10,filter:['in',['get','class'],['literal',['secondary','tertiary','minor']]],paint:{'line-color':'#262626','line-width':0.6}},
      {id:'edificios',type:'fill',source:'ofm','source-layer':'building',minzoom:13,paint:{'fill-color':'#262626'}},
      {id:'provincias',type:'line',source:'ofm','source-layer':'boundary',minzoom:2.5,filter:['all',['==',['get','admin_level'],4],['!=',['get','maritime'],1]],paint:{'line-color':'#3a3a3a','line-width':0.6,'line-dasharray':[2,2]}},
      {id:'paises',type:'line',source:'ofm','source-layer':'boundary',filter:['all',['==',['get','admin_level'],2],['!=',['get','maritime'],1]],paint:{'line-color':'#5e5e5e','line-width':['interpolate',['linear'],['zoom'],0,0.5,5,1.1]}},
      {id:'n-oceanos',type:'symbol',source:'ofm','source-layer':'water_name',filter:['==',['get','class'],'ocean'],layout:{'text-field':nombre(),'text-font':['Noto Sans Italic'],'text-size':11,'text-letter-spacing':0.2},paint:{'text-color':'#3d3d3d'}},
      {id:'n-paises',type:'symbol',source:'ofm','source-layer':'place',filter:['==',['get','class'],'country'],layout:{'text-field':nombre(),'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],1,10,5,14],'text-max-width':8},paint:{'text-color':'#8d8d8d','text-halo-color':'#0a0a0a','text-halo-width':1}},
      {id:'n-provincias',type:'symbol',source:'ofm','source-layer':'place',minzoom:4,filter:['==',['get','class'],'state'],layout:{'text-field':nombre(),'text-font':['Noto Sans Italic'],'text-size':10.5},paint:{'text-color':'#5f5f5f','text-halo-color':'#0a0a0a','text-halo-width':1}},
      {id:'n-ciudades',type:'symbol',source:'ofm','source-layer':'place',minzoom:3,filter:['==',['get','class'],'city'],layout:{'text-field':nombre(),'text-font':['Noto Sans Regular'],'text-size':['interpolate',['linear'],['zoom'],3,10,8,14],'text-anchor':'top','text-offset':[0,0.4],'symbol-sort-key':['get','rank']},paint:{'text-color':'#a8a8a8','text-halo-color':'#0a0a0a','text-halo-width':1.2}},
      {id:'n-pueblos',type:'symbol',source:'ofm','source-layer':'place',minzoom:7,filter:['in',['get','class'],['literal',['town','suburb']]],layout:{'text-field':nombre(),'text-font':['Noto Sans Regular'],'text-size':11},paint:{'text-color':'#7a7a7a','text-halo-color':'#0a0a0a','text-halo-width':1}}
    ]
  };
}
function etiquetas(){ ['n-oceanos','n-paises','n-provincias','n-ciudades','n-pueblos'].forEach(function(id){ if(mapa.getLayer(id)) mapa.setLayoutProperty(id,'text-field',nombre()); }); }

var movil=window.matchMedia('(max-width:820px)').matches;
try{
  mapa=new maplibregl.Map({container:'mapa',style:estilo(),center:[-40,18],zoom:movil?0.6:1.55,minZoom:0.4,maxZoom:15,attributionControl:{compact:true},dragRotate:false,pitchWithRotate:false,
    padding: movil?undefined:{left:420,top:0,right:0,bottom:0}});
  mapa.addControl(new maplibregl.NavigationControl({showCompass:false}),'bottom-right');
}catch(e){ document.getElementById('cargando').textContent=L('El navegador no pudo abrir el mapa (necesita WebGL).','Your browser could not open the map (WebGL needed).'); }

function geo(feats){ return {type:'FeatureCollection',features:feats}; }
function pt(l,props){ return {type:'Feature',geometry:{type:'Point',coordinates:[l.lon,l.lat]},properties:props}; }

// arco de círculo máximo entre dos lugares, en puntos
function arco(a,b){
  var R=Math.PI/180, la1=a.lat*R, lo1=a.lon*R, la2=b.lat*R, lo2=b.lon*R;
  var d=2*Math.asin(Math.sqrt(Math.pow(Math.sin((la2-la1)/2),2)+Math.cos(la1)*Math.cos(la2)*Math.pow(Math.sin((lo2-lo1)/2),2)));
  if(d<1e-6) return [[a.lon,a.lat]];
  var out=[];
  for(var i=0;i<=64;i++){ var f=i/64, A=Math.sin((1-f)*d)/Math.sin(d), B=Math.sin(f*d)/Math.sin(d);
    var x=A*Math.cos(la1)*Math.cos(lo1)+B*Math.cos(la2)*Math.cos(lo2), y=A*Math.cos(la1)*Math.sin(lo1)+B*Math.cos(la2)*Math.sin(lo2), z=A*Math.sin(la1)+B*Math.sin(la2);
    out.push([Math.atan2(y,x)/R, Math.atan2(z,Math.sqrt(x*x+y*y))/R]); }
  return out;
}

if(mapa) mapa.on('load',function(){
  var img=new Image(); img.onload=function(){ if(!mapa.hasImage('sol')) mapa.addImage('sol',img,{pixelRatio:7}); };
  img.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(D.solRojo);

  mapa.addSource('arcos',{type:'geojson',data:geo([])});
  mapa.addSource('rad',{type:'geojson',data:geo([]),cluster:true,clusterRadius:34,clusterMaxZoom:6,clusterProperties:{cal:['+',['case',['get','cal'],1,0]]}});
  mapa.addSource('ed',{type:'geojson',data:geo(ED.map(function(p,i){ return pt(p.lugar,{i:i,k:p.k}); }))});
  mapa.addSource('sel',{type:'geojson',data:geo([])});

  mapa.addLayer({id:'arcos',type:'line',source:'arcos',layout:{'line-cap':'round'},paint:{'line-color':'#f1f1ee','line-width':1.4,'line-dasharray':[2,2]}});
  mapa.addLayer({id:'rad-grupo-cal',type:'circle',source:'rad',filter:['all',['has','point_count'],['>',['get','cal'],0]],paint:{'circle-radius':['step',['get','point_count'],15,5,19,15,23],'circle-color':'rgba(0,0,0,0)','circle-stroke-color':'#f4f4f4','circle-stroke-width':1.4}});
  mapa.addLayer({id:'rad-grupo',type:'circle',source:'rad',filter:['has','point_count'],paint:{'circle-radius':['step',['get','point_count'],10,5,14,15,18],'circle-color':'#76abff','circle-stroke-color':'#0a0a0a','circle-stroke-width':1.5}});
  mapa.addLayer({id:'rad-grupo-n',type:'symbol',source:'rad',filter:['has','point_count'],layout:{'text-field':['get','point_count_abbreviated'],'text-font':['Noto Sans Bold'],'text-size':11,'text-allow-overlap':true},paint:{'text-color':'#0a0a0a'}});
  mapa.addLayer({id:'rad-cal',type:'circle',source:'rad',filter:['all',['!',['has','point_count']],['get','cal']],paint:{'circle-radius':9,'circle-color':'rgba(0,0,0,0)','circle-stroke-color':'#f4f4f4','circle-stroke-width':1.4}});
  mapa.addLayer({id:'rad-punto',type:'circle',source:'rad',filter:['!',['has','point_count']],paint:{'circle-radius':5,'circle-color':'#76abff','circle-stroke-color':'#0a0a0a','circle-stroke-width':1.2}});
  mapa.addLayer({id:'ed-sol',type:'symbol',source:'ed',layout:{'icon-image':'sol','icon-size':['case',['==',['get','k'],'nota'],1,0.75],'icon-allow-overlap':true}});
  mapa.addLayer({id:'sel',type:'circle',source:'sel',paint:{'circle-radius':17,'circle-color':'rgba(0,0,0,0)','circle-stroke-color':'#ff2400','circle-stroke-width':1.6}});

  // tooltips
  var tip=document.getElementById('tip');
  function mostrar(e,h){ tip.innerHTML=h; tip.style.display='block'; var x=e.originalEvent.clientX+14, y=e.originalEvent.clientY+14; if(x+310>innerWidth) x=e.originalEvent.clientX-310; tip.style.left=x+'px'; tip.style.top=y+'px'; }
  function ocultar(){ tip.style.display='none'; mapa.getCanvas().style.cursor=''; }
  mapa.on('mousemove','rad-punto',function(e){ var p=RAD[e.features[0].properties.i]; if(!p) return; mapa.getCanvas().style.cursor='pointer';
    mostrar(e,'<div class="m">'+esc(p.fuente)+' · '+hace(p.fecha)+' · '+esc(p.lugar.ciudad)+'</div><div class="h">'+esc(p.titulo)+'</div>'); });
  mapa.on('mousemove','rad-grupo',function(e){ var n=e.features[0].properties.point_count, c=e.features[0].properties.cal; mapa.getCanvas().style.cursor='pointer';
    mostrar(e,'<div class="h">'+n+L(' noticias en esta zona',' stories in this area')+'</div><div class="m">'+(c?c+L(' son parte de un cruce. ',' are part of a crossing. '):'')+L('Tocá para acercarte.','Click to zoom in.')+'</div>'); });
  mapa.on('mousemove','ed-sol',function(e){ var p=ED[e.features[0].properties.i]; if(!p) return; mapa.getCanvas().style.cursor='pointer';
    mostrar(e,'<div class="m">'+L('edición ','issue ')+String(p.n).padStart(3,'0')+' · '+esc(p.lugar.ciudad)+'</div><div class="h">'+bi(p.titulo)+'</div>'); });
  ['rad-punto','rad-grupo','ed-sol'].forEach(function(id){ mapa.on('mouseleave',id,ocultar); });

  mapa.on('click','rad-grupo',function(e){ var f=e.features[0]; mapa.getSource('rad').getClusterExpansionZoom(f.properties.cluster_id).then(function(z){ mapa.easeTo({center:f.geometry.coordinates,zoom:z+0.3}); }); });
  mapa.on('click','rad-punto',function(e){ abrirRadar(e.features[0].properties.i); });
  mapa.on('click','ed-sol',function(e){ abrirEd(e.features[0].properties.i); });

  cargarRadar();
});

function marcar(l){ if(mapa && mapa.getSource('sel')) mapa.getSource('sel').setData(geo(l?[pt(l,{})]:[])); }
function arcos(pares){ if(mapa && mapa.getSource('arcos')) mapa.getSource('arcos').setData(geo(pares.map(function(p){ return {type:'Feature',geometry:{type:'LineString',coordinates:arco(p[0],p[1])},properties:{}}; }))); }
function volar(l,z){ if(mapa) mapa.flyTo({center:[l.lon,l.lat],zoom:Math.max(mapa.getZoom(),z||3.2),speed:1.2,essential:true}); }

// ---------- datos ----------
function cargarRadar(){
  fetch(D.base+'/radar.json',{cache:'no-store'}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }).then(function(d){
    RAD=d.puntos||[]; TEMAS=d.temas||[]; PRIM=d.primeros||[]; DESC=d.descartados; REV=d.revisados||0; DUENOS=d.duenos||{};
    var enCruce={}; TEMAS.forEach(function(t){ t.items.forEach(function(x){ enCruce[x.url]=t.id; }); });
    RAD.forEach(function(p){ if(!p.tema_id && enCruce[p.url]) p.tema_id=enCruce[p.url]; });
    if(mapa && mapa.getSource('rad')) mapa.getSource('rad').setData(geo(RAD.map(function(p,i){ return pt(p.lugar,{i:i,cal:!!p.tema_id}); })));
    document.getElementById('cargando').style.display='none';
    pintar();
  }).catch(function(){
    document.getElementById('cargando').innerHTML=L('No se pudieron leer las fuentes. Recargá la página en un minuto.','The sources could not be read. Reload the page in a minute.');
  });
}

// ---------- panel ----------
var tab='cal', filtro=null, vista=null; // vista: null = lista; si no, {tipo, i}
var NOMBRE={ia:['ia','ai'],dev:['dev','dev'],'diseño':['diseño','design'],arte:['arte','art'],cultura:['cultura','culture'],mundo:['mundo','world'],cripto:['cripto','crypto'],varios:['varios','misc'],local:['local','local']};
var LISTA=document.getElementById('lista'), DET=document.getElementById('det'), FIL=document.getElementById('filtros');
document.getElementById('tabs').addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; tab=b.getAttribute('data-tab'); vista=null; marcar(null); arcos([]); pintar(); });

function duenoCorto(f){
  var d=DUENOS[f]; if(!d) return '';
  return esc(d.dueno)+(d.tipo?' · '+esc(d.tipo):'');
}
var VEREDICTO={
  fuente_unica:[['Es una sola fuente repetida','Todos los medios apuntan al mismo origen: '],['It is one source, repeated','Every outlet points to the same origin: ']],
  independientes:[['Se confirman por separado','Cada medio cita un origen distinto.'],['Confirmed separately','Each outlet cites a different origin.']],
  mixto:[['Origen compartido en parte','Algunos medios comparten origen y otros citan fuentes propias. En común: '],['Partly shared origin','Some outlets share an origin and others cite their own. In common: ']],
  sin_citas:[['No alcanza para comparar','Menos de dos de estas notas dicen de dónde sacaron el dato.'],['Not enough to compare','Fewer than two of these stories say where the information came from.']]
};

function filaCal(t,i){
  var r=t.rastro, v=r?r.veredicto:'';
  var vv = v==='fuente_unica'?L('una sola fuente','one source'): v==='independientes'?L('confirmado por separado','confirmed separately'): v==='mixto'?L('origen compartido en parte','partly shared'):'';
  return '<button class="it" data-cal="'+i+'"><div class="m"><span class="ic sw-cal"></span><span class="f">'+t.fuentes.length+L(' medios',' outlets')+'</span><span>'+hace(t.primero.fecha)+'</span></div>'+
    '<h3>'+esc(t.primero.titulo)+'</h3><div class="l">'+L('primero: ','first: ')+esc(t.primero.fuente)+(t.ventaja_min!=null?', '+dur(t.ventaja_min)+L(' antes',' ahead'):'')+(vv?' <span class="tag">'+vv+'</span>':'')+'</div></button>';
}
function filaEd(p,i){
  return '<button class="it'+(vista&&vista.tipo==='ed'&&vista.i===i?' sel':'')+'" data-ed="'+i+'"><div class="m"><span class="ic sw-sol" style="display:inline-flex">'+D.solRojo.replace('width="186" height="186"','width="12" height="12"')+'</span><span class="f">'+esc(p.kicker)+'</span></div><h3>'+bi(p.titulo)+'</h3><div class="l">'+esc(p.lugar.ciudad)+', '+esc(p.lugar.pais)+' · '+p.hechos+L(' hechos, ',' facts, ')+p.fuentes+L(' fuentes',' sources')+'</div></button>';
}
function filaRad(p,i){
  return '<button class="it'+(vista&&vista.tipo==='rad'&&vista.i===i?' sel':'')+'" data-rad="'+i+'"><div class="m"><span class="ic sw-rad"></span><span class="f">'+esc(p.fuente)+'</span><span>'+hace(p.fecha)+'</span></div><h3>'+esc(p.titulo)+'</h3><div class="l">'+esc(p.lugar.ciudad)+(p.tema_id?' <span class="tag">'+L('cruce','crossing')+'</span>':'')+'</div></button>';
}

function pintar(){
  document.getElementById('c-cal').textContent=TEMAS.length||'';
  document.getElementById('c-ed').textContent=ED.length||'';
  document.getElementById('c-rad').textContent=RAD.length||'';
  document.querySelectorAll('#tabs button').forEach(function(b){ b.setAttribute('aria-selected', b.getAttribute('data-tab')===tab?'true':'false'); });
  pie();
  if(vista){ LISTA.hidden=true; FIL.hidden=true; DET.hidden=false; detalle(); return; }
  DET.hidden=true; LISTA.hidden=false; FIL.hidden = tab!=='rad';
  var h='';
  if(tab==='cal'){
    h = TEMAS.length ? TEMAS.map(filaCal).join('') : (REV ? '<div class="vacio">'+L('Ahora mismo ninguna noticia la publicaron dos o más medios distintos.','Right now no story was published by two or more different outlets.')+'</div>' : '');
    if(PRIM.length) h+='<div class="vacio">'+L('<b>Quién llega primero</b> (últimas 48 h): ','<b>Who gets there first</b> (last 48 h): ')+PRIM.slice(0,5).map(function(p){ return esc(p.fuente)+' '+p.veces; }).join(', ')+'.</div>';
  } else if(tab==='ed'){
    h = ED.length ? ED.map(filaEd).join('') : '<div class="vacio">'+L('<b>Todavía no hay una edición en el globo.</b> La redacción publica una por día, después de que el equipo la aprueba. Mientras tanto, el radar y los cruces muestran lo que se está moviendo.','<b>No issue on the globe yet.</b> The newsroom publishes one a day, after the team approves it. Meanwhile, the radar and crossings show what is moving.')+'</div>';
  } else {
    var temas={}; RAD.forEach(function(p){ temas[p.tema]=(temas[p.tema]||0)+1; });
    FIL.innerHTML='<button data-f="" class="'+(filtro?'':'on')+'">'+L('todo','all')+' '+RAD.length+'</button>'+Object.keys(temas).sort(function(a,b){return temas[b]-temas[a];}).map(function(k){ var n=NOMBRE[k]||[k,k]; return '<button data-f="'+esc(k)+'" class="'+(filtro===k?'on':'')+'">'+esc(n[lang()==='en'?1:0])+' '+temas[k]+'</button>'; }).join('');
    var vis=RAD.map(function(p,i){return [p,i];}).filter(function(x){ return !filtro || x[0].tema===filtro; });
    h = vis.map(function(x){ return filaRad(x[0],x[1]); }).join('');
  }
  LISTA.innerHTML=h;
}
FIL.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; filtro=b.getAttribute('data-f')||null; pintar(); });
LISTA.addEventListener('click',function(e){ var b=e.target.closest('.it'); if(!b) return;
  if(b.hasAttribute('data-cal')) abrirTema(+b.getAttribute('data-cal'));
  else if(b.hasAttribute('data-ed')) abrirEd(+b.getAttribute('data-ed'));
  else if(b.hasAttribute('data-rad')) abrirRadar(+b.getAttribute('data-rad'));
});
DET.addEventListener('click',function(e){
  var b=e.target.closest('[data-accion]'); if(!b) return;
  var a=b.getAttribute('data-accion');
  if(a==='volver'){ vista=null; marcar(null); arcos([]); pintar(); }
  if(a==='tema'){ var k=TEMAS.findIndex(function(t){ return t.id===b.getAttribute('data-id'); }); if(k>=0) abrirTema(k); }
  if(a==='motivos'){ vista={tipo:'motivos'}; pintar(); }
});
document.getElementById('pie').addEventListener('click',function(e){ if(e.target.closest('[data-accion="motivos"]')){ vista={tipo:'motivos'}; pintar(); } });
document.addEventListener('keydown',function(e){ if(e.key==='Escape' && vista){ vista=null; marcar(null); arcos([]); pintar(); } });

function pie(){
  var p=document.getElementById('pie');
  if(!DESC){ p.textContent=''; return; }
  p.innerHTML=L('Leídas ','Read ')+REV+L(' noticias de las últimas 48 h. El filtro anti slop sacó ',' stories from the last 48 h. The anti-slop filter dropped ')+DESC.total+' (<button data-accion="motivos">'+L('ver por qué','see why')+'</button>).';
}

function abrirTema(i){ vista={tipo:'cal',i:i}; tab='cal'; var t=TEMAS[i];
  var lugares=t.items.map(function(x){ var p=RAD.filter(function(r){ return r.url===x.url; })[0]; return p?p.lugar:null; }).filter(Boolean);
  if(lugares.length){ volar(lugares[0],2.2); marcar(lugares[0]); var pares=[]; for(var k=1;k<lugares.length;k++) if(lugares[k].ciudad!==lugares[0].ciudad) pares.push([lugares[0],lugares[k]]); arcos(pares); }
  pintar(); DET.scrollTop=0;
}
function abrirEd(i){ vista={tipo:'ed',i:i}; tab='ed'; var p=ED[i]; volar(p.lugar,3.5); marcar(p.lugar); arcos((p.otros||[]).map(function(o){ return [p.lugar,o]; })); pintar(); DET.scrollTop=0; }
function abrirRadar(i){ vista={tipo:'rad',i:i}; var p=RAD[i]; volar(p.lugar,3.5); marcar(p.lugar); arcos([]); if(tab==='ed') tab='rad'; pintar(); DET.scrollTop=0; }

// el grafo del rastro: medios (izquierda, en orden de llegada) y a quién citan (derecha)
function grafo(items,comunes){
  var der=[], idx={};
  items.forEach(function(it){ (it.citas.dominios||[]).slice(0,4).forEach(function(d){ if(!(d.dominio in idx)){ idx[d.dominio]=der.length; der.push(d.dominio); } }); });
  der.sort(function(a,b){ return (comunes.indexOf(b)>=0)-(comunes.indexOf(a)>=0); }); idx={}; der.forEach(function(d,k){ idx[d]=k; });
  var filas=Math.max(items.length,der.length), H=filas*26+10, W=340, xl=8, xr=W-150;
  var s='<svg class="grafo" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+L('A quién cita cada medio','Whom each outlet cites')+'">';
  items.forEach(function(it,k){ var y=18+k*26;
    (it.citas.dominios||[]).slice(0,4).forEach(function(d){ var y2=18+idx[d.dominio]*26, c=comunes.indexOf(d.dominio)>=0;
      s+='<path d="M'+(xr-150)+' '+(y-4)+' C'+(xr-60)+' '+(y-4)+' '+(xr-90)+' '+(y2-4)+' '+(xr-8)+' '+(y2-4)+'" fill="none" stroke="'+(c?'#ff2400':'#3a3a3a')+'" stroke-width="'+(c?1.6:1)+'"/>'; });
  });
  items.forEach(function(it,k){ var y=18+k*26; s+='<g class="med"><rect x="'+(xr-152)+'" y="'+(y-8)+'" width="4" height="8" fill="#76abff"/><text x="'+xl+'" y="'+y+'">'+esc((k===0?'1° ':'')+it.fuente).slice(0,22)+'</text></g>'; });
  der.forEach(function(d,k){ var y=18+k*26, c=comunes.indexOf(d)>=0; s+='<g class="'+(c?'com':'')+'"><rect x="'+(xr-8)+'" y="'+(y-8)+'" width="4" height="8" fill="'+(c?'#ff2400':'#5a5a5a')+'"/><text x="'+xr+'" y="'+y+'">'+esc(d).slice(0,24)+'</text></g>'; });
  return s+'</svg>';
}

function detalle(){
  var v=vista, h='<button class="volver" data-accion="volver">'+L('volver a la lista','back to the list')+'</button>';
  if(v.tipo==='cal'){
    var t=TEMAS[v.i], r=t.rastro;
    h+='<div class="tipo">'+L('cruce · ','crossing · ')+t.fuentes.length+L(' medios distintos',' different outlets')+'</div><h2>'+esc(t.primero.titulo)+'</h2>';
    h+='<div class="dato">'+L('Lo publicó primero <b>','First published by <b>')+esc(t.primero.fuente)+'</b>, '+hace(t.primero.fecha)+(t.ventaja_min!=null?L(', <b>'+dur(t.ventaja_min)+'</b> antes que el siguiente medio.',', <b>'+dur(t.ventaja_min)+'</b> before the next outlet.'):'.')+'</div>';
    if(r){
      var V=VEREDICTO[r.veredicto][lang()==='en'?1:0];
      h+='<div class="veredicto"><b>'+V[0]+'</b>'+V[1]+((r.veredicto==='fuente_unica'||r.veredicto==='mixto')?esc(r.comunes.join(', '))+'.':'')+'</div>';
      h+='<h4>'+L('A quién cita cada medio','Whom each outlet cites')+'</h4>'+grafo(r.items,r.comunes);
    }
    h+='<h4>'+L('Uno por uno, en orden de llegada','One by one, in order of arrival')+'</h4>';
    (r?r.items:t.items).forEach(function(it,k){
      var d=DUENOS[it.fuente];
      var cit = !it.citas ? '' : (!it.citas.leida ? L('No se pudo leer: el sitio bloquea a los lectores automáticos.','Could not be read: the site blocks automated readers.') :
        (it.citas.dominios.length ? L('Cita a: ','Cites: ')+it.citas.dominios.slice(0,6).map(function(c){ return '<a class="'+(r&&r.comunes.indexOf(c.dominio)>=0?'c':'')+'" href="'+esc(c.url)+'" target="_blank" rel="noopener">'+esc(c.dominio)+'</a>'; }).join(', ') : L('No cita ninguna fuente externa.','Cites no outside source.')));
      h+='<div class="paso"><time>'+hace(it.fecha)+'</time><div><div class="f">'+esc(it.fuente)+(k===0?'<span class="uno">1°</span>':'')+'</div>'+
        (d?'<div class="du">'+esc(d.dueno)+(d.tipo?' · '+esc(d.tipo):'')+(d.interes?'<br><span class="int">'+esc(d.interes)+'</span>':'')+'</div>':'')+
        '<a class="h" href="'+esc(it.url)+'" target="_blank" rel="noopener">'+esc(it.titulo)+'</a>'+(cit?'<div class="ci">'+cit+'</div>':'')+'</div></div>';
    });
  } else if(v.tipo==='ed'){
    var p=ED[v.i];
    h+='<div class="tipo">'+L('edición ','issue ')+String(p.n).padStart(3,'0')+' · '+(p.k==='nota'?L('nota','story'):L('breve','brief'))+'</div><h2>'+bi(p.titulo)+'</h2>'+(p.resumen?'<p>'+bi(p.resumen)+'</p>':'');
    h+='<div class="dato"><b>'+esc(p.lugar.ciudad)+', '+esc(p.lugar.pais)+'</b>'+(p.lugar.motivo?', '+esc(p.lugar.motivo):'')+'.<br>'+p.hechos+L(' hechos verificados con ',' facts checked against ')+p.fuentes+L(' fuentes.',' sources.')+(p.primero?'<br>'+L('Lo tuvo primero ','First reported by ')+esc(p.primero.fuente)+', '+esc(p.primero.cuando)+'.':'')+'</div>';
    h+='<a class="ir" href="'+esc(p.url)+'">'+L('Leer la nota en la edición','Read the story in the issue')+'</a>';
  } else if(v.tipo==='rad'){
    var q=RAD[v.i], du=DUENOS[q.fuente];
    h+='<div class="tipo">radar · '+esc(q.fuente)+' · '+hace(q.fecha)+'</div><h2>'+esc(q.titulo)+'</h2>';
    h+='<div class="dato">'+L('En el mapa en <b>','On the map in <b>')+esc(q.lugar.ciudad)+', '+esc(q.lugar.pais)+'</b>: '+esc(q.motivo)+'.'+L(' Lo ubicó el sistema, no una persona.',' Placed by the system, not by a person.')+'</div>';
    if(du) h+='<h4>'+L('Quién está detrás de ','Who is behind ')+esc(q.fuente)+'</h4><div class="dato"><b>'+esc(du.dueno)+'</b>'+(du.tipo?' · '+esc(du.tipo):'')+(du.financiamiento?'<br>'+esc(du.financiamiento):'')+(du.interes?'<br><span style="color:var(--rojo)">'+esc(du.interes)+'</span>':'')+(du.fuentes&&du.fuentes.length?'<br>'+L('Según: ','Source: ')+du.fuentes.slice(0,2).map(function(u){ return '<a style="color:var(--celeste)" href="'+esc(u)+'" target="_blank" rel="noopener">'+esc(dom(u))+'</a>'; }).join(', '):'')+'</div>';
    if(q.tema_id){ var tt=TEMAS.filter(function(t){ return t.id===q.tema_id; })[0];
      if(tt) h+='<div class="veredicto"><b>'+L('También lo publicaron ','Also published by ')+(tt.fuentes.length-1)+L(' medios más',' more outlets')+'</b>'+esc(tt.fuentes.join(', '))+'.</div><button class="ir sec" data-accion="tema" data-id="'+tt.id+'">'+L('Ver el cruce completo','See the full crossing')+'</button> ';
    } else h+='<div class="veredicto"><b>'+L('Una sola fuente por ahora','Only one source so far')+'</b>'+L('Ningún otro medio de los que leemos lo publicó. No está confirmado.','No other outlet we read has published it. Not confirmed.')+'</div>';
    h+='<a class="ir" href="'+esc(q.url)+'" target="_blank" rel="noopener">'+L('Abrir la nota original','Open the original story')+' '+FLECHA+'</a>';
  } else if(v.tipo==='motivos'){
    h+='<div class="tipo">'+L('filtro anti slop','anti-slop filter')+'</div><h2>'+L('Lo que sacamos y por qué','What we dropped and why')+'</h2><p>'+L('Reglas fijas, sin modelo, que corren antes de que una noticia llegue al mapa. Cada descarte queda anotado.','Fixed rules, no model, that run before a story reaches the map. Every drop is logged.')+'</p>';
    h+='<div class="motivos">'+Object.keys(DESC.porMotivo).sort(function(a,b){ return DESC.porMotivo[b]-DESC.porMotivo[a]; }).map(function(k){ return '<b>'+DESC.porMotivo[k]+'</b> '+esc(k); }).join('<br>')+'</div>';
  }
  DET.innerHTML=h;
}
pintar();
})();
`;


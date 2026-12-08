// La portada del diario: un globo con las noticias ubicadas donde pasan.
// Rojo: lo que eligió y verificó la redacción (notas y breves de las ediciones publicadas).
// Celeste: el radar, lo que entra de las fuentes después del filtro anti slop, ubicado sin modelo.
// Los anillos marcan temas calientes (varias fuentes a la vez) y los arcos unen quién lo tuvo primero
// con quiénes lo levantaron después.
// Todo es canvas 2D y JS propio: sin librerías ni CDN (salvo las tipografías del diario).

import { esc } from "./render";
import { CSS, FUENTES_CSS, JS, LOGO } from "./plantilla";
import { TIERRA } from "./mapa-tierra";
import type { Edicion, Lugar } from "./schema";

const BASE = "/eve/v1/diario";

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

const CSS_MAPA = `
html,body{height:100%;margin:0;overflow:hidden;background:var(--bg)}
body.mapa{font-family:var(--ff);color:var(--ink);letter-spacing:var(--tr)}
#globo{position:fixed;inset:0;width:100%;height:100%;display:block;cursor:grab;touch-action:none}
#globo.drag{cursor:grabbing}
.m-top{position:fixed;top:0;left:0;right:0;display:flex;justify-content:space-between;align-items:flex-start;gap:1rem;padding:.9rem 1.1rem;pointer-events:none;z-index:3}
.m-top>*{pointer-events:auto}
.m-brand{display:flex;align-items:center;gap:.7rem}
.m-brand .brand{width:30px;height:30px;fill:var(--ink)}
.m-brand h1{margin:0;line-height:0}
.m-brand #mastc{width:170px;height:auto}
.m-brand .sub{font-size:.56rem;letter-spacing:.18em;text-transform:uppercase;color:var(--ink-mute);line-height:1.5;margin-top:.2rem}
.m-tools{display:flex;gap:.35rem;align-items:center;flex-wrap:wrap;justify-content:flex-end;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase}
.m-tools a,.m-tools button{color:var(--ink-dim);border:1px solid var(--rule);background:color-mix(in srgb,var(--bg) 70%,transparent);padding:.38rem .6rem;font:inherit;letter-spacing:inherit;text-transform:inherit;text-decoration:none;cursor:pointer}
.m-tools a:hover,.m-tools button:hover{color:var(--ink);border-color:var(--ink-mute)}
.m-tools .reloj{color:var(--ink-mute);border:none;background:none;padding:.38rem .3rem}
.panel{position:fixed;left:1.1rem;top:5.2rem;bottom:3.2rem;width:min(380px,calc(100vw - 2.2rem));display:flex;flex-direction:column;border:1px solid var(--rule);background:color-mix(in srgb,var(--bg) 88%,transparent);backdrop-filter:blur(6px);z-index:2}
.tabs{display:flex;border-bottom:1px solid var(--rule)}
.tabs button{flex:1;background:none;border:none;border-right:1px solid var(--rule-soft);color:var(--ink-mute);font:inherit;font-size:.58rem;letter-spacing:.16em;text-transform:uppercase;padding:.7rem .3rem;cursor:pointer}
.tabs button:last-child{border-right:none}
.tabs button[aria-selected="true"]{color:var(--ink);box-shadow:inset 0 -2px 0 var(--rojo)}
.tabs .c{color:var(--ink-mute);margin-left:.3rem}
.filtros{display:flex;flex-wrap:wrap;gap:.3rem;padding:.55rem .7rem;border-bottom:1px solid var(--rule-soft)}
.filtros button{background:none;border:1px solid var(--rule);color:var(--ink-mute);font:inherit;font-size:.55rem;letter-spacing:.12em;text-transform:uppercase;padding:.2rem .45rem;cursor:pointer}
.filtros button.on{color:var(--ink);border-color:var(--celeste)}
.lista{overflow:auto;flex:1;scrollbar-width:thin}
.it{display:block;width:100%;text-align:left;background:none;border:none;border-bottom:1px solid var(--rule-soft);color:var(--ink);font:inherit;padding:.75rem .8rem;cursor:pointer}
.it:hover,.it.sel{background:var(--faint)}
.it .k{display:flex;justify-content:space-between;gap:.5rem;font-size:.55rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-mute)}
.it .k .dot{display:inline-block;width:7px;height:7px;margin-right:.4rem;vertical-align:0}
.it h3{font-family:var(--ff-goth);font-weight:400;font-size:1.12rem;line-height:1.12;letter-spacing:0;margin:.35rem 0 .3rem}
.it.radar h3{font-family:var(--ff);font-size:.76rem;line-height:1.35;letter-spacing:var(--tr);color:var(--ink-soft)}
.it .l{font-size:.58rem;color:var(--ink-mute);letter-spacing:.06em}
.it .l b{color:var(--ink-dim);font-weight:400}
.cadena{font-size:.62rem;color:var(--ink-dim);margin-top:.3rem;line-height:1.5}
.cadena .p{color:var(--rojo)}
.vacio{padding:1rem .8rem;font-size:.72rem;color:var(--ink-mute);line-height:1.5}
.lideres{padding:.7rem .8rem;border-bottom:1px solid var(--rule-soft);font-size:.62rem;color:var(--ink-dim);line-height:1.6}
.lideres .t{font-size:.55rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-mute);display:block;margin-bottom:.2rem}
.card{position:fixed;right:1.1rem;bottom:3.2rem;width:min(400px,calc(100vw - 2.2rem));border:1px solid var(--rule);background:var(--bg);padding:1rem 1.1rem 1.05rem;z-index:4;display:none;box-shadow:0 10px 40px rgba(0,0,0,.35)}
.card.on{display:block}
.card .x{position:absolute;top:.5rem;right:.6rem;background:none;border:none;color:var(--ink-mute);font:inherit;font-size:.9rem;cursor:pointer}
.card .k{font-size:.56rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-mute);padding-right:1.5rem}
.card h2{font-family:var(--ff-goth);font-weight:400;font-size:1.5rem;line-height:1.08;letter-spacing:0;margin:.4rem 0 .55rem}
.card.radar h2{font-family:var(--ff);font-size:.92rem;line-height:1.4;letter-spacing:var(--tr)}
.card p{font-size:.8rem;line-height:1.5;color:var(--ink-soft);margin:.3rem 0}
.card .meta{font-size:.62rem;color:var(--ink-dim);line-height:1.6;margin-top:.5rem;border-top:1px solid var(--rule-soft);padding-top:.5rem}
.card .meta .d::before{content:"◉ ";color:var(--rojo)}
.card a.ir{display:inline-block;margin-top:.7rem;font-size:.6rem;letter-spacing:.16em;text-transform:uppercase;color:var(--ink);border:1px solid var(--rule);padding:.4rem .6rem;text-decoration:none}
.card a.ir:hover{border-color:var(--ink-mute)}
.status{position:fixed;left:0;right:0;bottom:0;display:flex;gap:1.2rem;align-items:center;padding:.65rem 1.1rem;font-size:.56rem;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-mute);border-top:1px solid var(--rule-soft);background:color-mix(in srgb,var(--bg) 85%,transparent);z-index:2;white-space:nowrap;overflow:hidden}
.status b{color:var(--ink-dim);font-weight:400}
.status .ley{display:flex;gap:.9rem;margin-left:auto}
.status .ley i{display:inline-block;width:7px;height:7px;margin-right:.35rem;vertical-align:0}
.status .filtro{cursor:help;border-bottom:1px dotted var(--ink-mute)}
@media (max-width:760px){
  .panel{top:auto;left:0;right:0;bottom:2.4rem;width:auto;height:44vh;border-left:none;border-right:none}
  .card{left:.6rem;right:.6rem;width:auto;bottom:calc(44vh + 3rem)}
  .m-brand #mastc{width:120px}
  .m-tools .reloj,.status .ley,.m-brand .sub{display:none}
}
`;

export function renderMapa(opciones: { puntos: PuntoEdicion[]; ultima?: number }): string {
  const datos = JSON.stringify({ ed: opciones.puntos, tierra: TIERRA }).replace(/</g, "\\u003c");
  const ultima = opciones.ultima;
  return `<!doctype html><html lang="es" data-lang="es"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>news_405 · el mundo, hoy</title>
<meta name="description" content="Noticias de mundo, diseño, arte, cultura y tecnología, ubicadas en el globo. Las arma una redacción de agentes para el estudio mthd_405.">
${FUENTES_CSS}
<style>${CSS}${CSS_MAPA}</style>
<script>
(function(){try{var g=localStorage.getItem('news405-tema');if(g==='light'||g==='dark')document.documentElement.setAttribute('data-theme',g);
var l=localStorage.getItem('news405-lang');if(l==='en'||l==='es'){document.documentElement.setAttribute('data-lang',l);document.documentElement.lang=l;}}catch(e){}})();
</script></head><body class="mapa">
<canvas id="globo" aria-label="Globo con las noticias ubicadas"></canvas>
<header class="m-top">
  <div class="m-brand">${LOGO}<div><h1><span class="sr">news_405</span><canvas id="mastc" width="700" height="190" aria-hidden="true"></canvas></h1>
    <div class="sub"><span class="l-es">Mundo · diseño · arte · cultura · tech — solo hechos</span><span class="l-en">World · design · art · culture · tech — facts only</span></div></div></div>
  <nav class="m-tools">
    <span class="reloj" id="reloj"></span>
    ${ultima != null ? `<a href="${BASE}/e/${ultima}"><span class="l-es">Edición</span><span class="l-en">Issue</span> ${String(ultima).padStart(3, "0")}</a>` : ""}
    <a href="${BASE}/redaccion"><span class="l-es">Redacción</span><span class="l-en">Newsroom</span></a>
    <a href="${BASE}/archivo"><span class="l-es">Archivo</span><span class="l-en">Archive</span></a>
    <button id="lang" type="button"><b id="langL">EN</b></button>
    <button class="tema" id="tema" type="button" aria-pressed="false"><b id="temaL">claro</b></button>
  </nav>
</header>
<aside class="panel" aria-label="Noticias">
  <div class="tabs" role="tablist">
    <button role="tab" data-tab="ed" aria-selected="true"><span class="l-es">Edición</span><span class="l-en">Issue</span><span class="c" id="c-ed"></span></button>
    <button role="tab" data-tab="cal" aria-selected="false"><span class="l-es">Calientes</span><span class="l-en">Hot</span><span class="c" id="c-cal"></span></button>
    <button role="tab" data-tab="rad" aria-selected="false"><span class="l-es">Radar</span><span class="l-en">Radar</span><span class="c" id="c-rad"></span></button>
  </div>
  <div class="filtros" id="filtros" hidden></div>
  <div class="lista" id="lista"></div>
</aside>
<div class="card" id="card" role="dialog" aria-live="polite"><button class="x" id="cardX" type="button" aria-label="Cerrar">×</button><div id="cardB"></div></div>
<footer class="status" id="status">
  <span id="st-1"><span class="l-es">Leyendo fuentes…</span><span class="l-en">Reading sources…</span></span>
  <span class="ley"><span><i style="background:var(--rojo)"></i><span class="l-es">redacción</span><span class="l-en">newsroom</span></span><span><i style="background:var(--celeste)"></i>radar</span><span><i style="border:1px solid var(--ink-dim);border-radius:50%"></i><span class="l-es">tema caliente</span><span class="l-en">hot topic</span></span></span>
</footer>
<script id="datos" type="application/json">${datos}</script>
<script>
(function(){
  var r=document.documentElement, b=document.getElementById('lang'), l=document.getElementById('langL');
  function pinta(){ var a=r.getAttribute('data-lang')||'es'; if(l) l.textContent = a==='es' ? 'EN' : 'ES'; }
  pinta();
  if(b) b.addEventListener('click', function(){
    var n=(r.getAttribute('data-lang')==='en')?'es':'en';
    r.setAttribute('data-lang',n); r.lang=n;
    try{ localStorage.setItem('news405-lang', n); }catch(e){}
    pinta(); if(window.__repintar) window.__repintar();
  });
})();
</script>
<script>${JS}</script>
<script>${CLIENTE}</script>
</body></html>`;
}

// El JS del globo. Va como texto plano (sin plantillas de JS adentro) para no chocar con el template de TS.
const CLIENTE = `
(function(){
var D=JSON.parse(document.getElementById('datos').textContent);
var ED=D.ed||[], RAD=[], TEMAS=[], PRIM=[], DESC=null, REV=0;
var cv=document.getElementById('globo'), ctx=cv.getContext('2d');
var DEG=Math.PI/180;
var lang=function(){ return document.documentElement.getAttribute('data-lang')==='en'?'en':'es'; };
function esc(s){ return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];}); }
function bi(t){ return t ? '<span class="l-es">'+esc(t.es)+'</span><span class="l-en">'+esc(t.en)+'</span>' : ''; }
function hace(iso){
  if(!iso) return ''; var m=Math.round((Date.now()-Date.parse(iso))/60000); if(isNaN(m)) return '';
  var en=lang()==='en';
  if(m<60) return en? m+' min ago' : 'hace '+m+' min';
  var h=Math.round(m/60); if(h<48) return en? h+' h ago' : 'hace '+h+' h';
  var d=Math.round(h/24); return en? d+' d ago' : 'hace '+d+' d';
}
function dur(m){ if(m==null) return ''; if(m<60) return '+'+m+' min'; var h=Math.round(m/6)/10; return '+'+h+' h'; }

// ---------- colores del tema ----------
var C={};
function colores(){
  var s=getComputedStyle(document.documentElement);
  ['--bg','--ink','--ink-soft','--ink-dim','--ink-mute','--rule','--rule-soft','--rojo','--celeste','--faint'].forEach(function(k){ C[k]=s.getPropertyValue(k).trim(); });
}
colores();
new MutationObserver(function(){ colores(); }).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
if(window.matchMedia) window.matchMedia('(prefers-color-scheme: light)').addEventListener('change',colores);

// ---------- tierra ----------
var T=D.tierra, bin=atob(T.bits), LN=[], i, j;
for(j=0;j<T.alto;j++){ for(i=0;i<T.ancho;i++){ var k=j*T.ancho+i; if(bin.charCodeAt(k>>3)&(1<<(k&7))) LN.push(j,i); } }
var NL=LN.length/2, SL=new Float32Array(NL), CL=new Float32Array(NL), LO=new Float32Array(NL), BY=new Float32Array(NL);
var BAYER=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
for(i=0;i<NL;i++){
  var jj=LN[2*i], ii=LN[2*i+1];
  var la=(90-(jj+0.5)*T.paso)*DEG, lo=(-180+(ii+0.5)*T.paso)*DEG;
  SL[i]=Math.sin(la); CL[i]=Math.cos(la); LO[i]=lo; BY[i]=(BAYER[(jj&3)*4+(ii&3)]+0.5)/16;
}

// ---------- vista ----------
var W=0,H=0,DPR=1,R0=1,zoom=1,cx=0,cy=0;
var lam=58, phi=-18; // arranca mirando América y Europa
function tam(){
  DPR=Math.min(2,window.devicePixelRatio||1);
  W=window.innerWidth; H=window.innerHeight;
  cv.width=W*DPR; cv.height=H*DPR;
  var mob=W<760;
  R0= mob ? Math.min(W*0.4, H*0.22) : Math.min((W-420)*0.42, H*0.4);
  cx = mob ? W/2 : 420+(W-420)/2;
  cy = mob ? 84+R0 : H/2+10;
}
tam(); window.addEventListener('resize',tam);

function proj(lat,lon,alt){
  var la=lat*DEG, dl=lon*DEG-(-lam)*DEG;
  var f0=phi*DEG, sf=Math.sin(f0), cf=Math.cos(f0);
  var cl=Math.cos(la), sl=Math.sin(la), cd=Math.cos(dl);
  var x=cl*Math.sin(dl), y=cf*sl-sf*cl*cd, z=sf*sl+cf*cl*cd;
  var R=R0*zoom*(1+(alt||0));
  return {x:cx+R*x, y:cy-R*y, z:z, vis: z>0 || (alt>0 && (x*x+y*y)*(1+alt)*(1+alt)>1.0)};
}

// ---------- capas ----------
var sel=null, selTema=null, hover=null, t0=performance.now();
function ciudadKey(l){ return l.ciudad+'|'+l.pais; }

function dibujar(now){
  var R=R0*zoom;
  ctx.setTransform(DPR,0,0,DPR,0,0);
  ctx.clearRect(0,0,W,H);
  // disco
  ctx.beginPath(); ctx.arc(cx,cy,R,0,Math.PI*2); ctx.fillStyle=C['--faint']; ctx.fill();
  ctx.lineWidth=1; ctx.strokeStyle=C['--rule']; ctx.stroke();
  // halo dithered alrededor
  // tierra
  var f0=phi*DEG, sf=Math.sin(f0), cf=Math.cos(f0), l0=-lam*DEG;
  var Lx=-0.45, Ly=0.55, Lz=0.70;
  var s=Math.max(1.1, R*T.paso*DEG*0.78);
  var hi=C['--ink-soft'], lo=C['--ink-mute'];
  ctx.fillStyle=hi;
  var mute=[];
  for(var n=0;n<NL;n++){
    var dl=LO[n]-l0, cd=Math.cos(dl);
    var z=sf*SL[n]+cf*CL[n]*cd; if(z<=0.02) continue;
    var x=CL[n]*Math.sin(dl), y=cf*SL[n]-sf*CL[n]*cd;
    var sh=x*Lx+y*Ly+z*Lz; sh=0.18+0.82*(sh<0?0:sh);
    var px=cx+R*x, py=cy-R*y;
    if(sh>BY[n]) ctx.fillRect(px-s/2,py-s/2,s,s); else mute.push(px,py);
  }
  ctx.fillStyle=lo;
  var s2=Math.max(0.8,s*0.45);
  for(n=0;n<mute.length;n+=2) ctx.fillRect(mute[n]-s2/2,mute[n+1]-s2/2,s2,s2);

  var pul=(Math.sin((now-t0)/420)+1)/2;
  // arcos del tema seleccionado o de la nota seleccionada
  var arcos=[];
  if(selTema){
    var pts=RAD.filter(function(p){return p.tema_id===selTema.id;});
    var orden=pts.slice().sort(function(a,b){ return (a.fecha||'9')<(b.fecha||'9')?-1:1; });
    for(n=1;n<orden.length;n++) if(ciudadKey(orden[0].lugar)!==ciudadKey(orden[n].lugar)) arcos.push([orden[0].lugar,orden[n].lugar,C['--celeste']]);
  }
  if(sel && sel.k!=='radar' && sel.otros) sel.otros.forEach(function(o){ arcos.push([sel.lugar,o,C['--rojo']]); });
  ctx.lineWidth=1.3;
  arcos.forEach(function(a){ arco(a[0],a[1],a[2],now); });

  // radar agrupado por ciudad
  var grupos={};
  RAD.forEach(function(p){ if(!filtroOk(p)) return; var k=ciudadKey(p.lugar); (grupos[k]=grupos[k]||{l:p.lugar,n:0,cal:false}).n++; if(p.tema_id) grupos[k].cal=true; });
  Object.keys(grupos).forEach(function(k){
    var g=grupos[k], q=proj(g.l.lat,g.l.lon); if(!q.vis) return;
    var sz=Math.min(11,3.6+Math.sqrt(g.n)*1.6);
    ctx.fillStyle=C['--celeste']; ctx.globalAlpha=0.85; ctx.fillRect(q.x-sz/2,q.y-sz/2,sz,sz); ctx.globalAlpha=1;
    if(g.cal){ ctx.strokeStyle=C['--ink-dim']; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(q.x,q.y,sz+4+pul*3,0,Math.PI*2); ctx.stroke(); }
  });
  // edición
  var et={};
  ED.forEach(function(p){
    var q=proj(p.lugar.lat,p.lugar.lon); if(!q.vis) return;
    var k=ciudadKey(p.lugar); et[k]=(et[k]||0)+1;
    var big=p.k==='nota', sz=big?7:5;
    ctx.fillStyle=C['--rojo']; ctx.fillRect(q.x-sz/2,q.y-sz/2,sz,sz);
    if(big){ ctx.strokeStyle=C['--rojo']; ctx.globalAlpha=0.5*(1-pul); ctx.lineWidth=1; ctx.beginPath(); ctx.arc(q.x,q.y,6+pul*12,0,Math.PI*2); ctx.stroke(); ctx.globalAlpha=1; }
    if(et[k]===1){ ctx.font='10px "Geist Mono",monospace'; ctx.fillStyle=C['--ink']; ctx.fillText(p.lugar.ciudad.toUpperCase(), q.x+9, q.y+3); }
  });
  // selección
  if(sel){
    var q=proj(sel.lugar.lat,sel.lugar.lon);
    if(q.vis){
      ctx.strokeStyle=sel.k==='radar'?C['--celeste']:C['--rojo']; ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(q.x-22,q.y); ctx.lineTo(q.x-8,q.y); ctx.moveTo(q.x+8,q.y); ctx.lineTo(q.x+22,q.y);
      ctx.moveTo(q.x,q.y-22); ctx.lineTo(q.x,q.y-8); ctx.moveTo(q.x,q.y+8); ctx.lineTo(q.x,q.y+22); ctx.stroke();
      ctx.strokeRect(q.x-8,q.y-8,16,16);
      ctx.font='10px "Geist Mono",monospace'; ctx.fillStyle=C['--ink'];
      ctx.fillText(sel.lugar.ciudad.toUpperCase()+' · '+sel.lugar.lat.toFixed(2)+', '+sel.lugar.lon.toFixed(2), q.x+26, q.y-12);
    }
  }
}

function arco(a,b,col,now){
  var A=vec(a), B=vec(b), d=Math.acos(Math.max(-1,Math.min(1,A[0]*B[0]+A[1]*B[1]+A[2]*B[2])));
  if(d<0.001) return;
  var N=48, prev=null;
  ctx.strokeStyle=col; ctx.setLineDash([4,4]); ctx.lineDashOffset=-(now/60)%8;
  ctx.beginPath();
  for(var k=0;k<=N;k++){
    var t=k/N, s1=Math.sin((1-t)*d)/Math.sin(d), s2=Math.sin(t*d)/Math.sin(d);
    var v=[s1*A[0]+s2*B[0], s1*A[1]+s2*B[1], s1*A[2]+s2*B[2]];
    var lat=Math.asin(v[2])/DEG, lon=Math.atan2(v[1],v[0])/DEG;
    var q=proj(lat,lon, Math.sin(Math.PI*t)*Math.min(0.35,d*0.25));
    if(!q.vis){ prev=null; continue; }
    if(prev) ctx.lineTo(q.x,q.y); else ctx.moveTo(q.x,q.y);
    prev=q;
  }
  ctx.stroke(); ctx.setLineDash([]);
}
function vec(l){ var la=l.lat*DEG, lo=l.lon*DEG; return [Math.cos(la)*Math.cos(lo), Math.cos(la)*Math.sin(lo), Math.sin(la)]; }

// ---------- animación ----------
var vuelo=null, quieto=0, arrastrando=false;
function volarA(lat,lon){
  var dl=((-lon)-lam); dl=((dl+540)%360)-180;
  vuelo={t:performance.now(), l0:lam, p0:phi, dl:dl, dp:Math.max(-70,Math.min(70,lat))-phi};
  quieto=performance.now();
}
function cuadro(now){
  if(vuelo){
    var t=Math.min(1,(now-vuelo.t)/1100), e=t<0.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2;
    lam=vuelo.l0+vuelo.dl*e; phi=vuelo.p0+vuelo.dp*e;
    if(t>=1) vuelo=null;
  } else if(!arrastrando && !sel && !selTema && now-quieto>3500){
    lam-=0.035;
  }
  dibujar(now);
  requestAnimationFrame(cuadro);
}
requestAnimationFrame(cuadro);

// ---------- interacción ----------
var ini=null, movio=false;
cv.addEventListener('pointerdown',function(e){ ini={x:e.clientX,y:e.clientY,l:lam,p:phi}; movio=false; arrastrando=true; cv.classList.add('drag'); cv.setPointerCapture(e.pointerId); vuelo=null; });
cv.addEventListener('pointermove',function(e){
  if(!ini) return;
  var dx=e.clientX-ini.x, dy=e.clientY-ini.y;
  if(Math.abs(dx)+Math.abs(dy)>4) movio=true;
  var k=180/(Math.PI*R0*zoom);
  lam=ini.l+dx*k; phi=Math.max(-75,Math.min(75,ini.p+dy*k));
});
cv.addEventListener('pointerup',function(e){
  cv.classList.remove('drag'); arrastrando=false; quieto=performance.now();
  if(ini && !movio) clic(e.clientX,e.clientY);
  ini=null;
});
cv.addEventListener('wheel',function(e){ e.preventDefault(); zoom=Math.max(0.7,Math.min(4,zoom*Math.exp(-e.deltaY*0.0012))); quieto=performance.now(); },{passive:false});

function clic(x,y){
  var mejor=null, md=16;
  ED.forEach(function(p){ var q=proj(p.lugar.lat,p.lugar.lon); if(!q.vis) return; var d=Math.hypot(q.x-x,q.y-y); if(d<md){ md=d; mejor=p; } });
  if(!mejor){
    var cand=[]; RAD.forEach(function(p){ if(!filtroOk(p)) return; var q=proj(p.lugar.lat,p.lugar.lon); if(!q.vis) return; var d=Math.hypot(q.x-x,q.y-y); if(d<md+2) cand.push(p); });
    if(cand.length){ mejor=cand[0]; if(cand.length>1){ abrirCiudad(cand); return; } }
  }
  if(mejor) abrir(mejor, mejor.k?'ed':'rad'); else cerrar();
}

// ---------- panel ----------
var tab='ed', filtroTema=null;
var NOMBRE_TEMA={ia:['IA','AI'],dev:['Dev','Dev'],'diseño':['Diseño','Design'],arte:['Arte','Art'],cultura:['Cultura','Culture'],mundo:['Mundo','World'],cripto:['Cripto','Crypto'],varios:['Varios','Misc'],local:['Local','Local']};
function filtroOk(p){ return !filtroTema || p.tema===filtroTema; }
document.querySelectorAll('.tabs button').forEach(function(bt){ bt.addEventListener('click',function(){ tab=bt.getAttribute('data-tab'); document.querySelectorAll('.tabs button').forEach(function(x){ x.setAttribute('aria-selected', x===bt?'true':'false'); }); lista(); }); });
var L=document.getElementById('lista'), FL=document.getElementById('filtros');

function filaEd(p,ix){
  return '<button class="it'+(sel===p?' sel':'')+'" data-ed="'+ix+'"><div class="k"><span><i class="dot" style="background:var(--rojo)"></i>'+esc(p.kicker)+'</span><span>'+String(p.n).padStart(3,'0')+'</span></div><h3>'+bi(p.titulo)+'</h3><div class="l"><b>'+esc(p.lugar.ciudad)+'</b>, '+esc(p.lugar.pais)+' · '+p.hechos+(lang()==='en'?' facts · ':' hechos · ')+p.fuentes+(lang()==='en'?' sources':' fuentes')+'</div></button>';
}
function filaRad(p,ix){
  var t=p.tema_id ? TEMAS.filter(function(x){return x.id===p.tema_id;})[0] : null;
  return '<button class="it radar'+(sel===p?' sel':'')+'" data-rad="'+ix+'"><div class="k"><span><i class="dot" style="background:var(--celeste)"></i>'+esc(p.fuente)+'</span><span>'+hace(p.fecha)+'</span></div><h3>'+esc(p.titulo)+'</h3><div class="l"><b>'+esc(p.lugar.ciudad)+'</b> · '+esc(p.motivo)+(t?' · <span style="color:var(--ink)">'+t.fuentes.length+(lang()==='en'?' sources':' fuentes')+'</span>':'')+'</div></button>';
}
function filaTema(t,ix){
  var cad=t.fuentes.map(function(f,k){ return k===0?'<span class="p">'+esc(f)+'</span>':esc(f); }).join(' → ');
  return '<button class="it'+(selTema===t?' sel':'')+'" data-tema="'+ix+'"><div class="k"><span>'+t.fuentes.length+(lang()==='en'?' sources':' fuentes')+'</span><span>'+hace(t.primero.fecha)+'</span></div><h3>'+esc(t.primero.titulo)+'</h3><div class="cadena">'+(lang()==='en'?'First: ':'Primero: ')+cad+(t.ventaja_min!=null?' <span style="color:var(--ink-mute)">('+dur(t.ventaja_min)+(lang()==='en'?' ahead)':' de ventaja)')+'</span>':'')+'</div></button>';
}
function lista(){
  FL.hidden = tab!=='rad';
  if(tab==='rad'){
    var temas={}; RAD.forEach(function(p){ temas[p.tema]=(temas[p.tema]||0)+1; });
    FL.innerHTML='<button data-f="" class="'+(filtroTema?'':'on')+'">'+(lang()==='en'?'All':'Todo')+' '+RAD.length+'</button>'+Object.keys(temas).sort(function(a,b){return temas[b]-temas[a];}).map(function(k){ var nm=NOMBRE_TEMA[k]||[k,k]; return '<button data-f="'+esc(k)+'" class="'+(filtroTema===k?'on':'')+'">'+esc(nm[lang()==='en'?1:0])+' '+temas[k]+'</button>'; }).join('');
  }
  var h='';
  if(tab==='ed'){
    h = ED.length ? ED.map(filaEd).join('') : '<div class="vacio">'+(lang()==='en'?'No geolocated issue yet. The next one comes out tomorrow at 7:00 (Buenos Aires). Meanwhile the radar shows what is moving, already filtered.':'Todavía no hay una edición ubicada en el globo. La próxima sale mañana a las 7:00. Mientras tanto, el radar muestra lo que se está moviendo, ya filtrado.')+'</div>';
  } else if(tab==='cal'){
    var lid = PRIM.length ? '<div class="lideres"><span class="t">'+(lang()==='en'?'Who gets there first (48 h)':'Quién llega primero (48 h)')+'</span>'+PRIM.slice(0,6).map(function(p){ return esc(p.fuente)+' <b>'+p.veces+'</b>'+(p.ventaja_media_min!=null?' <span style="color:var(--ink-mute)">('+dur(p.ventaja_media_min)+')</span>':''); }).join(' · ')+'</div>' : '';
    h = lid + (TEMAS.length ? TEMAS.map(filaTema).join('') : '<div class="vacio">'+(lang()==='en'?'Nothing picked up by two or more independent sources right now.':'Ahora mismo nada lo levantan dos o más fuentes independientes.')+'</div>');
  } else {
    var vis=RAD.filter(filtroOk);
    h = vis.length ? vis.map(function(p){ return filaRad(p, RAD.indexOf(p)); }).join('') : '<div class="vacio">…</div>';
  }
  L.innerHTML=h;
}
FL.addEventListener('click',function(e){ var b=e.target.closest('button'); if(!b) return; filtroTema=b.getAttribute('data-f')||null; lista(); });
L.addEventListener('click',function(e){
  var b=e.target.closest('.it'); if(!b) return;
  if(b.hasAttribute('data-ed')) abrir(ED[+b.getAttribute('data-ed')],'ed');
  else if(b.hasAttribute('data-rad')) abrir(RAD[+b.getAttribute('data-rad')],'rad');
  else if(b.hasAttribute('data-tema')) abrirTema(TEMAS[+b.getAttribute('data-tema')]);
});

// ---------- tarjeta ----------
var CARD=document.getElementById('card'), CB=document.getElementById('cardB');
document.getElementById('cardX').addEventListener('click',cerrar);
document.addEventListener('keydown',function(e){ if(e.key==='Escape') cerrar(); });
function cerrar(){ sel=null; selTema=null; CARD.className='card'; quieto=performance.now(); lista(); }
function abrir(p,tipo){
  sel=p; selTema=null; volarA(p.lugar.lat,p.lugar.lon);
  var en=lang()==='en', h='';
  if(tipo==='ed'){
    CARD.className='card on';
    h='<div class="k">'+esc(p.kicker)+' · '+(p.k==='nota'?(en?'story':'nota'):(en?'brief':'breve'))+' · '+String(p.n).padStart(3,'0')+'</div><h2>'+bi(p.titulo)+'</h2>'+(p.resumen?'<p>'+bi(p.resumen)+'</p>':'')+
      '<div class="meta"><span class="d">'+esc(p.lugar.ciudad)+', '+esc(p.lugar.pais)+'</span> · '+esc(p.lugar.motivo||'')+'<br>'+p.hechos+(en?' facts, ':' hechos, ')+p.fuentes+(en?' sources':' fuentes')+(p.primero?'<br>'+(en?'First to report: ':'Lo tuvo primero: ')+esc(p.primero.fuente)+' · '+esc(p.primero.cuando):'')+'</div>'+
      '<a class="ir" href="'+esc(p.url)+'">'+(en?'Read in the issue →':'Leer en la edición →')+'</a>';
  } else {
    CARD.className='card radar on';
    var t=p.tema_id ? TEMAS.filter(function(x){return x.id===p.tema_id;})[0] : null;
    h='<div class="k">'+esc(p.fuente)+' · '+hace(p.fecha)+' · radar</div><h2>'+esc(p.titulo)+'</h2>'+
      '<div class="meta"><span class="d">'+esc(p.lugar.ciudad)+', '+esc(p.lugar.pais)+'</span> · '+esc(p.motivo)+' <span style="color:var(--ink-mute)">('+(en?'placed automatically':'ubicado automáticamente')+')</span>'+
      (t?'<br>'+(en?'Picked up by ':'Lo levantan ')+t.fuentes.length+(en?' sources. First: ':' fuentes. Primero: ')+esc(t.primero.fuente):'<br>'+(en?'Only one source so far: not confirmed.':'Por ahora una sola fuente: sin confirmar.'))+'</div>'+
      '<a class="ir" href="'+esc(p.url)+'" target="_blank" rel="noopener">'+(en?'Source ↗':'Fuente ↗')+'</a>';
  }
  CB.innerHTML=h; lista();
}
function abrirCiudad(ps){
  var en=lang()==='en'; sel=ps[0]; selTema=null; volarA(ps[0].lugar.lat,ps[0].lugar.lon);
  CARD.className='card radar on';
  CB.innerHTML='<div class="k">'+esc(ps[0].lugar.ciudad)+' · '+ps.length+(en?' items on the radar':' en el radar')+'</div>'+ps.slice(0,8).map(function(p){ return '<p><a href="'+esc(p.url)+'" target="_blank" rel="noopener" style="color:var(--ink)">'+esc(p.titulo)+'</a><br><span style="font-size:.6rem;color:var(--ink-mute)">'+esc(p.fuente)+' · '+hace(p.fecha)+'</span></p>'; }).join('');
}
function abrirTema(t){
  selTema=t; sel=null;
  var pts=RAD.filter(function(p){return p.tema_id===t.id;});
  if(pts.length) volarA(pts[0].lugar.lat,pts[0].lugar.lon);
  var en=lang()==='en';
  CARD.className='card radar on';
  CB.innerHTML='<div class="k">'+(en?'Hot topic · ':'Tema caliente · ')+t.fuentes.length+(en?' independent sources':' fuentes independientes')+'</div><h2>'+esc(t.primero.titulo)+'</h2>'+
    t.items.map(function(x,k){ return '<p'+(k===0?' style="color:var(--ink)"':'')+'><span style="font-size:.6rem;color:'+(k===0?'var(--rojo)':'var(--ink-mute)')+';letter-spacing:.1em;text-transform:uppercase">'+(k===0?(en?'first · ':'primero · '):'')+esc(x.fuente)+' · '+hace(x.fecha)+'</span><br><a href="'+esc(x.url)+'" target="_blank" rel="noopener" style="color:inherit">'+esc(x.titulo)+'</a></p>'; }).join('');
  lista();
}

// ---------- reloj y estado ----------
function reloj(){
  var d=new Date(), f=function(tz){ return d.toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit',timeZone:tz}); };
  document.getElementById('reloj').textContent='BA '+f('America/Argentina/Buenos_Aires')+' · UTC '+f('UTC');
}
reloj(); setInterval(reloj,15000);
function estado(){
  var en=lang()==='en', s=document.getElementById('st-1');
  if(!DESC){ return; }
  var mot=Object.keys(DESC.porMotivo).sort(function(a,b){return DESC.porMotivo[b]-DESC.porMotivo[a];}).map(function(k){ return DESC.porMotivo[k]+' '+k; }).join(', ');
  s.innerHTML=(en?'Read ':'Revisadas ')+'<b>'+REV+'</b> · <span class="filtro" title="'+esc(mot)+'">'+(en?'anti-slop filter dropped ':'el filtro anti slop sacó ')+'<b>'+DESC.total+'</b></span> · <b>'+TEMAS.length+'</b> '+(en?'hot topics':'temas calientes')+' · <b>'+ED.length+'</b> '+(en?'in the issue':'en la edición');
}
function contar(){
  document.getElementById('c-ed').textContent=ED.length||'';
  document.getElementById('c-cal').textContent=TEMAS.length||'';
  document.getElementById('c-rad').textContent=RAD.length||'';
}
window.__repintar=function(){ lista(); estado(); };
contar(); lista();
if(!ED.length){ tab='cal'; }

fetch('${BASE}/radar.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
  RAD=d.puntos||[]; TEMAS=d.temas||[]; PRIM=d.primeros||[]; DESC=d.descartados; REV=d.revisados||0;
  if(!ED.length){ tab = TEMAS.length ? 'cal' : 'rad'; document.querySelectorAll('.tabs button').forEach(function(x){ x.setAttribute('aria-selected', x.getAttribute('data-tab')===tab?'true':'false'); }); }
  contar(); lista(); estado();
}).catch(function(){ document.getElementById('st-1').textContent='radar: sin conexión'; });
})();
`;

// Estilos de la portada. Negro puro, Geist (sans y mono), una sola línea de 1px para estructurar y
// el rojo del estudio solo para lo que eligió la redacción y para marcar lo seleccionado.

const GEIST = "https://cdn.jsdelivr.net/npm/geist@1/dist/fonts";

// Al pasar el mouse por una foto, la trama roja se desarma en bloques de 1,5 px, en el orden de una matriz
// de Bayer 4×4 (el mismo orden de la trama), y deja ver la foto. Al sacar el mouse se vuelve a armar.
// Cada cuadro es una máscara de 6×6 px con los bloques que siguen en pie. Tamaño y velocidad: los eligió el estudio.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const cuadro = (k: number) => {
  const d = BAYER.map((v, i) => (v >= k ? `M${(i % 4) * 1.5} ${Math.floor(i / 4) * 1.5}h1.5v1.5h-1.5z` : "")).join("");
  return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="6" height="6" shape-rendering="crispEdges"><path d="${d || "M0 0"}" fill="#fff"/></svg>`)}")`;
};
const DESARME = Array.from({ length: 17 }, (_, k) => `${((k / 16) * 100).toFixed(2)}%{mask-image:${cuadro(k)}}`).join("");

export const ESTILOS = /* css */ `
@font-face{font-family:Geist;src:url("${GEIST}/geist-sans/Geist-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}
@font-face{font-family:"Geist Mono";src:url("${GEIST}/geist-mono/GeistMono-Variable.woff2") format("woff2");font-weight:100 900;font-display:swap}

:root{
  --bg:#000; --bg-2:#0b0b0b; --bg-3:#141414;
  --linea:#232323; --linea-2:#343434;
  --texto:#ededed; --dim:#a3a3a3; --mute:#6e6e6e;
  --rojo:#ff2400;
  --sans:Geist,"Helvetica Neue",Arial,sans-serif;
  --mono:"Geist Mono",ui-monospace,Menlo,monospace;
  --cabeza:52px;
  --globo:clamp(360px,33.34vw,720px);
  --husos:30px;
  --pad:clamp(20px,3.4vw,52px);
}
*{margin:0;padding:0;box-sizing:border-box}
html{background:var(--bg);color:var(--texto);-webkit-text-size-adjust:100%}
body{font-family:var(--sans);font-size:15px;line-height:1.5;-webkit-font-smoothing:antialiased}
a{color:inherit;text-decoration:none}
button{font:inherit;color:inherit;background:none;border:0;cursor:pointer}
img{display:block;max-width:100%}
:focus-visible{outline:2px solid var(--texto);outline-offset:2px}
/* ---------- buscar ---------- */
/* Un campo en la cabecera, del mismo tono que las secciones: la lupa y el texto, sin caja. Los resultados
   se despliegan abajo, en chico, sin salir de la página. */
.buscar{position:relative;flex:1;min-width:0;display:flex;justify-content:center;font-family:var(--mono);font-size:12px}
.buscar-campo{display:flex;align-items:center;gap:9px;width:min(100%,260px);color:var(--mute);cursor:text}
.buscar-campo svg{flex:none;width:13px;height:13px}
.buscar-campo input{flex:1;min-width:0;background:none;border:0;outline:none;color:var(--texto);font:inherit;padding:4px 0;border-bottom:1px solid transparent}
.buscar-campo input::placeholder{color:var(--mute)}
.buscar-campo input::-webkit-search-cancel-button{-webkit-appearance:none}
.buscar-campo:hover,.buscar-campo:focus-within{color:var(--texto)}
.buscar-campo input:focus{border-bottom-color:var(--linea-2)}
.buscar-res{position:absolute;top:calc(100% + 12px);left:50%;transform:translateX(-50%);width:min(440px,92vw);max-height:70vh;overflow:auto;
  background:var(--bg);border:1px solid var(--linea);box-shadow:0 18px 40px rgba(0,0,0,.6);z-index:40}
.bres-fila{display:block;padding:10px 14px;border-bottom:1px solid var(--linea)}
.bres-fila b{display:block;font-family:var(--sans,inherit);font-weight:500;font-size:13px;line-height:1.3;color:var(--texto)}
.bres-fila small{display:block;margin-top:3px;font-size:11px;color:var(--mute)}
.bres-fila:hover,.bres-fila.sel{background:var(--bg-2)}
.bres-mas{padding:10px 14px;font-size:11px;color:var(--mute);margin:0}
@media (max-width:900px){
  .buscar{flex:0 0 auto;margin-left:auto;position:static}
  .buscar-campo{width:auto}
  .buscar-campo input{width:0;padding:0}
  .buscar:focus-within .buscar-campo{position:absolute;left:var(--pad);right:var(--pad);top:0;height:var(--cabeza);background:var(--bg);z-index:41}
  .buscar:focus-within .buscar-campo input{width:auto;flex:1}
  .buscar-res{left:0;right:0;transform:none;width:auto;top:var(--cabeza)}
}
/* ---------- las fuentes de una nota ---------- */
.fuentes-nota{list-style:none;margin:10px 0 14px;padding:0;border-top:1px solid var(--linea)}
.fuentes-nota li{display:grid;grid-template-columns:150px minmax(0,1fr) auto;gap:12px;align-items:baseline;padding:10px 0;border-bottom:1px solid var(--linea)}
.fuentes-nota .rol{font-family:var(--mono);font-size:11px;color:var(--mute)}
.fuentes-nota a{color:var(--texto);overflow-wrap:anywhere}
.fuentes-nota a:hover{text-decoration:underline}
.fuentes-nota small{font-family:var(--mono);font-size:11px;color:var(--mute);white-space:nowrap}
@media (max-width:600px){.fuentes-nota li{grid-template-columns:minmax(0,1fr)}}
::selection{background:rgba(255,36,0,.35)}
html[data-lang="es"] .l-en,html[data-lang="en"] .l-es{display:none}

/* ---------- cabecera ---------- */
.cabeza{position:sticky;top:0;z-index:30;height:var(--cabeza);display:flex;align-items:center;gap:28px;padding:0 var(--pad);
  background:rgba(0,0,0,.86);backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);border-bottom:1px solid var(--linea)}
.marca{display:flex;align-items:center;gap:10px;flex:none}
.marca .sol{width:22px;height:22px;fill:var(--texto);transition:filter .4s}
.marca:hover .sol,.marca:focus-visible .sol{filter:drop-shadow(0 0 5px rgba(255,255,255,.9)) drop-shadow(0 0 14px rgba(255,255,255,.45))}
/* Idioma: las dos opciones a la vista, la elegida en blanco sobre un fondo. */
.cabeza .der .idioma{display:inline-flex;gap:0;padding:2px;border:1px solid var(--linea);border-radius:999px;margin-left:16px}
.idioma .op{padding:3px 9px;border-radius:999px;color:var(--mute);transition:color .2s,background .2s}
html[data-lang="es"] .idioma .op-es,html[data-lang="en"] .idioma .op-en{background:var(--texto);color:#000}
.idioma:hover .op{color:var(--texto)}
html[data-lang="es"] .idioma:hover .op-es,html[data-lang="en"] .idioma:hover .op-en{color:#000}
@media (max-width:700px){.cabeza .der .idioma{margin-left:6px;padding:1px}.idioma .op{padding:2px 6px;font-size:11px}}
.marca .nombre{font-weight:600;font-size:16px;letter-spacing:-.02em}
.nav{display:flex;gap:22px;overflow-x:auto;scrollbar-width:none}
.nav a{position:relative;font-size:14px;color:var(--dim);white-space:nowrap;padding:4px 0}
.nav a:hover{color:var(--texto)}
.nav a[aria-current="page"]{color:var(--texto)}
.nav a[aria-current="page"]::after{content:"";position:absolute;left:0;right:0;bottom:-15px;height:1px;background:var(--texto)}
.nav sup{font-family:var(--mono);font-size:10px;color:var(--mute);margin-left:3px}
.cabeza .der{margin-left:auto;display:flex;align-items:center;gap:16px;font-family:var(--mono);font-size:12px;color:var(--mute)}
.cabeza .der button{color:var(--dim);white-space:nowrap}
#perfil{color:var(--texto)}
.cabeza .der button:hover,.cabeza .der a:hover{color:var(--texto)}

/* ---------- estructura: noticias a la izquierda, globo fijo a la derecha ---------- */
.app{display:grid;grid-template-columns:minmax(0,1fr) var(--globo)}
main{min-width:0;border-right:1px solid var(--linea);min-height:calc(100dvh - var(--cabeza))}
.globo{position:sticky;top:calc(var(--cabeza) + var(--husos) + 1px);height:calc(100dvh - var(--cabeza) - var(--husos) - 1px);overflow-y:auto;scrollbar-width:none;
  padding:14px 16px 20px;display:flex;flex-direction:column;gap:12px}
.globo .rotulo{display:flex;justify-content:space-between;gap:12px;font-family:var(--mono);font-size:12px;color:var(--mute)}
.globo .rotulo b{color:var(--texto);font-weight:500}
.esfera{position:relative}
/* El marco del globo, como en el video: esquinas rojas, y encima los paneles de hilos y coordenadas. */
.esfera::after{content:"";position:absolute;inset:0;pointer-events:none;--c:var(--rojo);
  background:linear-gradient(var(--c),var(--c)) 0 0/9px 1px no-repeat,linear-gradient(var(--c),var(--c)) 0 0/1px 9px no-repeat,
  linear-gradient(var(--c),var(--c)) 100% 0/9px 1px no-repeat,linear-gradient(var(--c),var(--c)) 100% 0/1px 9px no-repeat,
  linear-gradient(var(--c),var(--c)) 0 100%/9px 1px no-repeat,linear-gradient(var(--c),var(--c)) 0 100%/1px 9px no-repeat,
  linear-gradient(var(--c),var(--c)) 100% 100%/9px 1px no-repeat,linear-gradient(var(--c),var(--c)) 100% 100%/1px 9px no-repeat}
.hud{position:absolute;z-index:2;font-family:var(--mono);font-size:9.5px;line-height:1.5;letter-spacing:.03em;text-transform:uppercase;pointer-events:none}
.hud-izq{top:8px;left:8px;max-width:calc(100% - 16px)}
.hud-der{bottom:8px;left:8px;color:var(--dim);white-space:pre;text-shadow:0 0 3px #000,0 0 3px #000}
.hud-der b{color:var(--rojo);font-weight:500}
.hud-izq .cab{display:inline-block;background:#000;color:var(--texto);padding:0 5px;margin-bottom:3px}
.hud-izq ol{list-style:none;margin:0;padding:0}
.hud-izq a{pointer-events:auto;display:grid;grid-template-columns:2.2em auto 1fr;gap:0 1em;align-items:baseline;color:var(--rojo);background:rgba(0,0,0,.82);padding:0 5px;margin-bottom:1px;width:max-content;max-width:100%}
.hud-izq a span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.hud-izq a .cs{color:var(--dim)}
.hud-izq a:hover{color:var(--texto)}
.hud-izq a[aria-current]{background:var(--rojo);color:#000}
.hud-izq a[aria-current] .cs{color:#000}
#mapa{width:100%;aspect-ratio:1;touch-action:pan-y}
#mapa canvas{display:block;cursor:grab}
.zoom{position:absolute;right:0;bottom:0;display:flex;flex-direction:column;gap:2px}
.zoom button{width:26px;height:26px;border-radius:999px;font-family:var(--mono);font-size:13px;line-height:1;color:var(--mute);background:transparent;border:1px solid var(--linea);transition:color .15s,border-color .15s}
.zoom button:hover{color:var(--texto);border-color:var(--linea-2)}
.globo .ley{display:flex;gap:16px;font-family:var(--mono);font-size:11.5px;color:var(--mute)}
.globo .ley i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--texto);margin-right:6px;vertical-align:0}
.globo .ley i.h{width:16px;height:0;border-radius:0;background:none;border-top:1px dashed var(--texto);vertical-align:3px}
.globo .ley i.a{background:#9a9a98}
.globo .ley i.r{background:var(--rojo);box-shadow:0 0 0 2px var(--bg),0 0 0 3px var(--rojo);margin:0 9px 0 3px}
.ciudades{list-style:none;border-top:1px solid var(--linea);font-family:var(--mono);font-size:12px}
.ciudades a{display:flex;justify-content:space-between;padding:7px 0;border-bottom:1px solid var(--linea);color:var(--dim)}
.ciudades a:hover,.ciudades a[aria-current]{color:var(--texto)}
.ciudades a[aria-current] span:first-child::before{content:"";display:inline-block;width:6px;height:6px;border-radius:50%;background:var(--rojo);margin-right:8px;vertical-align:1px}
.ciudades a[aria-current] .hilo-ico{display:none}
.ciudades .sin-hilos{padding:10px 0;color:var(--mute);line-height:1.5}
.ver-hilos{margin-left:auto;font:inherit;color:var(--dim);background:none;border:1px solid var(--linea);border-radius:999px;padding:2px 10px 2px 8px;cursor:pointer;display:inline-flex;align-items:center;gap:6px;transition:color .2s,border-color .2s,background .2s}
.ver-hilos::before{content:"";width:14px;height:8px;background:radial-gradient(circle at 2px 4px,currentColor 1.6px,transparent 2px),radial-gradient(circle at 12px 4px,currentColor 1.6px,transparent 2px),linear-gradient(currentColor,currentColor) 2px 3.5px/10px 1px no-repeat}
.ver-hilos:hover{color:var(--texto);border-color:var(--dim)}
.ver-hilos[aria-pressed="true"]{color:var(--bg);background:var(--texto);border-color:var(--texto)}
.ver-hilos sup{font-size:10px;opacity:.7;vertical-align:0}
.hilo-ico{display:inline-block;width:12px;height:7px;margin-right:7px;vertical-align:1px;background:radial-gradient(circle at 2px 3.5px,var(--rojo) 1.6px,transparent 2px),radial-gradient(circle at 10px 3.5px,var(--rojo) 1.6px,transparent 2px),linear-gradient(var(--rojo),var(--rojo)) 2px 3px/8px 1px no-repeat}
.meta .hilo-tag{color:var(--dim)}
/* Hilos: la pestaña va marcada aparte (borde rojo punteado), la lista son tarjetas y cada hilo abre con su artículo. */
.temas a.tema-hilos{border:1px dashed var(--rojo);margin-left:6px}
.temas a.tema-hilos[aria-pressed=true]{background:var(--rojo);color:#fff;border-style:solid}
.temas a.tema-hilos[aria-pressed=true] .hilo-ico{filter:brightness(0) invert(1)}
.hilos-lista{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:1px;background:var(--linea);border:1px solid var(--linea);margin:28px var(--pad) 32px}
.hilo-tarjeta{display:flex;flex-direction:column;gap:10px;padding:20px;background:var(--bg);text-decoration:none;color:var(--texto);transition:background .2s}
.hilo-tarjeta:hover,.hilo-tarjeta:focus-visible{background:var(--bg-2)}
.hilo-tarjeta b{font-size:21px;line-height:1.15;font-weight:600;letter-spacing:-.01em}
.hilo-tarjeta p{font-size:14px;line-height:1.45;color:var(--dim);margin:0}
.hilo-tarjeta small{font-family:var(--mono);font-size:11.5px;color:var(--mute);margin-top:auto}
.hilo-kicker{font-family:var(--mono);font-size:12px;color:var(--rojo)}
.hilo-art{padding:28px var(--pad) 30px;border-bottom:1px solid var(--linea)}
.hilo-art>*{max-width:70ch}
.hilo-art b,.hilo-cab b{white-space:nowrap}
.hilo-art .hilo-kicker{color:var(--dim);margin:0 0 14px}
.hilo-art .hilo-kicker b{color:var(--texto)}
.hilo-art .hilo-kicker .n{color:var(--rojo)}
.hilo-art h2{font-size:clamp(28px,3.2vw,42px);line-height:1.05;letter-spacing:-.02em;font-weight:600;margin:0 0 20px}
.hilo-art p{font-size:18px;line-height:1.55;color:#cfcfcf;margin:0 0 14px}
.hilo-art p.atrib{font-family:var(--mono);font-size:11.5px;color:var(--mute);margin:18px 0 0}
.hilo-pie{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:12px;margin-top:22px;font-size:14px;color:var(--dim)}
.hilo-art .ir{margin:0}
.hilo-cab{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px;padding:14px 16px;margin:0 0 22px;border:1px solid var(--linea);border-left:2px solid var(--rojo);border-radius:4px;background:var(--bg-2)}
.hilo-cab p{font-size:15px;color:var(--dim);max-width:64ch}
.hilo-cab b{color:var(--texto);font-weight:600}
.hilo-cab .n{color:var(--rojo);font-weight:600}
.hilo-cab .ir{margin:0}
.conexiones{display:grid;gap:14px;margin-top:10px}
.conexion{border-top:1px solid var(--linea)}
.conexion .hilo-nombre{display:flex;align-items:baseline;gap:8px;padding:10px 0 4px;font-weight:600;color:var(--texto)}
.conexion .hilo-nombre small{font-family:var(--mono);font-size:11.5px;font-weight:400;color:var(--mute)}
.conexion .otra{display:block;padding:8px 0 8px 19px;border-bottom:1px solid var(--linea);color:var(--dim);transition:color .2s,padding .25s}
.conexion .otra:hover{color:var(--texto);padding-left:23px}
.conexion .otra small{display:block;font-family:var(--mono);font-size:11.5px;color:var(--mute);margin-top:2px}
.globo .credito{font-family:var(--mono);font-size:10px;color:var(--mute);margin-top:auto}
.globo .aviso{font-family:var(--mono);font-size:12px;color:var(--mute);text-align:center}

/* ---------- franja con la hora de las ciudades ---------- */
/* La hora de las ciudades va en la cabecera, al lado del idioma; las cotizaciones, en la franja de abajo, a lo ancho. */
/* La hora ocupa el ancho de la columna del globo: su borde izquierdo sigue la misma línea vertical. */
@media (min-width:901px){
  .cabeza .der{width:calc(var(--globo) - var(--pad) + 1px);align-self:stretch;gap:0}
  .husos.reloj{flex:1;min-width:0;height:100%;border-left:1px solid var(--linea);
    mask-image:linear-gradient(90deg,#000 92%,transparent);-webkit-mask-image:linear-gradient(90deg,#000 92%,transparent)}
  .cabeza .der button{padding-left:16px}
}
@media (max-width:900px){.reloj{display:none}}
.estado{display:inline-flex;align-items:center;gap:7px;white-space:nowrap;color:var(--mute);cursor:default}
.estado:empty{display:none}
.estado i{width:6px;height:6px;border-radius:50%;background:var(--mute);flex:none}
.estado.vivo{color:var(--texto)}
.estado.vivo i{background:var(--rojo);animation:latido 1.2s ease-in-out infinite}
@keyframes latido{50%{opacity:.2}}
@media (prefers-reduced-motion:reduce){.estado.vivo i{animation:none}}
@media (max-width:1280px){.estado .prox{display:none}}
@media (max-width:700px){.estado{display:none}}
/* Los precios quedan fijos debajo de la cabecera al scrollear, igual que la hora. */
.husos.mercados{position:sticky;top:var(--cabeza);z-index:29;background:var(--bg);border-bottom:1px solid var(--linea)}
.husos{height:var(--husos);overflow:hidden;font-family:var(--mono);font-size:11px;color:var(--mute);
  mask-image:linear-gradient(90deg,transparent,#000 4%,#000 96%,transparent)}
.husos{cursor:grab;user-select:none;-webkit-user-select:none;touch-action:pan-y}
.husos.arrastrando{cursor:grabbing}
.husos .pista{display:flex;width:max-content;height:100%;align-items:center;will-change:transform}
.husos a{-webkit-user-drag:none;display:inline-flex;align-items:center;gap:6px;padding:0 12px;white-space:nowrap;border-right:1px solid var(--linea);height:100%}
.husos a:hover{color:var(--texto)}
.husos b{color:var(--texto);font-weight:500;font-variant-numeric:tabular-nums}
.husos .noche b{color:var(--dim)}
.husos .casa{color:var(--texto)}
.husos sup{font-size:9.5px;color:var(--rojo)}
.mercados{font-size:12px}
.mercados .sube{color:#3ddc84}
.mercados .baja{color:var(--rojo)}
.mercados .cargando-m{padding:0 12px;white-space:nowrap}
.tip{position:fixed;z-index:40;pointer-events:none;max-width:280px;background:var(--texto);color:var(--bg);padding:8px 10px;border-radius:6px;font-size:13px;line-height:1.3;display:none}
.tip small{display:block;font-family:var(--mono);font-size:11px;color:#555;margin-bottom:2px}

/* ---------- bloques comunes ---------- */
.bloque{padding:28px var(--pad);border-bottom:1px solid var(--linea)}
.bajada .sub{color:var(--texto);text-decoration:underline;text-underline-offset:3px;text-decoration-color:var(--linea-2)}
.bajada.criterio{color:var(--texto);font-size:17px;max-width:68ch;margin-bottom:10px}
.titular{font-weight:600;font-size:clamp(34px,4.2vw,60px);line-height:.96;letter-spacing:-.045em}
.bajada{margin-top:16px;max-width:62ch;color:var(--dim);font-size:16px}
.bajada .n{font-family:var(--mono);color:var(--texto)}
.meta{display:flex;flex-wrap:wrap;align-items:center;gap:4px 12px;font-family:var(--mono);font-size:12px;color:var(--mute)}
.meta .f{color:var(--dim)}
.vacio{padding:28px var(--pad);color:var(--dim);max-width:60ch}
.vacio b{color:var(--texto);font-weight:500}
.cargando{padding:40px var(--pad);font-family:var(--mono);font-size:12px;color:var(--mute)}

/* filtros por tema */
.temas{display:flex;flex-wrap:wrap;gap:6px;padding:14px var(--pad);border-bottom:1px solid var(--linea);position:sticky;top:var(--cabeza);z-index:10;background:rgba(0,0,0,.9);backdrop-filter:blur(10px)}
.temas{gap:4px;align-items:center}
.temas>a,.temas .chip{height:28px;padding:0 11px;border:1px solid transparent;border-radius:999px;font-size:13px;letter-spacing:-.005em;color:var(--dim);display:inline-flex;align-items:center;gap:5px;transition:color .15s,border-color .15s}
.temas>a:hover{color:var(--texto);border-color:var(--linea-2)}
.temas>a[aria-pressed="true"]{background:var(--texto);color:var(--bg);border-color:var(--texto)}
.temas .nivel{display:inline-flex;height:28px;padding:2px;border:1px solid var(--linea-2);border-radius:999px;margin-right:12px;gap:2px}
.temas .nivel a{display:inline-flex;align-items:center;gap:5px;padding:0 11px;border-radius:999px;font-size:13px;letter-spacing:-.005em;color:var(--dim);transition:color .15s,background .15s}
.temas .nivel a:hover{color:var(--texto)}
.temas .nivel a[aria-pressed="true"]{background:var(--texto);color:var(--bg)}
.meta .under{color:var(--rojo)}
.temas sup{font-family:var(--mono);font-size:9.5px;opacity:.55;font-variant-numeric:tabular-nums}
.temas .chip{color:var(--texto);border-color:var(--rojo)}

/* para vos: el recorte con tus temas */
.para-vos{display:flex;align-items:center;justify-content:space-between;gap:16px;padding:14px var(--pad);border-bottom:1px solid var(--linea);font-size:14px;color:var(--dim)}
.para-vos b{color:var(--texto);font-weight:500}
.para-vos .n{font-family:var(--mono);color:var(--texto)}
.para-vos .ir{margin-top:0;height:32px;flex:none}
.meta .por{color:var(--rojo)}

/* bienvenida: de qué querés que se hable */
body.con-dialogo{overflow:hidden}
.bienvenida:empty{display:none}
.bienvenida{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.82);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px}
.bv-panel{width:min(680px,100%);max-height:calc(100vh - 40px);overflow:auto;background:var(--bg);border:1px solid var(--linea-2);padding:36px 36px 28px}
.bv-panel:focus{outline:none}
.bv-panel h2{font-size:clamp(28px,4.4vw,44px);line-height:1.02;letter-spacing:-.035em;font-weight:600;color:var(--texto);max-width:15ch}
.bv-sub{margin-top:14px;color:var(--dim);max-width:52ch}
.bv-panel.ancho{width:min(1080px,100%)}
.bv-ejemplos{display:grid;grid-template-columns:repeat(4,1fr);gap:8px;margin-top:24px}
.bv-ej{display:flex;flex-direction:column;gap:6px;text-align:left;padding:10px;border:1px solid var(--linea-2);color:var(--dim)}
.bv-ej .img{aspect-ratio:16/9;border-radius:2px}
.bv-ej .img img{filter:url(#trama)}
.bv-ej b{font-size:13px;line-height:1.3;font-weight:500;color:var(--texto)}
.bv-ej span{font-family:var(--mono);font-size:11px;color:var(--mute)}
.bv-ej:hover{border-color:#4a4a4a}
.bv-ej[aria-pressed="true"]{border-color:var(--rojo);box-shadow:inset 0 0 0 1px var(--rojo)}
.bv-ej[aria-pressed="true"] span{color:var(--rojo)}
@media (max-width:1100px){.bv-ejemplos{grid-template-columns:repeat(3,1fr)}}
@media (max-width:900px){.bv-ejemplos{grid-template-columns:repeat(2,1fr)}}
@media (max-width:520px){.bv-ejemplos{grid-template-columns:1fr}}
.para-vos .pistas{margin-top:6px;font-size:13.5px;color:var(--dim)}
.bv-panel textarea{width:100%;margin-top:24px;padding:14px 16px;background:var(--bg-2);color:var(--texto);border:1px solid var(--linea-2);font:inherit;font-size:16px;line-height:1.45;resize:vertical}
.bv-panel textarea:focus{outline:none;border-color:var(--texto)}
.bv-panel textarea::placeholder{color:var(--mute)}
@media (max-width:900px){.bv-finos{grid-template-columns:repeat(2,1fr)}}
.bv-pie{display:flex;align-items:center;gap:10px;margin-top:32px;padding-top:20px;border-top:1px solid var(--linea)}
.bv-cuenta{font-family:var(--mono);font-size:12px;color:var(--mute);margin-right:auto}
.bv-pie .bv-sec:first-child{margin-right:auto}
.bv-panel.ancho .bv-pie{position:sticky;bottom:-28px;z-index:2;background:var(--bg);margin:24px -36px -28px;padding:16px 36px 20px}
.bv-pie button{height:38px;padding:0 16px;border-radius:999px;font-size:14px}
.bv-sec{color:var(--dim);border:1px solid var(--linea-2)}
.bv-sec:hover{color:var(--texto)}
.bv-ok{background:var(--texto);color:var(--bg);font-weight:500}
.bv-ok[disabled]{opacity:.3;cursor:default}
@media (max-width:600px){
  .bv-panel{padding:26px 20px 20px}
  .bv-panel.ancho .bv-pie{bottom:-20px;margin:20px -20px -20px;padding:14px 20px 16px}
  .bv-pie{flex-wrap:wrap}
  .para-vos{flex-direction:column;align-items:flex-start}
}

/* confirmación: cómo está confirmada cada noticia */
.conf{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:11.5px;color:var(--dim);white-space:nowrap}
.conf::before{content:"";width:8px;height:8px;border-radius:50%;flex:none}
.conf.oficial{color:var(--texto)}
.conf.oficial::before{background:var(--texto)}
.conf.varios_medios::before{background:linear-gradient(90deg,var(--texto) 50%,transparent 50%);border:1px solid var(--texto)}
.conf.fuente_repetida::before,.conf.una_fuente::before{border:1px solid var(--mute)}
.ed{display:inline-flex;align-items:center;gap:6px;font-family:var(--mono);font-size:11.5px;color:var(--rojo)}
.ed::before{content:"";width:8px;height:8px;border-radius:50%;background:var(--rojo)}

/* imágenes de las notas */
.img{position:relative;overflow:hidden;background:var(--bg-3)}
.img img{width:100%;height:100%;object-fit:cover}
.img.doble img{position:absolute;inset:0}
.img.doble img.rojo{filter:url(#trama);mask-size:6px 6px;mask-repeat:repeat}
@keyframes desarme{${DESARME}}
.img.doble img.rojo.arma{animation:desarme .2s linear reverse both}
.img.doble:hover img.rojo,a:focus-visible .img.doble img.rojo{animation:desarme .25s linear both}
.lectura .img img{filter:none}
.img.sin{display:grid;place-items:center;font-family:var(--mono);font-size:12px;color:var(--mute)}

/* nota principal del día */
.lead{display:grid;gap:22px;padding:28px var(--pad) 30px;border-bottom:1px solid var(--linea)}
.lead .img{aspect-ratio:16/9;border-radius:4px}
@media (min-width:1100px){.lead{grid-template-columns:minmax(0,1fr) minmax(0,1fr);align-items:start}.lead .img{aspect-ratio:4/3}}
.lead h2{font-weight:600;font-size:clamp(28px,3.2vw,44px);line-height:1.02;letter-spacing:-.035em;max-width:24ch;margin-top:10px}
.lead p{color:var(--dim);font-size:16px;max-width:64ch;margin-top:12px}
.lead .pie{display:flex;flex-wrap:wrap;gap:8px 18px;margin-top:16px}

/* grilla de notas con imagen */
.grilla{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1px;background:var(--linea);border-bottom:1px solid var(--linea)}
.card{display:flex;flex-direction:column;gap:10px;background:var(--bg);padding:20px var(--pad) 22px}
.card:hover{background:var(--bg-2)}
.card .img{aspect-ratio:16/10;border-radius:3px;margin-bottom:4px}
.card h3{font-weight:600;font-size:19px;line-height:1.18;letter-spacing:-.02em}
.card .pie{margin-top:auto;padding-top:6px;display:flex;flex-wrap:wrap;gap:6px 14px}

/* lista compacta */
.lista a.fila{display:grid;grid-template-columns:minmax(0,1fr) 168px;gap:18px;align-items:start;padding:16px var(--pad);border-bottom:1px solid var(--linea)}
.lista a.fila:hover{background:var(--bg-2)}
.fila h3{font-weight:500;font-size:16.5px;line-height:1.25;letter-spacing:-.015em;margin:6px 0 8px}
.fila .img{aspect-ratio:4/3;border-radius:3px}
.fila.sin-img{grid-template-columns:minmax(0,1fr)}
.seccion{display:flex;align-items:baseline;justify-content:space-between;gap:16px;padding:22px var(--pad) 12px;border-bottom:1px solid var(--linea)}
.seccion h2{font-weight:600;font-size:20px;letter-spacing:-.02em}
.seccion p{font-size:13px;color:var(--mute);max-width:48ch;text-align:right}

/* lo que no entró: transparencia de la curaduría */
.afuera summary{cursor:pointer;list-style:none;padding:18px var(--pad);border-bottom:1px solid var(--linea);color:var(--dim);font-size:14px}
.afuera summary::-webkit-details-marker{display:none}
.afuera summary:hover{color:var(--texto)}
.afuera summary b{color:var(--texto);font-weight:500}
.chica{display:grid;grid-template-columns:56px minmax(0,1fr);gap:14px;padding:12px var(--pad);border-bottom:1px solid var(--linea);font-size:14px}
.chica .p{font-family:var(--mono);font-size:12px;color:var(--mute);padding-top:2px}
.chica a:hover{text-decoration:underline;text-underline-offset:3px}
.chica .r{font-family:var(--mono);font-size:11.5px;color:var(--mute);margin-top:4px}

/* ---------- lectura de una nota o un cruce ---------- */
.lectura{padding:24px var(--pad) 64px;max-width:860px}
.volver{display:inline-flex;align-items:center;gap:8px;font-family:var(--mono);font-size:12px;color:var(--dim);margin-bottom:22px}
.volver:hover{color:var(--texto)}
.lectura h1{font-weight:600;font-size:clamp(30px,3.8vw,52px);line-height:1;letter-spacing:-.04em;margin:12px 0 18px;max-width:22ch}
.lectura .img{aspect-ratio:16/9;border-radius:4px;margin:6px 0 22px}
.lectura .resumen{font-size:18px;line-height:1.5;color:#cfcfcf;max-width:62ch}
.lectura .brief{margin:18px 0}.lectura .brief .resumen{margin:0}.lectura .brief .resumen+.resumen{margin-top:14px;font-size:17px;color:#b8b8b8}
.lectura .atrib{font-family:var(--mono);font-size:12px;color:var(--mute);margin-bottom:6px}
.lectura .puntos{list-style:none;margin:18px 0 8px;max-width:62ch;display:grid;gap:10px}
.lectura .puntos li{position:relative;padding-left:20px;font-size:15.5px;line-height:1.55;color:var(--dim)}
.lectura .puntos li::before{content:"";position:absolute;left:2px;top:.62em;width:6px;height:6px;border-radius:50%;background:var(--rojo)}
.lectura p.atrib{margin:10px 0 0}
.publicado{margin:26px 0 0;padding:16px 0;border-top:1px solid var(--linea);border-bottom:1px solid var(--linea);display:grid;gap:12px}
.publicado .nota-h{font-size:14.5px;color:var(--dim);max-width:66ch;line-height:1.55}
.publicado .nota-h a{color:var(--dim);border-bottom:1px solid var(--linea)}
.publicado .nota-h a:hover{color:var(--texto)}
.publicado .nota-h b{color:var(--texto)}
.publicado .ir{justify-self:start;margin:0}
.lectura h2{font-weight:600;font-size:19px;letter-spacing:-.02em;margin:40px 0 6px}
.lectura h2+.nota-h{font-size:13.5px;color:var(--mute);margin-bottom:14px;max-width:62ch}
.lectura p{max-width:66ch}
.ir{display:inline-flex;align-items:center;gap:8px;height:38px;padding:0 16px;margin-top:28px;border-radius:999px;background:var(--texto);color:var(--bg);font-weight:500;font-size:14px}
.ir:hover{background:#fff}
.ir.sec{background:none;color:var(--texto);border:1px solid var(--linea-2)}

/* el veredicto: cuánto está confirmado, en castellano llano */
.veredicto{margin-top:26px;padding:18px 20px;border:1px solid var(--linea-2);border-left:3px solid var(--texto);border-radius:4px;max-width:66ch}
.veredicto.flojo{border-left-color:var(--rojo)}
.veredicto b{display:block;font-weight:600;font-size:17px;letter-spacing:-.015em;margin-bottom:4px}
.veredicto span{color:var(--dim)}
.veredicto a{color:var(--texto);text-decoration:underline;text-underline-offset:3px}

/* el rastro: cada medio, cuándo, de quién es y a quién cita */
.rastro{border-top:1px solid var(--linea)}
.paso{display:grid;grid-template-columns:88px minmax(0,220px) minmax(0,1fr);gap:16px;padding:14px 0;border-bottom:1px solid var(--linea);font-size:14px}
.paso time{font-family:var(--mono);font-size:12px;color:var(--mute);padding-top:2px}
.paso .quien b{font-weight:600}
.paso .quien .uno{font-family:var(--mono);font-size:10.5px;background:var(--texto);color:var(--bg);padding:1px 5px;border-radius:3px;margin-left:6px;vertical-align:1px}
.paso .quien small{display:block;font-size:12.5px;color:var(--mute);line-height:1.35;margin-top:3px}
.paso .que a.t{display:block;line-height:1.3;margin-bottom:8px}
.paso .que a.t:hover{text-decoration:underline;text-underline-offset:3px}
.citas{display:flex;flex-wrap:wrap;align-items:center;gap:6px;font-family:var(--mono);font-size:11.5px;color:var(--mute)}
.citas a{border:1px solid var(--linea-2);border-radius:4px;padding:1px 6px;color:var(--dim)}
.citas a:hover{color:var(--texto);border-color:#555}
.citas a.comun{border-color:var(--rojo);color:var(--rojo)}
.citas a.oficial{background:var(--texto);border-color:var(--texto);color:var(--bg)}

/* quién está detrás */
.duenos{display:grid;gap:1px;background:var(--linea);border:1px solid var(--linea);border-radius:4px;overflow:hidden}
.dueno{background:var(--bg);padding:16px 18px;display:grid;grid-template-columns:minmax(0,180px) minmax(0,1fr);gap:6px 18px;font-size:14px}
.dueno h3{grid-column:1/-1;font-weight:600;font-size:16px;letter-spacing:-.01em}
.dueno dt{color:var(--mute);font-size:13px}
.dueno dd{color:var(--dim)}
.dueno dd.int{color:var(--texto)}
.dueno .src{grid-column:1/-1;font-family:var(--mono);font-size:11.5px;color:var(--mute)}
.dueno .src a{text-decoration:underline;text-underline-offset:2px}

/* por qué entró */
.razones{display:flex;flex-wrap:wrap;gap:6px}
.razones span{font-family:var(--mono);font-size:12px;border:1px solid var(--linea-2);border-radius:4px;padding:2px 8px;color:var(--dim)}
.razones span.menos{color:var(--mute);border-style:dashed}

/* nota de la edición: hechos con sus fuentes */
.hechos{list-style:none;border-top:1px solid var(--linea);max-width:70ch}
.hechos li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:16px;padding:12px 0;border-bottom:1px solid var(--linea);font-size:16px}
.hechos li>span:first-child{position:relative;padding-left:20px}
.hechos li>span:first-child::before{content:"";position:absolute;left:2px;top:.62em;width:6px;height:6px;border-radius:50%;background:var(--rojo)}
.involucrados{list-style:none;max-width:70ch;border-top:1px solid var(--linea)}
.involucrados li{display:grid;grid-template-columns:minmax(120px,220px) minmax(0,1fr);gap:16px;padding:10px 0;border-bottom:1px solid var(--linea);font-size:15px}
.involucrados span{color:var(--dim)}
@media (max-width:600px){.involucrados li,.hechos li{grid-template-columns:1fr;gap:2px}.hechos .q{padding:0 0 0 20px}}
.hechos li b{font-weight:600}
.hechos .q{font-family:var(--mono);font-size:11.5px;color:var(--mute);white-space:nowrap;padding-top:3px}
.hechos .q.dos{color:var(--texto)}
.fuentes-ed{list-style:none;counter-reset:f;max-width:70ch}
.fuentes-ed li{counter-increment:f;display:grid;grid-template-columns:28px minmax(0,1fr);gap:8px;padding:8px 0;border-bottom:1px solid var(--linea);font-size:14px}
.fuentes-ed li::before{content:counter(f);font-family:var(--mono);font-size:12px;color:var(--mute)}
.fuentes-ed small{display:block;color:var(--mute);font-size:12.5px}
.prueba{margin:0 var(--pad);margin-top:20px;padding:12px 16px;border:1px dashed var(--rojo);border-radius:4px;font-size:13.5px;color:var(--dim)}
.prueba b{color:var(--rojo);font-weight:500}

/* tablas (fuentes, descartes) */
.tabla{width:100%;border-collapse:collapse;font-size:14px}
.tabla th{text-align:left;font-weight:400;font-size:12px;color:var(--mute);padding:10px 12px;border-bottom:1px solid var(--linea)}
.tabla td{padding:12px;border-bottom:1px solid var(--linea);vertical-align:top}
.tabla td.n{font-family:var(--mono);font-size:13px;color:var(--dim);text-align:right;white-space:nowrap}
.tabla td small{display:block;color:var(--mute);font-size:12.5px;margin-top:2px}
.tabla tr:hover td{background:var(--bg-2)}
.desborde{overflow-x:auto}

/* pie con el estudio */
.pie-sitio{padding:40px var(--pad) 48px;display:grid;gap:22px;grid-template-columns:minmax(0,1fr) auto;align-items:end}
.powered{display:inline-flex;align-items:center;gap:9px;font-family:var(--mono);font-size:12px;color:var(--dim)}
.powered .sol{width:18px;height:18px;fill:var(--texto);transition:filter .4s}
.powered b{color:var(--texto);font-weight:500}
.powered:hover .sol,.powered:focus-visible .sol{filter:drop-shadow(0 0 5px rgba(255,255,255,.9)) drop-shadow(0 0 14px rgba(255,255,255,.45))}
.redes{display:flex;flex-wrap:wrap;gap:8px 18px;font-family:var(--mono);font-size:12px;color:var(--dim)}
.redes a:hover{color:var(--texto)}

/* ---------- celular ---------- */
@media (max-width:900px){
  .app{grid-template-columns:minmax(0,1fr)}
  .globo{position:relative;top:auto;height:auto;order:-1;border-bottom:1px solid var(--linea);padding:12px var(--pad)}
  .esfera{max-width:240px;margin:0 auto;width:100%}
  .hud{display:none}
  .globo .ley{display:none}
  .ciudades,.globo .credito{display:none}
  main{border-right:0}
  .temas{top:var(--cabeza)}
  .grilla{grid-template-columns:minmax(0,1fr)}
  .cabeza{gap:16px}
  .paso{grid-template-columns:minmax(0,1fr)}
  .paso time{padding:0}
  .dueno{grid-template-columns:minmax(0,1fr)}
  .pie-sitio{grid-template-columns:minmax(0,1fr)}
  .lista a.fila{grid-template-columns:minmax(0,1fr) 112px}
}
/* Pantalla de carga: el sol de mthd_405 girando hasta que llegan las noticias. */
.carga{position:fixed;inset:0;z-index:200;display:grid;place-items:center;background:var(--bg);transition:opacity .4s ease,visibility .4s}
.carga{gap:16px;align-content:center}
/* El sol brilla: detrás hay una copia desenfocada que late. Solo cambia opacidad y escala, así la mueve
   la placa de video y no se traba mientras la página arma las noticias. */
.carga .carga-luz{position:relative;display:block;width:52px;height:52px}
.carga .carga-sol,.carga .carga-halo{position:absolute;inset:0;display:block;width:100%;height:100%;fill:var(--texto)}
.carga .carga-halo{filter:blur(9px);opacity:.15;will-change:opacity,transform;animation:brillo 1.6s ease-in-out infinite}
.carga .carga-sol{animation:late 1.6s ease-in-out infinite}
@keyframes brillo{50%{opacity:.95;transform:scale(1.35)}}
@keyframes late{50%{opacity:.82}}
.carga .carga-marca{font-weight:600;font-size:15px;letter-spacing:-.01em;color:var(--texto)}
.carga .carga-barra{width:120px;height:1px;background:var(--linea);overflow:hidden}
.carga .carga-barra i{display:block;height:100%;width:40%;background:var(--rojo);animation:barra 1s ease-in-out infinite}
@keyframes barra{from{transform:translateX(-100%)}to{transform:translateX(250%)}}
.ver-mas{display:flex;justify-content:center;padding:28px 0 8px}
.carga.fuera{opacity:0;visibility:hidden;pointer-events:none}
@keyframes gira{to{transform:rotate(360deg)}}
/* Una sola entrada orquestada: al cambiar de vista, la lista aparece en cascada. */
@keyframes entra{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@keyframes linea{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.entra>*{animation:entra .6s cubic-bezier(.2,.7,.2,1) both;animation-delay:calc(var(--i,0) * 45ms)}
.entra .titular{animation:entra .7s cubic-bezier(.2,.7,.2,1) both}
.hilo-cab{animation:entra .5s cubic-bezier(.2,.7,.2,1) both}
.lectura>*{animation:entra .55s cubic-bezier(.2,.7,.2,1) both}
.lectura>*:nth-child(2){animation-delay:40ms}.lectura>*:nth-child(3){animation-delay:80ms}.lectura>*:nth-child(4){animation-delay:120ms}.lectura>*:nth-child(5){animation-delay:160ms}.lectura>*:nth-child(6){animation-delay:200ms}.lectura>*:nth-child(n+7){animation-delay:240ms}
.lectura .puntos li{animation:entra .5s cubic-bezier(.2,.7,.2,1) both}
.lectura .puntos li:nth-child(2){animation-delay:260ms}.lectura .puntos li:nth-child(3){animation-delay:320ms}.lectura .puntos li:nth-child(4){animation-delay:380ms}
@media (prefers-reduced-motion:reduce){*{transition:none!important;animation:none!important}
  /* Sin animación, la foto aparece entera al pasar el mouse. */
  .img.doble:hover img.rojo,a:focus-visible .img.doble img.rojo{opacity:0}
  /* El sol de la carga es lo único que se mueve igual (más lento): sin eso no se sabe que está cargando. */
  .carga .carga-halo{animation:brillo 2.4s ease-in-out infinite!important}}
`;

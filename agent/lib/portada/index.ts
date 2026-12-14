// La portada del diario: noticias curadas a la izquierda, el globo con dónde pasan a la derecha.
// El HTML sale de acá con la edición ya incluida; el radar (radar.json) lo pide el navegador.
//
//   estilos.ts   CSS
//   cliente.ts   el JS del navegador: rutas, vistas, franja de horarios y qué muestra el globo
//   globo.ts     el globo con trama, dibujado a mano sobre un canvas (sin librerías de mapas)

import { traduccionesFijas } from "../traducciones-fijas";
import { LOGO } from "../plantilla";
import type { Edicion, Lugar } from "../schema";
import { CRITERIO } from "../curaduria";
import { FINOS, REGIONES } from "../intereses";
import { HILOS } from "../hilos";
import { CLIENTE } from "./cliente";
import { ESTILOS } from "./estilos";
import { GLOBO } from "./globo";

const BASE = "/eve/v1/diario";

// Redes y contacto del estudio (los mismos de mthd405.xyz).
const ESTUDIO = {
  web: "https://www.mthd405.xyz",
  instagram: "https://instagram.com/mthd_405",
  x: "https://x.com/mthd_405",
  linkedin: "https://linkedin.com/company/mthd-405",
  mail: "0800@mthd405.xyz",
};

// Una nota o breve de la edición, aplanada para el navegador.
export interface NotaEdicion {
  k: "nota" | "breve";
  edicion: number;
  fecha: string;
  id: string;
  kicker: string;
  titulo: Edicion["principal"][number]["titulo"];
  resumen?: Edicion["principal"][number]["resumen"];
  hechos: Edicion["principal"][number]["hechos"];
  contraste: Edicion["principal"][number]["contraste"];
  fuentes: Edicion["principal"][number]["fuentes"];
  para_mthd?: Edicion["principal"][number]["para_mthd"];
  sin_verificar?: Edicion["principal"][number]["sin_verificar"];
  quien_primero?: Edicion["principal"][number]["quien_primero"];
  involucrados?: Edicion["principal"][number]["involucrados"];
  lugar: Lugar;
  otros: Lugar[];
}

export function notasDeEdiciones(eds: Edicion[]): NotaEdicion[] {
  return eds.flatMap((e) => [
    ...e.principal.map(
      (n): NotaEdicion => ({
        k: "nota",
        edicion: e.numero,
        fecha: e.fecha,
        id: n.id,
        kicker: n.kicker,
        titulo: n.titulo,
        resumen: n.resumen,
        hechos: n.hechos,
        contraste: n.contraste,
        fuentes: n.fuentes,
        para_mthd: n.para_mthd,
        sin_verificar: n.sin_verificar,
        quien_primero: n.quien_primero,
        involucrados: n.involucrados,
        lugar: n.lugar,
        otros: n.otros_lugares,
      }),
    ),
    // Las breves salen con el mismo formato que todas; en la lista van al final (ver vistaHoy).
    ...e.breves.map(
      (b): NotaEdicion => ({
        k: "breve",
        edicion: e.numero,
        fecha: e.fecha,
        id: b.id,
        kicker: b.kicker,
        titulo: b.titulo,
        hechos: b.hechos,
        contraste: [],
        fuentes: b.fuentes,
        lugar: b.lugar,
        otros: [],
      }),
    ),
  ]);
}

// Filtro de trama para las fotos de las listas: pasa la imagen a gris, la compara contra una matriz
// de Bayer 4×4 (celdas de 1 px) y la pinta en puntos rojos sobre un rojo casi negro. Valores elegidos por
// el estudio con la herramienta de ajuste (10/12/2026): contraste 2,25, brillo +0,09, blancos 0,79 y ruido 0,38.
// Al abrir la nota, la foto se ve completa.
// En reposo la trama hierve apenas: un ruido fino, que cambia tres veces por segundo, mueve el umbral de
// los puntos que están en el borde. Con movimiento reducido, o con la pestaña oculta, se queda quieta.
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const PATRON =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="4" height="4" shape-rendering="crispEdges">${BAYER.map((v, i) => {
      const g = Math.round(((v + 0.5) / 16) * 255);
      return `<rect x="${i % 4}" y="${Math.floor(i / 4)}" width="1" height="1" fill="rgb(${g},${g},${g})"/>`;
    }).join("")}</svg>`,
  );
const TRAMA = `<svg id="trama-svg" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">
<filter id="trama" x="0" y="0" width="100%" height="100%" color-interpolation-filters="sRGB">
  <feColorMatrix type="matrix" values="0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0.3 0.59 0.11 0 0  0 0 0 0 1"/>
  <feComponentTransfer result="gris"><feFuncR type="table" tableValues="0 0 0.314 0.79 0.79"/><feFuncG type="table" tableValues="0 0 0.314 0.79 0.79"/><feFuncB type="table" tableValues="0 0 0.314 0.79 0.79"/></feComponentTransfer>
  <feImage href="${PATRON}" x="0" y="0" width="4" height="4" preserveAspectRatio="none" result="celda"/>
  <feTile in="celda" result="patron"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.7" numOctaves="1" seed="1" result="ruido"><animate attributeName="seed" values="1;2;3;4;5;6" dur="2s" calcMode="discrete" repeatCount="indefinite"/></feTurbulence>
  <feComposite in="gris" in2="ruido" operator="arithmetic" k2="1" k3="0.38" k4="-0.19" result="gris2"/>
  <feComposite in="gris2" in2="patron" operator="arithmetic" k2="1" k3="-1" k4="0.5"/>
  <feComponentTransfer><feFuncR type="discrete" tableValues="0 1"/><feFuncG type="discrete" tableValues="0 1"/><feFuncB type="discrete" tableValues="0 1"/></feComponentTransfer>
  <feColorMatrix type="matrix" values="0.93 0 0 0 0.07  0.22 0 0 0 0.016  0.08 0 0 0 0  0 0 0 0 1"/>
</filter>
</svg>`;

const sol = (clase: string) => LOGO.replace(/<svg[^>]*>/, `<svg class="${clase}" viewBox="0 0 185.48 185.48" aria-hidden="true">`);
// El ícono de la pestaña: el sol de mthd_405, en negro.
const FAVICON = "data:image/svg+xml," + encodeURIComponent(LOGO.replace(/<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 185.48 185.48" fill="#000">'));

export function renderPortada(opciones: { edicion: NotaEdicion[]; prueba?: boolean }): string {
  // Los datos van como JSON dentro de la página; `<` escapado para que nada cierre el <script>.
  const datos = JSON.stringify({ base: BASE, edicion: opciones.edicion, prueba: Boolean(opciones.prueba), criterio: CRITERIO, intereses: { finos: FINOS, regiones: REGIONES }, hilos: HILOS, trad_en: traduccionesFijas() }).replace(/</g, "\\u003c");
  return `<!doctype html>
<html lang="es" data-lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>news_405 · noticias curadas</title>
<meta name="description" content="Noticias curadas de tecnología, diseño, arte y cultura, ubicadas donde pasan. Cada una dice quién la confirma, a quién cita y quién está detrás del medio. Un proyecto de mthd_405.">
<meta name="theme-color" content="#000000">
<link rel="icon" type="image/svg+xml" href="${FAVICON}">
${opciones.prueba ? '<meta name="robots" content="noindex">' : ""}
<link rel="preconnect" href="https://cdn.jsdelivr.net" crossorigin>
<style>${ESTILOS}</style>
${opciones.prueba ? "" : '<script>window.va=window.va||function(){(window.vaq=window.vaq||[]).push(arguments)};</script><script defer src="/_vercel/insights/script.js"></script>'}
<script>try{var l=localStorage.getItem("news405-lang");if(l==="en"||l==="es"){document.documentElement.dataset.lang=l;document.documentElement.lang=l}}catch(e){}</script>
</head>
<body>
<div id="carga" class="carga" role="status" aria-label="Cargando news_405"><span class="carga-luz">${sol("carga-halo")}${sol("carga-sol")}</span><span class="carga-marca">news_405</span><span class="carga-barra"><i></i></span></div>
<header class="cabeza">
  <a class="marca" href="/home#/" aria-label="news_405, inicio">${sol("sol")}<span class="nombre">news_405</span></a>
  <nav class="nav" aria-label="Secciones" id="nav">
    <a href="#/" data-ruta="hoy"><span class="l-es">Hoy</span><span class="l-en">Today</span><sup id="c-hoy"></sup></a>
    <a href="#/cruces" data-ruta="cruces"><span class="l-es">Cruces</span><span class="l-en">Cross-checks</span><sup id="c-cruces"></sup></a>
    <a href="#/fuentes" data-ruta="fuentes"><span class="l-es">Fuentes</span><span class="l-en">Sources</span><sup id="c-fuentes"></sup></a>
  </nav>
  <div id="buscar" class="buscar" role="search"><label class="buscar-campo"><svg viewBox="0 0 16 16" width="15" height="15" aria-hidden="true"><circle cx="6.8" cy="6.8" r="4.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10.4 10.4 14.5 14.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="square"/></svg><input id="bq" type="search" autocomplete="off" spellcheck="false" placeholder="Buscar" aria-label="Buscar una noticia" aria-controls="bres"></label><div id="bres" class="buscar-res" role="listbox" hidden></div></div>
  <div class="der">
    <div class="husos reloj" aria-label="Hora en las ciudades de las noticias"><div class="pista" id="husos"></div></div>
    <span id="estado" class="estado" role="status" aria-live="polite"></span>
    <button id="perfil" type="button"><span class="l-es">Tus intereses</span><span class="l-en">Your interests</span></button>
    <button id="idioma" class="idioma" type="button" aria-label="Cambiar idioma / Switch language"><span class="op op-es">ES</span><span class="op op-en">EN</span></button>
  </div>
</header>
<div class="husos mercados" aria-label="Cotizaciones: índices, acciones y criptos"><div class="pista" id="mercados"></div></div>

<div class="app">
  <main id="vista" aria-live="polite"><div class="cargando"><span class="l-es">Leyendo las fuentes…</span><span class="l-en">Reading the sources…</span></div></main>
  <aside class="globo" aria-label="Globo: dónde pasa cada noticia">
    <div class="rotulo"><span id="rotulo"></span><span id="rotulo-der"></span>
      <button type="button" id="ver-hilos" class="ver-hilos" aria-pressed="false" title="Noticias conectadas entre sí"><span class="l-es">Hilos</span><span class="l-en">Threads</span><sup id="c-hilos"></sup></button></div>
    <div class="esfera">
      <div id="mapa"></div>
      <div class="hud hud-izq" id="hud-hilos"></div>
      <div class="hud hud-der" id="hud-coord" aria-hidden="true"></div>
      <div class="zoom"><button type="button" data-zoom="1.5" aria-label="Acercar">+</button><button type="button" data-zoom="0.66" aria-label="Alejar">−</button></div>
    </div>
    <div class="ley">
      <span><i></i><span class="l-es">recorte</span><span class="l-en">cut</span></span>
      <span><i class="a"></i><span class="l-es">ampliada</span><span class="l-en">extended</span></span>
      <span><i class="r"></i><span class="l-es">edición</span><span class="l-en">issue</span></span>
      <span class="ley-hilo"><i class="h"></i><span class="l-es">hilo</span><span class="l-en">thread</span></span>
    </div>
    <ol class="ciudades" id="ciudades"></ol>
    <p class="credito">Natural Earth · world-atlas</p>
  </aside>
</div>
<div class="tip" id="tip" role="tooltip"></div>
${TRAMA}

<footer class="pie-sitio">
  <a class="powered" href="${ESTUDIO.web}" target="_blank" rel="noopener"><span>powered by</span>${sol("sol")}<b>mthd_405</b></a>
  <nav class="redes" aria-label="mthd_405">
    <a href="${ESTUDIO.web}" target="_blank" rel="noopener">mthd405.xyz</a>
    <a href="${ESTUDIO.instagram}" target="_blank" rel="noopener">Instagram</a>
    <a href="${ESTUDIO.x}" target="_blank" rel="noopener">X</a>
    <a href="${ESTUDIO.linkedin}" target="_blank" rel="noopener">LinkedIn</a>
    <a href="mailto:${ESTUDIO.mail}">${ESTUDIO.mail}</a>
  </nav>
</footer>

<script id="datos" type="application/json">${datos}</script>
<script>${GLOBO}</script>
<script>${CLIENTE}</script>
</body>
</html>`;
}

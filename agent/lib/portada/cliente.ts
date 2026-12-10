// El JS que corre en el navegador. Es JavaScript plano (sin compilar) dentro de String.raw: se escribe
// normal, con la única regla de no usar comillas invertidas ni "$" seguido de llave.
//
// Partes:
//   1. datos y utilidades
//   2. rutas: #/ (hoy), #/n/:id (nota), #/cruces, #/c/:id (cruce), #/edicion, #/e/:id, #/fuentes
//   3. vistas: cada una devuelve HTML
//   4. el globo: qué mostrar según la ruta (el dibujo está en globo.ts)
//   5. arranque: idioma, franja de horarios, carga del radar

export const CLIENTE = String.raw`
(function () {
  "use strict";

  // ======================================================================
  // 1. datos y utilidades
  // ======================================================================
  var D = JSON.parse(document.getElementById("datos").textContent);
  var ED = D.edicion || [];
  var R = null; // el radar, cuando llega
  var PERIODO = "hoy", RS = {}; // hoy (48 h), semana (168 h) o mes (720 h); cada radar se pide una vez
  var HORAS = { hoy: 48, semana: 168, mes: 720 };
  var NOTA = {}, CRUCE = {}; // índices por id
  var raiz = document.documentElement;
  var $vista = document.getElementById("vista");
  var movil = window.matchMedia("(max-width:900px)").matches;
  var quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  // La trama de las fotos: el ruido que la hace hervir se para con movimiento reducido o con la pestaña
  // oculta. Al sacar el mouse de una foto, la trama se vuelve a armar (la clase "arma" corre el desarme al revés).
  (function () {
    var tr = document.getElementById("trama-svg");
    function parar() { if (tr && tr.pauseAnimations) { if (quieto || document.hidden) tr.pauseAnimations(); else tr.unpauseAnimations(); } }
    parar();
    document.addEventListener("visibilitychange", parar);
    document.addEventListener("mouseout", function (ev) {
      var d = ev.target && ev.target.closest ? ev.target.closest(".img.doble") : null;
      if (!d || (ev.relatedTarget && d.contains(ev.relatedTarget))) return;
      var r = d.querySelector("img.rojo");
      if (!r) return;
      r.classList.remove("arma");
      void r.offsetWidth;
      r.classList.add("arma");
    });
    document.addEventListener("animationend", function (ev) {
      if (ev.target && ev.target.classList && ev.target.classList.contains("arma")) ev.target.classList.remove("arma");
    }, true);
  })();

  function lang() { return raiz.dataset.lang === "en" ? "en" : "es"; }
  function L(es, en) { return lang() === "en" ? en : es; }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function bi(t) { return t ? esc(t[lang()] || t.es) : ""; }
  function negritas(s) { return esc(s).replace(/\*\*(.+?)\*\*/g, "<b>$1</b>"); }
  function biNeg(t) { return t ? negritas(t[lang()] || t.es) : ""; }
  // Hasta 24 horas, "hace X h"; después "ayer" y "hace N días" (días de Buenos Aires); pasada la semana, la fecha.
  var MESES = { es: ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"], en: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"] };
  function hace(iso) {
    var t = Date.parse(iso);
    if (!iso || isNaN(t)) return "";
    var m = Math.max(1, Math.round((Date.now() - t) / 60000));
    if (m < 60) return L("hace " + m + " min", m + " min ago");
    var h = Math.round(m / 60);
    if (h < 24) return L("hace " + h + " h", h + " h ago");
    var dia = function (x) { return Math.floor((x - 3 * 3600000) / 86400000); };
    var d = dia(Date.now()) - dia(t);
    if (d <= 1) return L("ayer", "yesterday");
    if (d < 7) return L("hace " + d + " días", d + " days ago");
    var f = new Date(t - 3 * 3600000), anio = f.getUTCFullYear() !== new Date().getUTCFullYear() ? " " + f.getUTCFullYear() : "";
    return L(f.getUTCDate() + " " + MESES.es[f.getUTCMonth()] + anio, MESES.en[f.getUTCMonth()] + " " + f.getUTCDate() + anio);
  }
  function duracion(min) { return min < 60 ? min + " min" : Math.round(min / 6) / 10 + " h"; }
  function dominio(u) { try { return new URL(u).hostname.replace(/^www\./, ""); } catch (e) { return ""; } }
  function tres(n) { return String(n).padStart(3, "0"); }

  var TEMAS = { "diseño": ["Diseño", "Design"], tech: ["Tech", "Tech"], tools: ["Tools", "Tools"], arte: ["Arte", "Art"], cultura: ["Cultura", "Culture"] };
  var ORDEN_TEMAS = ["diseño", "tech", "tools", "arte", "cultura"];
  function nombreTema(t) { var x = TEMAS[t]; return x ? L(x[0], x[1]) : t; }

  function mediosDe(n) { var c = n.cruce && CRUCE[n.cruce]; return c ? c.fuentes.length : 1; }

  // Cómo está confirmada una nota, en una etiqueta corta.
  function etiquetaConf(n) {
    var m = mediosDe(n);
    var txt = {
      oficial: L("Fuente oficial", "Official source"),
      varios_medios: L(m + " medios", m + " outlets"),
      fuente_repetida: L(m + " medios, una fuente", m + " outlets, one source"),
      una_fuente: L("Una sola fuente", "Single source")
    }[n.confirmacion];
    return '<span class="conf ' + n.confirmacion + '">' + txt + "</span>";
  }

  // Las fotos van en la trama roja de siempre; al pasar el mouse aparece la foto original, en color, y
  // al abrir la nota también se ve la oficial.
  function imagen(url, clase) {
    if (!url) return "";
    var at = ' src="' + esc(url) + '" alt="" loading="lazy" decoding="async" referrerpolicy="no-referrer"';
    if (clase === "oficial") return '<div class="img oficial"><img' + at + ' onerror="this.parentNode.remove()"></div>';
    return '<div class="img doble ' + (clase || "") + '"><img class="color"' + at + ' aria-hidden="true"><img class="rojo"' + at + ' onerror="this.parentNode.remove()"></div>';
  }

  // Un dominio es "oficial" para una nota si su nombre aparece en el título (cohere.com en "Cohere…").
  function esOficial(dom, titulo) {
    var t = String(titulo).toLowerCase().replace(/[^a-z0-9]/g, "");
    var PRE = ["www", "blog", "blogs", "docs", "news", "newsroom", "press", "help", "support", "developer", "developers", "changelog", "about", "engineering", "community", "research", "ai", "labs", "store", "shop", "app", "en", "es"];
    var partes = dom.split(".");
    var nombre = (partes.filter(function (p, i) { return i < partes.length - 1 && PRE.indexOf(p) < 0; })[0] || partes[0]).replace(/[^a-z0-9]/g, "");
    return nombre.length >= 4 && t.indexOf(nombre) >= 0;
  }

  // ======================================================================
  // 2. rutas
  // ======================================================================
  var ultimaLista = "#/";


  // ----------------------------------------------------------------------
  // Para vos. Dos versiones, según ?v= (lo elegido se guarda en el navegador de cada lector):
  //   sin v: la curaduría de la redacción, sin preguntar nada.
  //   v=1: elegís con ejemplos. Te mostramos titulares reales y tocás los que te hubiera gustado leer.
  // No se ve ninguna categoría: por dentro, los intereses de agent/lib/intereses.ts traducen lo que
  // elegiste, y cada nota dice qué la trajo ("La elegiste" o "Como «…»").
  // ----------------------------------------------------------------------
  var IN = D.intereses;
  IN.finos.forEach(function (c) { c.rx = new RegExp(c.re, "i"); });
  var FINO = {};
  IN.finos.forEach(function (c) { FINO[c.id] = c; });
  var REGIONES = IN.regiones;
  var VQ = new URLSearchParams(location.search).get("v");
  var VERSION = VQ === "1" ? 1 : 0;
  var MAX_CATS = 6;

  var PERFIL = null;
  try { PERFIL = JSON.parse(localStorage.getItem("news405-perfil") || "null"); } catch (e) {}
  // Perfiles de pruebas anteriores (con categorías que ya no existen): se descartan.
  if (PERFIL && PERFIL.v !== 1 || PERFIL && PERFIL.cats && PERFIL.cats.some(function (c) { return !FINO[c]; })) PERFIL = null;
  function guardarPerfil(p) {
    PERFIL = p;
    try { localStorage.setItem("news405-perfil", JSON.stringify(p)); } catch (e) {}
  }
  // El recorte propio solo existe en la versión con la que lo armaste.
  function perfilActivo() { return VERSION > 0 && !!(PERFIL && PERFIL.v === VERSION && PERFIL.cats && PERFIL.cats.length); }
  function nombreLugar(x) {
    if (x.indexOf("r:") === 0) { var g = REGIONES.filter(function (r) { return r.id === x.slice(2); })[0]; return g ? L(g.es, g.en) : x; }
    return x.slice(2);
  }
  function textoDe(n) { return [n.texto || n.titulo, n.resumen, n.kicker].filter(Boolean).join(" "); }
  // La nota armada por el editor, en el idioma elegido; si no hay, lo textual de la fuente.
  function EDI(n) { return n && n.editada ? n.editada[lang()] || n.editada.es : null; }
  // Los datos que vienen escritos solo en castellano (dueños de los medios, por qué una nota está en tal
  // ciudad, las fuentes de la edición), en inglés: los traduce el agente traductor.
  // Lo que sale de una fórmula ("sede de Google", "pasa en Milán") se traduce acá, igual que en
  // agent/lib/traducciones-fijas.ts.
  function tr(s) {
    if (!s || lang() !== "en") return s;
    var t = (R && R.trad_en) || D.trad_en || {}, m;
    if (t[s]) return t[s];
    if ((m = /^sede de (.+)$/.exec(s))) return m[1] + "'s headquarters";
    if ((m = /^pasa en (.+)$/.exec(s))) return "happens in " + (t[m[1]] || m[1]);
    if ((m = /^(.+) tiene sede en (.+)$/.exec(s))) return m[1] + " is based in " + (t[m[2]] || m[2]);
    if ((m = /^quien lo publica está en (.+)$/.exec(s))) return "the poster is based in " + (t[m[1]] || m[1]);
    if (s === "lo ubicó la redacción") return "placed by the newsroom";
    if (/ \(la empresa\)$/.test(s)) return s.replace(/ \(la empresa\)$/, " (the company)");
    return s;
  }
  // Sin editar, el título y la bajada del titulero (en los dos idiomas); si todavía no pasó, el original.
  function TIT(n) { return n && n.titular ? n.titular[lang()] || n.titular.es : null; }
  function tit(n) { var e = EDI(n), t = TIT(n); return sinEmoji(e ? e.titulo : t ? t.titulo : n.titulo); }
  function sinEmoji(s) { return String(s || "").replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, "").replace(/\s+/g, " ").trim(); }
  function bajadaDe(n) { var e = EDI(n), t = TIT(n); return e ? e.brief[0] : t && t.bajada ? t.bajada : n.resumen; }
  function corto(t, max) { t = String(t || ""); return t.length > max ? t.slice(0, max - 1).replace(/\s+\S*$/, "") + "…" : t; }

  function coincide(c, n, texto, raz) {
    return (c.fuentes && c.fuentes.indexOf(n.fuente) >= 0) ||
      (c.razon && c.razon.some(function (x) { return raz.indexOf("toca al oficio: " + x) >= 0; })) ||
      (c.tema && n.tema === c.tema) || c.rx.test(texto);
  }
  function categoriasDe(n) {
    if (n._cf) return n._cf;
    var texto = textoDe(n), raz = (n.razones || []).join(" | ");
    n._cf = IN.finos.filter(function (c) { return coincide(c, n, texto, raz); }).map(function (c) { return c.id; });
    return n._cf;
  }
  function lugarPropio(n) {
    if (!PERFIL || !PERFIL.lugares || !n.lugar || !n.lugar.pais) return "";
    var pais = n.lugar.pais;
    for (var i = 0; i < PERFIL.lugares.length; i++) {
      var x = PERFIL.lugares[i];
      if (x === "p:" + pais) return x;
      if (x.indexOf("r:") === 0 && REGIONES.some(function (g) { return g.id === x.slice(2) && g.paises.indexOf(pais) >= 0; })) return x;
    }
    return "";
  }
  function catsPropias(n) { var cs = categoriasDe(n); return PERFIL.cats.filter(function (c) { return cs.indexOf(c) >= 0; }); }
  // Para la etiqueta, el interés que aparece en el título le gana al que solo está en el resumen.
  function mejorCat(n) {
    var cs = catsPropias(n), t = n.titulo || "";
    return cs.filter(function (c) { return FINO[c].rx.test(t); })[0] || cs[0];
  }

  // El recorte para vos: el mismo tamaño que el general (9 hoy, 14 la semana, 24 el mes), contando las
  // notas de la redacción que tocan lo tuyo, repartido por turnos entre tus intereses; tus palabras y
  // tu lugar suben. Sale solo de lo curado (recorte y ampliada). Arriba, hasta dos noticias grandes
  // del día aunque no sean de lo tuyo.
  var IDEAL = { hoy: 9, semana: 14, mes: 24 };
  function recortePropio(eds) {
    var toca = function (e) { return catsPropias(e).length || lugarPropio(e); };
    var edsPropias = eds.filter(toca);
    var ideal = Math.max((IDEAL[PERIODO] || 9) - edsPropias.length, 4), out = [], usadas = {}, cruces = {}, porFuente = {};
    R.notas.forEach(function (n) { n._por = null; });
    var peso = function (n) { return n.puntaje + (lugarPropio(n) ? 1.5 : 0) + (PERFIL.fuentes && PERFIL.fuentes.indexOf(n.fuente) >= 0 ? 1 : 0); };
    var libre = function (n) {
      return !usadas[n.id] && !(n.cruce && cruces[n.cruce]) && (porFuente[n.fuente] || 0) < 2 && !(ED.length && enEdicion(n));
    };
    var entra = function (n, por) {
      n._por = por; out.push(n); usadas[n.id] = 1;
      if (n.cruce) cruces[n.cruce] = 1;
      porFuente[n.fuente] = (porFuente[n.fuente] || 0) + 1;
    };
    var pool = R.notas.filter(function (n) { return enAmpliada(n) && n.puntaje >= 4.5; }).sort(function (a, b) { return peso(b) - peso(a); });

    pool.filter(function (n) { return n.portada && n.puntaje >= 9; }).slice(0, 2).forEach(function (n) {
      if (libre(n)) entra(n, toca(n) ? motivo(n) : "imperdible");
    });
    var colas = PERFIL.cats.map(function (c) { return pool.filter(function (n) { return categoriasDe(n).indexOf(c) >= 0; }); });
    var quedan = true;
    while (out.length < ideal && quedan) {
      quedan = false;
      for (var i = 0; i < colas.length && out.length < ideal; i++) {
        while (colas[i].length && !libre(colas[i][0])) colas[i].shift();
        if (colas[i].length) { var n = colas[i].shift(); entra(n, motivo(n)); quedan = true; }
      }
    }
    if (PERFIL.lugares && PERFIL.lugares.length) {
      var faltan = Math.max(0, 2 - out.filter(function (n) { return lugarPropio(n); }).length);
      pool.filter(function (n) { return n.puntaje >= 5.5 && lugarPropio(n) && libre(n); }).slice(0, faltan).forEach(function (n) { entra(n, motivo(n)); });
    }
    out.sort(function (a, b) { return (b._por === "imperdible") - (a._por === "imperdible") || peso(b) - peso(a); });
    edsPropias.forEach(function (e) { e._por = motivo(e); });
    return edsPropias.concat(out);
  }
  // Qué la trajo: "e:" (la elegiste) o "x:…" (se parece al ejemplo que elegiste).
  function motivo(n) {
    var c = mejorCat(n), d = PERFIL.dichos || {}, l = lugarPropio(n);
    if (c && d[c]) return d[c] === n.titulo ? "e:" : "x:" + d[c];
    return l ? "l:" + l : "imperdible";
  }
  function etiquetaPor(n) {
    if (!n._por) return "";
    var x = n._por, k = x.slice(0, 2), v = x.slice(2);
    var t = x === "imperdible" ? L("Lo más importante del día", "Top story of the day")
      : k === "x:" ? L("Como ", "Like ") + "«" + corto(v, 38) + "»"
      : k === "e:" ? L("La elegiste", "You picked it")
      : nombreLugar(v);
    return '<span class="por">' + esc(t) + "</span>";
  }
  // Arriba del recorte propio: lo que contaste o lo que elegiste, y cómo cambiarlo.
  function cabezaPropia(mio) {
    var h = '<div class="para-vos"><div><p class="pistas">' + L("Tu recorte sale de las notas que elegiste: ", "Your cut comes from the stories you picked: ") +
      (PERFIL.ejemplos || []).map(function (t) { return "<b>" + esc(corto(t, 46)) + "</b>"; }).join(" · ") + "</p>";
    return h + '<p class="pistas">' + L("Hoy, ", "Today, ") + '<span class="n">' + mio.length + "</span>" + L(" notas para vos.", " stories for you.") + "</p></div>" +
      '<button type="button" class="ir sec" data-perfil="1">' + L("Elegir de nuevo", "Pick again") + "</button></div>";
  }

  // ----------------------------------------------------------------------
  // Elegir con ejemplos (v1): 20 titulares de lo curado. Primero uno por interés distinto, para que haya
  // de todo; después, los mejores que quedan, sin repetir fuente más de dos veces. Se eligen 3 o más.
  // De los que tocás salen tus intereses y las fuentes que preferís.
  // ----------------------------------------------------------------------
  var EJEMPLOS = 20, MINIMO = 3;
  function ejemplos() {
    if (!R) return null;
    var cands = ED.map(deEdicion).concat(R.notas.filter(function (n) { return enAmpliada(n) && n.puntaje >= 5; }))
      .filter(function (n) { return !(ED.length && !n.ed && enEdicion(n)); });
    var out = [], usados = {}, porFuente = {}, cruces = {};
    var rango = function (a, b) { return (b.ed ? 99 : b.puntaje) - (a.ed ? 99 : a.puntaje); };
    var libre = function (x) { return !usados[x.id] && (porFuente[x.fuente] || 0) < 2 && !(x.cruce && cruces[x.cruce]); };
    var suma = function (x) { usados[x.id] = 1; porFuente[x.fuente] = (porFuente[x.fuente] || 0) + 1; if (x.cruce) cruces[x.cruce] = 1; out.push(x); };
    IN.finos.forEach(function (c) {
      if (out.length >= EJEMPLOS) return;
      var n = cands.filter(function (x) { return libre(x) && categoriasDe(x).indexOf(c.id) >= 0; }).sort(rango)[0];
      if (n) suma(n);
    });
    cands.slice().sort(rango).forEach(function (x) { if (out.length < EJEMPLOS && libre(x) && categoriasDe(x).length) suma(x); });
    return out;
  }
  function leerEjemplos(ids) {
    var elegidos = (BV.ejemplos || []).filter(function (n) { return ids.indexOf(n.id) >= 0; });
    var cuenta = {}, dichos = {}, fuentes = [];
    elegidos.forEach(function (n) {
      categoriasDe(n).forEach(function (c) { cuenta[c] = (cuenta[c] || 0) + 1; if (!dichos[c]) dichos[c] = n.titulo; });
      if (n.fuente && fuentes.indexOf(n.fuente) < 0) fuentes.push(n.fuente);
    });
    var cats = Object.keys(cuenta).sort(function (a, b) { return cuenta[b] - cuenta[a]; }).slice(0, MAX_CATS);
    return { cats: cats, dichos: dichos, fuentes: fuentes, ejemplos: elegidos.map(function (n) { return n.titulo; }) };
  }

  // ----------------------------------------------------------------------
  // La ventana: un solo paso.
  // ----------------------------------------------------------------------
  var BV = null;
  function abrirBienvenida() {
    if (!VERSION) return;
    var mio = PERFIL && PERFIL.v === VERSION ? PERFIL : null;
    BV = { v: VERSION, elegidos: mio && mio.elegidos ? mio.elegidos.slice() : [], ejemplos: null, error: "" };
    var caja = document.getElementById("bienvenida");
    if (!caja) {
      caja = document.createElement("div");
      caja.id = "bienvenida";
      caja.className = "bienvenida";
      caja.setAttribute("role", "dialog");
      caja.setAttribute("aria-modal", "true");
      caja.setAttribute("aria-labelledby", "bv-t");
      document.body.appendChild(caja);
      caja.addEventListener("click", clicBienvenida);
      document.addEventListener("keydown", function (ev) {
        if (ev.key === "Escape" && BV) cerrarBienvenida(false);
      });
    }
    document.body.classList.add("con-dialogo");
    pintarBienvenida();
  }
  function pintarBienvenida() {
    var caja = document.getElementById("bienvenida");
    var h = '<div class="bv-panel ancho" tabindex="-1">';
    {
      if (!BV.ejemplos) BV.ejemplos = ejemplos();
      var n = BV.elegidos.length;
      h += '<h2 id="bv-t">' + L("¿Cuáles te hubiera gustado leer?", "Which ones would you have read?") + "</h2>" +
        '<p class="bv-sub">' + L("Son noticias de estos días. Tocá tres o más.", "These are from the last few days. Tap three or more.") + "</p>" +
        (BV.ejemplos ? '<div class="bv-ejemplos">' + BV.ejemplos.map(function (x) {
          var on = BV.elegidos.indexOf(x.id) >= 0;
          return '<button type="button" class="bv-ej" data-ej="' + esc(x.id) + '" aria-pressed="' + on + '">' + imagen(x.imagen) +
            "<b>" + esc(corto(tit(x), 110)) + "</b><span>" + esc(x.ed ? L("Redacción news_405", "news_405 newsroom") : x.fuente) + "</span></button>";
        }).join("") + "</div>" : '<div class="cargando">' + L("Buscando ejemplos…", "Finding examples…") + "</div>") +
        '<div class="bv-pie"><span class="bv-cuenta">' + n + L(" elegidas", " picked") + "</span>" +
        '<button type="button" class="bv-sec" data-bv="cerrar">' + L("Ahora no", "Not now") + "</button>" +
        '<button type="button" class="bv-ok" data-bv="listo"' + (n < MINIMO ? " disabled" : "") + ">" + L("Armar mi recorte", "Build my cut") + "</button></div>";
    }
    caja.innerHTML = h + "</div>";
    if (!caja.contains(document.activeElement) || document.activeElement === document.body) caja.querySelector(".bv-panel").focus({ preventScroll: true });
  }
  function clicBienvenida(ev) {
    var b = ev.target.closest("button");
    if (!b) { if (ev.target === ev.currentTarget) cerrarBienvenida(false); return; }
    if (b.dataset.ej) {
      var i = BV.elegidos.indexOf(b.dataset.ej);
      if (i >= 0) BV.elegidos.splice(i, 1); else BV.elegidos.push(b.dataset.ej);
      b.setAttribute("aria-pressed", String(i < 0));
      var cuenta = document.querySelector(".bv-cuenta"), ok = document.querySelector('[data-bv="listo"]');
      if (cuenta) cuenta.textContent = BV.elegidos.length + L(" elegidas", " picked");
      if (ok) ok.disabled = BV.elegidos.length < MINIMO;
    } else if (b.dataset.bv === "listo") {
      var e = leerEjemplos(BV.elegidos);
      guardarPerfil({ v: 1, elegidos: BV.elegidos.slice(), cats: e.cats, dichos: e.dichos, fuentes: e.fuentes, ejemplos: e.ejemplos, lugares: [] });
      cerrarBienvenida(true);
    } else if (b.dataset.bv === "cerrar") {
      try { sessionStorage.setItem("news405-ahora-no", String(VERSION)); } catch (e) {}
      cerrarBienvenida(false);
    }
  }
  function cerrarBienvenida(guardado) {
    BV = null;
    var caja = document.getElementById("bienvenida");
    if (caja) caja.innerHTML = "";
    document.body.classList.remove("con-dialogo");
    if (guardado) { if (location.hash && location.hash !== "#/") location.hash = "#/"; else pintar(true); }
  }

  function rutaActual() {
    var h = location.hash.replace(/^#/, "") || "/";
    var partes = h.split("?");
    var p = partes[0].split("/").filter(Boolean);
    var q = new URLSearchParams(partes[1] || "");
    return { vista: p[0] || "hoy", id: p[1] ? decodeURIComponent(p[1]) : null, tema: q.get("tema"), ciudad: q.get("ciudad"), hilo: q.get("hilo"), mas: q.get("mas") === "1", ver: q.get("ver"), general: q.get("modo") === "general", q: q.get("q") || "", p: HORAS[q.get("p")] ? q.get("p") : "hoy" };
  }

  var VISTAS = {
    hoy: vistaHoy, n: vistaNota, cruces: vistaCruces, c: vistaCruce,
    edicion: vistaEdicion, e: vistaNotaEdicion, fuentes: vistaFuentes
  };
  var SECCION = { hoy: "hoy", n: "hoy", cruces: "cruces", c: "cruces", edicion: "edicion", e: "edicion", fuentes: "fuentes" };

  function pintar(subir) {
    var r = rutaActual();
    var campo = document.getElementById("bq");
    campo.placeholder = L("Buscar", "Search");
    campo.setAttribute("aria-label", L("Buscar una noticia", "Search the stories"));
    // Cambiar entre hoy, la semana y el mes cambia el radar; si todavía no llegó, se pide.
    if (r.vista === "hoy" && r.p !== PERIODO) {
      PERIODO = r.p;
      if (RS[PERIODO]) { usar(RS[PERIODO]); listo(); }
      else { R = null; mostrarCarga(); if (!PIDIENDO[PERIODO]) cargar(PERIODO); }
    }
    var vista = VISTAS[r.vista] || vistaHoy;
    if (["hoy", "cruces", "edicion", "fuentes"].indexOf(r.vista) >= 0) ultimaLista = location.hash || "#/";
    document.querySelectorAll("#nav a[data-ruta]").forEach(function (a) {
      if (a.dataset.ruta === SECCION[r.vista]) a.setAttribute("aria-current", "page");
      else a.removeAttribute("aria-current");
    });
    $vista.innerHTML = vista(r);
    // La entrada en cascada solo cuando cambia la vista, no cuando se refrescan los datos.
    var firma = r.vista + "|" + r.id + "|" + r.tema + "|" + r.ciudad + "|" + r.hilo + "|" + r.p + "|" + r.ver + "|" + !!R;
    if (firma !== ultimaFirma) {
      ultimaFirma = firma;
      $vista.classList.remove("entra"); void $vista.offsetWidth; $vista.classList.add("entra");
      var i = 0;
      Array.prototype.forEach.call($vista.querySelectorAll(":scope>*, .grilla>*, .filas>*"), function (el) { el.style.setProperty("--i", Math.min(i++, 14)); });
    } else $vista.classList.remove("entra");
    globo.mostrar(r);
    if (subir) window.scrollTo(0, movil && r.vista.length === 1 ? $vista.offsetTop - 52 : 0);
  }
  var ultimaFirma = "";
  window.addEventListener("hashchange", function () { pintar(true); });

  function volver() {
    return '<a class="volver" href="' + esc(ultimaLista) + '">&larr; ' + L("Volver", "Back") + "</a>";
  }
  function esperando() {
    return '<div class="cargando">' + (PERIODO !== "hoy"
      ? L("Leyendo lo curado de " + (PERIODO === "mes" ? "los últimos treinta días" : "los últimos siete días") + "…", "Reading the curated stories of the last " + (PERIODO === "mes" ? "thirty" : "seven") + " days…")
      : L("Leyendo las fuentes del día. La primera lectura tarda unos segundos…", "Reading today's sources. The first read takes a few seconds…")) + "</div>";
  }

  // ======================================================================
  // 3. vistas
  // ======================================================================

  // ---------- Hoy: la portada ----------
  // El titular de la portada. Provisorio: hay una lista de alternativas para que elija el equipo.
  function titular(per) {
    return per === "mes" ? L("El recorte del mes.", "This month's cut.")
      : per === "semana" ? L("El recorte de la semana.", "This week's cut.")
      : L("El recorte de hoy.", "Today's cut.");
  }

  // ¿La edición ya cuenta esta nota? Sí, si cita su link o el de alguna nota de su mismo cruce.
  var URLS_EDICION = {};
  ED.forEach(function (e) { e.fuentes.forEach(function (f) { URLS_EDICION[f.url] = 1; }); });
  function enEdicion(n) {
    if (URLS_EDICION[n.url]) return true;
    var c = n.cruce && CRUCE[n.cruce];
    if (c && c.items.some(function (it) { return URLS_EDICION[it.url]; })) return true;
    // Otro medio con la misma noticia (Variety sobre la demanda del Times): tres palabras largas en
    // común con los títulos de las fuentes de una nota de la edición.
    var p = palabras(n.titulo);
    return PALABRAS_EDICION.some(function (q) { return p.filter(function (w) { return q[w]; }).length >= 3; });
  }
  function palabras(t) { return (t || "").toLowerCase().match(/[a-záéíóúñü0-9]{5,}/g) || []; }
  var PALABRAS_EDICION = ED.map(function (e) {
    var q = {};
    e.fuentes.forEach(function (f) { palabras(f.titulo).forEach(function (w) { q[w] = 1; }); });
    return q;
  });

  // Las notas de la redacción (la edición) van en el mismo formato que las del recorte: abren la
  // nota completa, con el resumen, los hechos y las fuentes contrastadas.
  // Las notas de la redacción van en el período en que salieron: en hoy, las de las últimas 48 horas;
  // en la semana y el mes, las de esos días. La fecha es el día de Buenos Aires: cuenta hasta que termina.
  function edsDe(per) {
    var ms = HORAS[per] * 3600000;
    return ED.filter(function (e) {
      var f = String(e.fecha || ""), t = Date.parse(f.length <= 10 ? f + "T23:59:59-03:00" : f);
      return isNaN(t) ? per === "hoy" : Date.now() - t <= ms;
    });
  }
  function deEdicion(e) {
    return { ed: true, breve: e.k === "breve", al_final: e.k === "breve", id: e.id, titulo: e.titulo[lang()] || e.titulo.es, resumen: e.resumen ? e.resumen[lang()] || e.resumen.es : "",
      imagen: imagenDeEdicion(e), lugar: e.lugar, kicker: e.kicker, fecha: e.fecha, hechos: e.hechos.length, nf: e.fuentes.length };
  }
  function enRecorte(n) { return n.portada; }
  // Lo curado (recorte y ampliada): es lo que cuentan el globo y las ciudades. Lo demás se leyó pero no pasó.
  function curadas() { return R ? R.notas.filter(enAmpliada) : []; }
  function enAmpliada(n) { return n.portada || n.ampliada; }

  // ---------- hilos: noticias distintas conectadas entre sí (ver agent/lib/hilos.ts) ----------
  // Un hilo existe si al menos dos noticias distintas del período lo tocan. La misma noticia en otro
  // medio (un cruce) no cuenta dos veces. Un hilo que toca casi todo no es un hilo: se descarta.
  var HILOS_DEF = (D.hilos || []).map(function (h) { return { id: h.id, es: h.es, en: h.en, rx: new RegExp(h.re, "i"), bajada: h.bajada }; });
  var VER_HILOS = false;
  try { VER_HILOS = sessionStorage.getItem("news405-hilos") === "1"; } catch (e) {}
  function notasDelPeriodo() {
    var eds = edsDe(PERIODO).map(deEdicion);
    return eds.concat(curadas().filter(function (n) { return !(eds.length && enEdicion(n)); }));
  }
  var _hilos = { R: undefined, per: "", lang: "", val: [] };
  // Un hilo arranca en lo curado (al menos dos noticias del recorte o la ampliada, o una y dos más
  // del período) y suma las otras noticias del período que lo tocan, sin las descartadas: así se ve
  // la historia entera, no solo lo que entró a portada. Cada historia (cruce) cuenta una vez.
  function hilosActuales() {
    if (_hilos.R === R && _hilos.per === PERIODO && _hilos.lang === lang()) return _hilos.val;
    var notas = notasDelPeriodo(), ids = {}, out = [];
    notas.forEach(function (n) { ids[n.id] = 1; });
    // De afuera del recorte, solo hechos (no color, no pronósticos) que pasaron un mínimo.
    var resto = R ? R.notas.filter(function (n) { return !ids[n.id] && n.clase === "noticia" && n.puntaje >= 2; }).sort(function (a, b) { return b.puntaje - a.puntaje; }) : [];
    HILOS_DEF.forEach(function (h) {
      var toca = function (n) { return h.rx.test(n.titulo + " " + (n.kicker || "") + (h.bajada ? " " + (n.resumen || "") : "")); };
      var historias = {}, curadas = [], otras = [];
      var sumar = function (n, a) { var c = n.cruce || n.id; if (historias[c] || !toca(n)) return; historias[c] = 1; a.push(n); };
      notas.forEach(function (n) { sumar(n, curadas); });
      if (!curadas.length || (notas.length > 10 && curadas.length > notas.length * 0.4)) return;
      resto.forEach(function (n) { if (otras.length < 4) sumar(n, otras); });
      if (curadas.length < 2 && curadas.length + otras.length < 3) return;
      curadas.sort(function (a, b) { return (b.ed ? 99 : b.puntaje) - (a.ed ? 99 : a.puntaje); });
      out.push(armarHilo(h.id, L(h.es, h.en), curadas.concat(otras).slice(0, 10), curadas.length));
    });
    // Los hilos que encontró el conector (Haiku): sus notas por url, si están en el período. Si todas sus
    // notas ya están juntas en un hilo fijo, no se repite.
    var porId = {};
    notas.forEach(function (n) { porId[n.id] = n; });
    ((R && R.hilos_ia) || []).forEach(function (h) {
      var mias = [], vistos = {};
      h.urls.forEach(function (u) { var n = porId[idDeUrl(u)]; if (n && !vistos[n.cruce || n.id]) { vistos[n.cruce || n.id] = 1; mias.push(n); } });
      if (mias.length < 2) return;
      if (out.some(function (o) { return mias.every(function (n) { return o.notas.some(function (x) { return x.id === n.id; }); }); })) return;
      out.push(armarHilo(h.id, L(h.es, h.en), mias, mias.length));
    });
    out.sort(function (a, b) { return b.curadas - a.curadas || b.notas.length - a.notas.length; });
    _hilos = { R: R, per: PERIODO, lang: lang(), val: out.slice(0, 24) };
    return _hilos.val;
  }
  // Un hilo con sus ciudades, en el orden en que pasaron las noticias: el globo las une una tras otra.
  function armarHilo(id, nombre, mias, cuantas) {
    var porCiudad = {}, ciudades = [], recorrido = [];
    mias.slice().sort(function (a, b) { return Date.parse(a.fecha || 0) - Date.parse(b.fecha || 0); }).forEach(function (n) {
      if (!n.lugar) return;
      var k = n.lugar.ciudad;
      if (!porCiudad[k]) { porCiudad[k] = { lugar: n.lugar, n: 0 }; ciudades.push(porCiudad[k]); }
      porCiudad[k].n++;
      if (!recorrido.length || recorrido[recorrido.length - 1].ciudad !== k) recorrido.push(n.lugar);
    });
    return { id: id, nombre: nombre, notas: mias, curadas: cuantas, ciudades: ciudades.slice().sort(function (a, b) { return b.n - a.n; }), recorrido: recorrido };
  }
  function hilosDeNota(n) {
    return hilosActuales().filter(function (h) { return h.notas.some(function (x) { return x.id === n.id; }); });
  }
  function cerrarHilo() { location.hash = "#/" + (PERIODO !== "hoy" ? "?p=" + PERIODO : ""); }
  document.addEventListener("keydown", function (ev) { if (ev.key === "Escape" && rutaActual().hilo) cerrarHilo(); });
  function hrefHilo(id) { return "#/?" + (PERIODO !== "hoy" ? "p=" + PERIODO + "&" : "") + "hilo=" + encodeURIComponent(id); }
  function ciudadesTexto(h) {
    var c = h.ciudades.map(function (x) { return esc(tr(x.lugar.ciudad)); });
    if (!c.length) return "";
    if (c.length === 1) return L(", todas en ", ", all in ") + "<b>" + c[0] + "</b>";
    return L(" en ", " across ") + "<b>" + c.slice(0, -1).join("</b>, <b>") + "</b>" + L(" y ", " and ") + "<b>" + c[c.length - 1] + "</b>";
  }
  function cabezaHilo(h) {
    return '<div class="hilo-cab"><p><span class="hilo-ico" aria-hidden="true"></span>' + L("Hilo", "Thread") + " · <b>" + esc(h.nombre) + "</b>: " +
      '<span class="n">' + h.notas.length + "</span>" + L(" noticias conectadas", " connected stories") + ciudadesTexto(h) + ".</p>" +
      '<a class="ir sec" href="#/' + (PERIODO !== "hoy" ? "?p=" + PERIODO : "") + '">' + L("Cerrar el hilo", "Close thread") + "</a></div>";
  }
  // El texto de un hilo: el que escribió el agente de los hilos (título y artículo) o, si todavía no
  // hay, uno armado con la primera frase de cada noticia, en orden. Pasó esto, esto y esto.
  function escritoHilo(h) {
    var w = R && R.hilos_escritos && R.hilos_escritos[h.id];
    return w ? (w[lang()] || w.es) : null;
  }
  // Solo con texto en el idioma del lector: lo editado, la bajada del titulero o, en una nota de la
  // edición, su resumen. Una nota sin nada de eso no entra al texto del hilo (sí a la lista de abajo).
  function primeraFrase(n) {
    var e = EDI(n);
    if (!e && !n.ed && !(TIT(n) && TIT(n).bajada)) return "";
    var t = e ? e.brief[0] : TIT(n) && TIT(n).bajada ? TIT(n).bajada : String(n.abstract || n.resumen || "").split(/\n\n/)[0];
    if (/\d+ puntos, \d+ comentarios|https?:\/\//.test(t)) t = "";
    var f = t.split(/(?<=[.!?])\s+(?=[A-Z0-9“"¿¡ÁÉÍÓÚÑ])/)[0] || tit(n);
    return f.length > 240 ? f.slice(0, 237).replace(/\s+\S*$/, "") + "…" : f;
  }
  function parrafosHilo(h) {
    var w = escritoHilo(h);
    if (w) return w.parrafos;
    var orden = h.notas.filter(function (n) { return primeraFrase(n); }).sort(function (a, b) { return Date.parse(a.fecha || 0) - Date.parse(b.fecha || 0); });
    if (!orden.length) return [];
    var cuantos = Math.min(5, Math.max(1, Math.ceil(orden.length / 2))), por = Math.ceil(orden.length / cuantos), out = [];
    for (var i = 0; i < orden.length; i += por) out.push(orden.slice(i, i + por).map(function (n) {
      return (n.ed ? L("Redacción news_405", "news_405 newsroom") : n.fuente) + ": " + primeraFrase(n);
    }).join(" "));
    return out;
  }
  function articuloHilo(h) {
    var w = escritoHilo(h);
    return '<article class="hilo-art"><p class="hilo-kicker"><span class="hilo-ico" aria-hidden="true"></span>' + L("Hilo", "Thread") + " · " + esc(h.nombre) + " · " +
      '<span class="n">' + h.notas.length + "</span>" + L(" noticias conectadas", " connected stories") + ciudadesTexto(h) + "</p>" +
      "<h2>" + esc(w ? w.titulo : h.nombre) + "</h2>" +
      parrafosHilo(h).map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("") +
      '<p class="atrib">' + (w ? L("Lo escribió el agente de los hilos con las notas de abajo. Solo hechos.", "Written by the threads agent from the stories below. Facts only.")
        : L("Armado con la primera frase de cada noticia, en el orden en que pasaron.", "Built from the first sentence of each story, in the order they happened.")) + "</p>" +
      '<div class="hilo-pie"><span>' + L("Para profundizar, cada noticia abajo.", "To go deeper, each story below.") + "</span>" +
      '<a class="ir sec" href="' + hrefHilos() + '">' + L("Todos los hilos", "All threads") + "</a></div></article>";
  }
  function hrefHilos() { return "#/?" + (PERIODO !== "hoy" ? "p=" + PERIODO + "&" : "") + "tema=hilos"; }
  function listaHilos() {
    var hs = hilosActuales();
    if (!hs.length) return '<div class="vacio">' + L("No hay noticias conectadas en este período. Probá en la semana o el mes.", "No connected stories in this period. Try the week or the month.") + "</div>";
    return '<div class="hilos-lista">' + hs.map(function (h) {
      var w = escritoHilo(h);
      var bajada = w ? w.parrafos[0] : h.notas.slice(0, 3).map(function (n) { return tit(n); }).join(" · ");
      return '<a class="hilo-tarjeta" href="' + hrefHilo(h.id) + '"><span class="hilo-kicker"><span class="hilo-ico" aria-hidden="true"></span>' + esc(h.nombre) + "</span>" +
        "<b>" + esc(w ? w.titulo : h.nombre) + "</b><p>" + esc(bajada.length > 260 ? bajada.slice(0, 257).replace(/\s+\S*$/, "") + "…" : bajada) + "</p>" +
        "<small>" + h.notas.length + L(" noticias", " stories") + (h.ciudades.length ? " · " + h.ciudades.slice(0, 4).map(function (c) { return esc(tr(c.lugar.ciudad)); }).join(", ") : "") + "</small></a>";
    }).join("") + "</div>";
  }
  // Al pie de cada nota: con qué otras noticias del período está conectada, hilo por hilo.
  function conexiones(n) {
    var hs = R ? hilosDeNota(n) : [];
    if (!hs.length) return "";
    return "<h2>" + L("Conexiones", "Connections") + '</h2><p class="nota-h">' + L("Otras noticias del período conectadas con esta. Cada hilo abre la historia completa.", "Other stories from this period connected to this one. Each thread opens the full story.") + '</p><div class="conexiones">' + hs.slice(0, 4).map(function (h) {
      var otras = h.notas.filter(function (x) { return x.id !== n.id; }).slice(0, 4);
      return '<div class="conexion"><a class="hilo-nombre" href="' + hrefHilo(h.id) + '"><span class="hilo-ico" aria-hidden="true"></span>' + esc(h.nombre) +
        "<small>" + h.notas.length + L(" noticias", " stories") + "</small></a>" +
        otras.map(function (x) {
          return '<a class="otra" href="' + hrefNota(x) + '"><span>' + esc(tit(x)) + "</span><small>" + esc(x.ed ? L("Redacción news_405", "news_405 newsroom") : x.fuente) + (x.lugar ? " · " + esc(x.lugar.ciudad) : "") + "</small></a>";
        }).join("") + "</div>";
    }).join("") + "</div>";
  }

  function vistaHoy(r) {
    var amp = r.ver === "ampliada", semana = r.p !== "hoy";
    var eds = !r.tema && !r.ciudad && !r.hilo ? edsDe(r.p).map(deEdicion) : [];
    var intro = L("Noticias curadas de diseño, startups, arte y cultura, ordenadas por relevancia: primero lo que mueve a todo el oficio, después lo que lanzan estudios e independientes. Solo hechos.",
      "Curated news on design, startups, art and culture, ranked by relevance: first what moves the whole craft, then what studios and independent makers launch. Facts only.");
    // La edición viene en la página; el radar tarda unos segundos. Mientras tanto se lee la edición.
    if (!R) {
      var h0 = '<section class="bloque"><h1 class="titular">' + titular(r.p) + '</h1><p class="bajada">' + intro + "</p></section>";
      if (D.prueba && eds.length) h0 += avisoPrueba();
      return h0 + (eds.length ? listaNotas(eds) : "") + esperando();
    }
    var recorte = R.notas.filter(enRecorte), ampliada = R.notas.filter(enAmpliada);
    var base = amp ? ampliada : recorte;
    // Para vos: con temas elegidos, el recorte (sin filtro, sin ampliada) se arma con ellos.
    var propio = perfilActivo() && !amp && !r.tema && !r.ciudad && !r.hilo && !r.general;
    var hilo = r.hilo ? hilosActuales().filter(function (x) { return x.id === r.hilo; })[0] : null;
    var mio = propio ? recortePropio(edsDe(r.p).map(deEdicion)) : null;
    if (!propio) R.notas.forEach(function (n) { n._por = null; });
    var cuenta = {};
    base.forEach(function (n) { cuenta[n.tema] = (cuenta[n.tema] || 0) + 1; });

    // Sin filtro, arriba van las notas de la redacción: lo que ellas ya cuentan no se repite abajo.
    var lista = r.hilo ? (hilo ? hilo.notas : []) : propio ? mio : r.ciudad
      ? curadas().filter(function (n) { return n.lugar && n.lugar.ciudad === r.ciudad; })
      : r.tema && r.tema !== "hilos"
        ? base.filter(function (n) { return n.tema === r.tema; })
        : eds.filter(function (e) { return !e.breve; })
          .concat(base.filter(function (n) { return !(eds.length && enEdicion(n)); }))
          .concat(eds.filter(function (e) { return e.breve; }));  // las breves, poco texto: al final

    var h = '<section class="bloque"><h1 class="titular">' + titular(r.p) + "</h1>" +
      '<p class="bajada">' + intro + " " + L(
        (r.p === "mes" ? "En los últimos treinta días leímos " : semana ? "En los últimos siete días leímos " : "Hoy leímos ") + R.fuentes.length + " fuentes, entre medios, cuentas oficiales y X: de <span class=\"n\">" + R.notas.length + "</span> noticias, el recorte se queda con <span class=\"n\">" + recorte.length + "</span> y la curaduría ampliada con <span class=\"n\">" + ampliada.length + "</span>. <a class=\"sub\" href=\"#/fuentes\">Ver el criterio</a>.",
        (r.p === "mes" ? "Over the last thirty days we read " : semana ? "Over the last seven days we read " : "Today we read ") + R.fuentes.length + " sources, outlets, official accounts and X: out of <span class=\"n\">" + R.notas.length + "</span> stories, the cut keeps <span class=\"n\">" + recorte.length + "</span> and the extended selection <span class=\"n\">" + ampliada.length + "</span>. <a class=\"sub\" href=\"#/fuentes\">See the criteria</a>."
      ) + " " + L("Actualizado ", "Updated ") + hace(R.generado) + ".</p></section>";

    if (propio) h += cabezaPropia(mio);
    var q = function (tema, ver, per, gen) {
      var p = [];
      var pp = per === undefined ? r.p : per;
      if (pp !== "hoy") p.push("p=" + pp);
      if (gen === undefined ? r.general : gen) p.push("modo=general");
      if (tema) p.push("tema=" + encodeURIComponent(tema));
      if (ver) p.push("ver=" + ver);
      return "#/" + (p.length ? "?" + p.join("&") : "");
    };
    h += '<div class="temas" role="toolbar" aria-label="' + L("Recorte y temas", "Cut and topics") + '">' +
      '<span class="nivel">' +
      '<a href="' + q(r.tema, amp ? "ampliada" : "", "hoy") + '" aria-pressed="' + (r.p === "hoy") + '">' + L("Hoy", "Today") + "</a>" +
      '<a href="' + q(r.tema, amp ? "ampliada" : "", "semana") + '" aria-pressed="' + (r.p === "semana") + '">' + L("Semana", "Week") + "</a>" +
      '<a href="' + q(r.tema, amp ? "ampliada" : "", "mes") + '" aria-pressed="' + (r.p === "mes") + '">' + L("Mes", "Month") + "</a></span>" +
      '<span class="nivel">' +
      '<a href="' + q(r.tema, "") + '" aria-pressed="' + !amp + '">' + L("Recorte", "The cut") + "<sup>" + recorte.length + "</sup></a>" +
      // Un segundo clic en un filtro prendido lo saca (Ampliada vuelve al recorte; un tema, a Todo).
      '<a href="' + q(r.tema, amp ? "" : "ampliada") + '" aria-pressed="' + amp + '">' + L("Ampliada", "Extended") + "<sup>" + ampliada.length + "</sup></a></span>" +
      (perfilActivo() ? '<a href="' + q("", "", undefined, false) + '" aria-pressed="' + propio + '">' + L("Para vos", "For you") + "<sup>" + (mio ? mio.length : "") + "</sup></a>" : "") +
      '<a href="' + q("", amp ? "ampliada" : "", undefined, true) + '" aria-pressed="' + (!propio && !r.tema && !r.ciudad && !r.hilo) + '">' + (perfilActivo() ? L("General", "General") : L("Todo", "All")) + "</a>" +
      ORDEN_TEMAS.map(function (t) {
        return '<a href="' + q(r.tema === t ? "" : t, amp ? "ampliada" : "") + '" aria-pressed="' + (r.tema === t) + '">' + nombreTema(t) + "<sup>" + (cuenta[t] || 0) + "</sup></a>";
      }).join("") +
      // Hilos va aparte y marcado distinto: no es un tema, son las noticias conectadas entre sí.
      '<a class="tema-hilos" href="' + (r.tema === "hilos" || r.hilo ? q("", "") : q("hilos", "")) + '" aria-pressed="' + (r.tema === "hilos" || !!r.hilo) + '"><span class="hilo-ico" aria-hidden="true"></span>' + L("Hilos", "Threads") + "<sup>" + hilosActuales().length + "</sup></a>" +
      (r.ciudad ? '<a class="chip" href="#/">' + esc(r.ciudad) + " &times;</a>" : "") + "</div>";

    if (r.tema === "hilos" && !r.hilo) return h + listaHilos();
    if (r.hilo) {
      if (!hilo) return h + '<div class="vacio">' + L("Ese hilo no aparece en este período. ", "That thread is not in this period. ") + '<a href="#/?p=mes">' + L("Probá en el mes", "Try the month") + "</a></div>";
      h += articuloHilo(hilo);
    }
    if (D.prueba && eds.length) h += avisoPrueba();
    if (!lista.length) return h + '<div class="vacio">' + L("Nada en el recorte para este tema ahora.", "Nothing in the cut for this topic right now.") + "</div>";
    // La ampliada muestra hasta 40; el resto, con "Ver todas" (los hilos usan todas igual).
    var cortada = amp && !r.mas && !r.hilo && lista.length > 40;
    h += listaNotas(cortada ? lista.slice(0, 40) : lista);
    if (cortada) h += '<div class="ver-mas"><a class="ir sec" href="' + esc(location.hash) + '&amp;mas=1">' + L("Ver las " + lista.length + " de la ampliada", "See all " + lista.length + " in the extended selection") + "</a></div>";
    return h;
  }

  // La primera va grande; después, las que tienen imagen en grilla; el resto en lista.
  function listaNotas(lista) {
    // Lo de poco texto (y las breves) va al final de todo, después de la grilla y de las filas.
    var finales = lista.slice(1).filter(function (n) { return n.al_final; });
    var lead = lista[0], resto = lista.slice(1).filter(function (n) { return !n.al_final; });
    var grilla = resto.filter(function (n) { return n.imagen; }).slice(0, 10);
    if (grilla.length % 2) grilla.pop(); // la grilla va de a dos: sin huecos
    var filas = resto.filter(function (n) { return grilla.indexOf(n) < 0; }).concat(finales);
    var h = notaLead(lead);
    if (grilla.length) h += '<div class="grilla">' + grilla.map(notaCard).join("") + "</div>";
    if (filas.length) h += '<div class="lista">' + filas.map(notaFila).join("") + "</div>";
    return h;
  }

  function hrefNota(n) { return n.ed ? "#/e/" + encodeURIComponent(n.id) : "#/n/" + n.id; }
  function pieNota(n) {
    return n.ed
      ? '<span class="conf oficial">' + L("Verificada: ", "Checked: ") + n.hechos + L(" hechos, ", " facts, ") + n.nf + L(" fuentes", " sources") + "</span>"
      : etiquetaConf(n);
  }

  function metaNota(n) {
    if (n.ed) return '<div class="meta"><span class="ed">' + esc(tr(n.kicker)) + "</span>" + (n.lugar ? "<span>" + esc(tr(n.lugar.ciudad)) + "</span>" : "") +
      '<span class="f">' + L("Redacción news_405", "news_405 newsroom") + "</span>" + etiquetaPor(n) + hiloTag(n) + "</div>";
    return '<div class="meta"><span>' + nombreTema(n.tema) + "</span>" + (n.under ? '<span class="under">under</span>' : "") +
      (n.lugar ? "<span>" + esc(tr(n.lugar.ciudad)) + "</span>" : "") +
      '<span class="f">' + esc(n.fuente) + "</span><span>" + hace(n.fecha) + "</span>" + etiquetaPor(n) + hiloTag(n) + "</div>";
  }
  function hiloTag(n) {
    var hs = R ? hilosDeNota(n) : [];
    return hs.length ? '<span class="hilo-tag"><span class="hilo-ico" aria-hidden="true"></span>' + esc(hs[0].nombre) + (hs.length > 1 ? " +" + (hs.length - 1) : "") + "</span>" : "";
  }
  function atrCiudad(n) { return n.lugar ? ' data-ciudad="' + esc(n.lugar.ciudad) + '"' : ""; }

  function notaLead(n) {
    return '<a class="lead" href="' + hrefNota(n) + '"' + atrCiudad(n) + ">" + imagen(n.imagen) +
      "<div>" + metaNota(n) + "<h2>" + esc(tit(n)) + "</h2>" + (bajadaDe(n) ? "<p>" + esc(bajadaDe(n)) + "</p>" : "") +
      '<div class="pie">' + pieNota(n) + "</div></div></a>";
  }
  function notaCard(n) {
    return '<a class="card" href="' + hrefNota(n) + '"' + atrCiudad(n) + ">" + imagen(n.imagen) + metaNota(n) +
      "<h3>" + esc(tit(n)) + '</h3><div class="pie">' + pieNota(n) + "</div></a>";
  }
  function notaFila(n) {
    return '<a class="fila' + (n.imagen ? "" : " sin-img") + '" href="' + hrefNota(n) + '"' + atrCiudad(n) + "><div>" + metaNota(n) +
      "<h3>" + esc(tit(n)) + "</h3>" + pieNota(n) + "</div>" + imagen(n.imagen) + "</a>";
  }

  // ---------- buscar: en la cabecera, sin salir de la página. Busca por título, fuente, empresa o ciudad
  // en todo lo que ya se leyó (hoy, la semana y el mes) y muestra las notas en una lista chica abajo.
  function sinTildes(s) { return String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function buscarNotas(q) {
    var palabras = sinTildes(q).split(/\s+/).filter(function (w) { return w.length >= 2; });
    if (!palabras.length) return [];
    var vistas = {}, pool = ED.map(deEdicion);
    pool.forEach(function (n) { vistas[n.id] = 1; });
    [RS.hoy, RS.semana, RS.mes].forEach(function (x) {
      if (x) x.notas.forEach(function (n) { if (!vistas[n.id] && n.clase !== "color") { vistas[n.id] = 1; pool.push(n); } });
    });
    var rango = function (n) { return n.ed ? 3 : n.portada ? 2 : n.ampliada ? 1 : 0; };
    return pool.filter(function (n) {
      var t = sinTildes([n.titulo, n.editada ? n.editada.es.titulo + " " + n.editada.en.titulo : "", n.titular ? n.titular.es.titulo + " " + n.titular.en.titulo : "", n.fuente, n.kicker, n.lugar && n.lugar.ciudad].join(" "));
      return palabras.every(function (w) { return t.indexOf(w) >= 0; });
    }).sort(function (a, b) { return rango(b) - rango(a) || String(b.fecha || "").localeCompare(String(a.fecha || "")); });
  }
  var $bq = document.getElementById("bq"), $bres = document.getElementById("bres"), bSel = -1;
  function filaBusqueda(n) {
    return '<a class="bres-fila" role="option" href="' + hrefNota(n) + '"><b>' + esc(tit(n)) + "</b><small>" +
      esc(n.ed ? L("Redacción news_405", "news_405 newsroom") : n.fuente.replace(/^X /, "")) + (n.fecha ? " · " + esc(hace(n.fecha)) : "") + "</small></a>";
  }
  function pintarBusqueda() {
    var q = $bq.value;
    bSel = -1;
    if (sinTildes(q).trim().length < 2) { $bres.hidden = true; $bres.innerHTML = ""; return; }
    var res = buscarNotas(q);
    $bres.innerHTML = res.length
      ? res.slice(0, 8).map(filaBusqueda).join("") + (res.length > 8 ? '<p class="bres-mas">' + L("Y " + (res.length - 8) + " más. Sumá otra palabra para afinar.", "And " + (res.length - 8) + " more. Add a word to narrow it.") + "</p>" : "")
      : '<p class="bres-mas">' + L("Nada con eso. Probá con una empresa o una ciudad.", "Nothing matches. Try a company or a city.") + "</p>";
    $bres.hidden = false;
  }
  function cerrarBusqueda() { $bres.hidden = true; bSel = -1; }
  $bq.addEventListener("input", pintarBusqueda);
  $bq.addEventListener("focus", function () { if ($bq.value) pintarBusqueda(); });
  $bq.addEventListener("keydown", function (ev) {
    var filas = $bres.querySelectorAll(".bres-fila");
    if (ev.key === "Escape") { cerrarBusqueda(); $bq.blur(); return; }
    if ((ev.key === "ArrowDown" || ev.key === "ArrowUp") && filas.length) {
      ev.preventDefault();
      bSel = (bSel + (ev.key === "ArrowDown" ? 1 : -1) + filas.length) % filas.length;
      filas.forEach(function (f, i) { f.classList.toggle("sel", i === bSel); });
      return;
    }
    if (ev.key === "Enter" && filas.length) { location.hash = filas[bSel >= 0 ? bSel : 0].getAttribute("href"); cerrarBusqueda(); $bq.blur(); }
  });
  $bres.addEventListener("click", function (ev) { if (ev.target.closest(".bres-fila")) { cerrarBusqueda(); $bq.blur(); } });
  document.addEventListener("pointerdown", function (ev) { if (!ev.target.closest("#buscar")) cerrarBusqueda(); });
  document.addEventListener("keydown", function (ev) {
    var t = ev.target, escribe = t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable);
    if (ev.key === "/" && !escribe && !ev.metaKey && !ev.ctrlKey) { ev.preventDefault(); $bq.focus(); }
  });

  function avisoPrueba() {
    return '<p class="prueba"><b>' + L("Borrador.", "Draft.") + "</b> " +
      L("Lo armó la redacción y el equipo todavía no lo aprobó: esta vista es solo para revisarlo.",
        "The newsroom put it together and the team has not approved it yet: this view is only for review.") + "</p>";
  }
  // Se calcula una vez por radar: se repintaba en cada cambio de ruta recorriendo las ~1100 notas.
  var IMG_POR_URL = null;
  function imagenDeEdicion(e) {
    if (!R) return null;
    if (!IMG_POR_URL || IMG_POR_URL.r !== R) IMG_POR_URL = { r: R, ed: {} };
    if (!(e.id in IMG_POR_URL.ed)) IMG_POR_URL.ed[e.id] = buscarImagenDeEdicion(e);
    return IMG_POR_URL.ed[e.id];
  }
  function buscarImagenDeEdicion(e) {
    // 1) una nota del radar con el mismo link (sin www, query ni barra final), o de su mismo cruce
    var limpio = function (u) { return String(u || "").replace(/^https?:[/][/](www[.])?/, "").replace(/[?#].*$/, "").replace(/[/]$/, ""); };
    var links = {}, cruces = {};
    e.fuentes.forEach(function (f) { links[limpio(f.url)] = 1; });
    for (var j = 0; j < R.notas.length; j++) {
      var n = R.notas[j];
      if (!links[limpio(n.url)]) continue;
      if (n.imagen) return n.imagen;
      if (n.cruce) cruces[n.cruce] = 1;
    }
    var delCruce = R.notas.filter(function (n) { return n.cruce && cruces[n.cruce] && n.imagen; })[0];
    if (delCruce) return delCruce.imagen;
    // 2) si no, la nota del radar que nombra lo mismo que el kicker ("google · nano banana 3 · imagen")
    var cosa = String(e.kicker || "").split(" · ")[1];
    if (cosa && cosa.length >= 4) {
      var c = cosa.toLowerCase();
      var parecida = R.notas.filter(function (n) { return n.imagen && n.titulo.toLowerCase().indexOf(c) >= 0; }).sort(function (a, b) { return b.puntaje - a.puntaje; })[0];
      if (parecida) return parecida.imagen;
    }
    return null;
  }
  function filaEdicion(e) {
    var img = imagenDeEdicion(e);
    return '<a class="fila' + (img ? "" : " sin-img") + '" href="#/e/' + esc(e.id) + '" data-ciudad="' + esc(e.lugar.ciudad) + '"><div>' +
      '<div class="meta"><span class="ed">' + esc(tr(e.kicker)) + "</span><span>" + esc(tr(e.lugar.ciudad)) + "</span></div>" +
      "<h3>" + bi(e.titulo) + '</h3><span class="conf oficial">' + e.hechos.length + L(" hechos, ", " facts, ") + e.fuentes.length + L(" fuentes", " sources") + "</span></div>" +
      imagen(img) + "</a>";
  }

  // ---------- una nota del radar: el rastro ----------
  function vistaNota(r) {
    if (!R) return esperando();
    var n = NOTA[r.id];
    if (!n) return '<div class="vacio">' + L("Esa nota ya no está en el radar (se renueva cada pocas horas). ", "That story is no longer on the radar (it refreshes every few hours). ") + '<a href="#/">' + L("Ir a hoy", "Go to today") + "</a></div>";
    var cruce = n.cruce && CRUCE[n.cruce];
    return notaDelRadar(n, cruce, "");
  }

  // Todas las notas del diario tienen exactamente el mismo formato, en este orden: título, foto, brief de
  // dos o tres párrafos, los hechos (cada uno con su fuente), la nota completa, las fuentes, el sello si
  // la confirma la fuente oficial, los involucrados, quién la publica y dónde.
  function formatoNota(o) {
    var h = '<article class="lectura">' + volver() + o.meta + "<h1>" + o.titulo + "</h1>" + o.imagen;
    if (o.brief.length) h += '<div class="brief">' + o.brief.map(function (x) { return '<p class="resumen">' + x + "</p>"; }).join("") + "</div>";
    if (o.hechos.length) h += "<h2>" + L("Los hechos", "The facts") + '</h2><ul class="hechos">' +
      o.hechos.map(function (x) { return "<li><span>" + x.t + '</span><span class="q">' + esc(x.q) + "</span></li>"; }).join("") + "</ul>";
    if (o.atrib) h += '<p class="atrib">' + o.atrib + "</p>";
    if (o.completa) h += '<div class="publicado"><a class="ir" href="' + esc(o.completa.url) + '" target="_blank" rel="noopener">' + L("Leer la nota completa en ", "Read the full story on ") + esc(o.completa.sitio) + " &nearr;</a></div>";
    h += o.fuentes + (o.sello || "");
    if (o.involucrados && o.involucrados.length) h += "<h2>" + L("Involucrados", "Involved") + '</h2><ul class="involucrados">' +
      o.involucrados.map(function (x) { return "<li><b>" + esc(x.nombre) + "</b><span>" + esc(x.rol) + "</span></li>"; }).join("") + "</ul>";
    if (o.quien) h += "<h2>" + L("Quién la publica", "Who publishes it") + "</h2>" + o.quien;
    if (o.donde) h += "<h2>" + L("Dónde", "Where") + '</h2><p class="nota-h">' + o.donde + "</p>";
    if (o.nota) h += conexiones(o.nota);
    return h + "</article>";
  }

  function notaDelRadar(n, cruce, extraFuentes) {
    var e = EDI(n);
    var sitio = n.brief_de || n.fuente.replace(/^X /, "");
    // Sin editar: la bajada del titulero (traducida, en tercera persona) y las frases de la fuente como lo
    // que son, citas entre comillas; nunca como si las dijera el diario ("our new model").
    var tt = TIT(n);
    var brief = e ? e.brief : tt && tt.bajada ? [tt.bajada] : String(n.abstract || n.resumen || "").split(/\n\n+/).filter(Boolean).map(function (x) { return "“" + sinEmoji(x) + "”"; });
    var hechos = e ? e.hechos : (n.puntos || []).map(function (x) { return "“" + sinEmoji(x).replace(/^[“"]+|[”"]+$/g, "") + "”"; });
    var fuentes = cruce ? cruce.fuentes : [n.fuente];
    var resto = fuentes.filter(function (f) { return !(n.quien && f === n.fuente); });
    return formatoNota({
      nota: n,
      meta: metaNota(n),
      titulo: esc(tit(n)),
      imagen: imagen(n.imagen, "oficial"),
      brief: brief.map(esc),
      hechos: hechos.map(function (x) { return { t: esc(x), q: sitio }; }),
      atrib: e ? L("La armó el agente editor solo con lo que dice ", "Put together by the editor agent only from what ") + esc(sitio) + L(": no agrega datos ni opina.", " says: no added facts, no opinion.")
        : (tt && tt.bajada ? L("Resumen de la redacción; ", "Summary by the newsroom; ") : "") + L("las frases entre comillas son textuales de ", "quoted lines are from ") + esc(sitio) + L(", en su idioma original.", ", in their original language."),
      completa: n.primaria || { url: n.url, sitio: n.fuente.replace(/^X /, "") },
      fuentes: fuentesNota(n, cruce) + (extraFuentes || ""),
      sello: veredicto(n, cruce),
      involucrados: e ? e.involucrados : [],
      quien: (n.quien ? '<p class="nota-h"><b>' + esc(n.fuente.replace(/^X /, "")) + "</b>: " + esc(tr(n.quien)) + "</p>" : "") +
        (n.ecos && n.ecos.length ? '<p class="nota-h">' + L("Lo levantaron en la red del estudio: ", "Picked up in the studio's network: ") +
          n.ecos.map(function (x) { return '<a href="https://x.com/' + esc(x) + '" target="_blank" rel="noopener">@' + esc(x) + "</a>"; }).join(", ") + ".</p>" : "") +
        (resto.length ? duenos(resto) : ""),
      // Si la noticia no tiene lugar, no hay sección: no hace falta explicar que falta.
      donde: n.lugar ? L("En el mapa en <b>", "On the map in <b>") + esc(tr(n.lugar.ciudad)) + ", " + esc(tr(n.lugar.pais)) + "</b>: " + esc(tr(n.motivo_lugar)) +
        L(". Lo ubicó el sistema, no una persona.", ". Placed by the system, not by a person.") : "",
    });
  }

  // Las fuentes de la nota, para seguir leyendo: la original (quien lo hizo), la nota o el post, los
  // otros medios que la publicaron (y quién primero) y a quién cita lo que leímos.
  function fuentesNota(n, cruce) {
    var filas = [], vistos = {};
    var fila = function (rol, url, nombre, extra) {
      if (!url || vistos[url]) return;
      vistos[url] = 1;
      filas.push('<li><span class="rol">' + rol + '</span><a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(nombre) + " &nearr;</a>" + (extra ? "<small>" + esc(extra) + "</small>" : "") + "</li>");
    };
    var esX = n.fuente.indexOf("X ") === 0, primero = cruce && cruce.primero.url;
    if (n.primaria) fila(L("Fuente original", "Original source"), n.primaria.url, n.primaria.sitio, "");
    fila(esX ? L("Post en X", "Post on X") : L("La nota", "The story"), n.url, n.fuente.replace(/^X /, ""), hace(n.fecha) + (primero === n.url ? L(" · la publicó primero", " · first to publish") : ""));
    if (cruce) cruce.items.forEach(function (it) {
      fila(it.url === primero ? L("La publicó primero", "First to publish") : L("También la publicó", "Also published by"), it.url, it.fuente, hace(it.fecha));
    });
    var leido = n.brief_de && n.primaria && n.brief_de === n.primaria.sitio ? n.primaria.sitio : n.fuente.replace(/^X /, "");
    var cita = (n.citas || []).filter(function (c) { return !vistos[c.url] && !(n.primaria && c.dominio === n.primaria.sitio); }).slice(0, 6);
    var h = "<h2>" + L("Fuentes", "Sources") + '</h2><p class="nota-h">' + L("De dónde sale la noticia, para seguir leyendo.", "Where the story comes from, to keep reading.") + '</p><ul class="fuentes-nota">' + filas.join("") + "</ul>";
    if (cita.length) h += '<p class="nota-h">' + esc(leido) + L(" cita a ", " cites ") + cita.map(function (c) { return '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.dominio) + "</a>"; }).join(", ") + ".</p>";
    return h;
  }

  // Quién lo publicó primero y quién después, cada uno con el link a su nota.
  function publicaron(c) {
    var vistos = {};
    vistos[c.primero.fuente] = 1;
    var otros = c.items.filter(function (it) { if (vistos[it.fuente]) return false; vistos[it.fuente] = 1; return true; });
    var link = function (it, b) { return '<a href="' + esc(it.url) + '" target="_blank" rel="noopener">' + (b ? "<b>" + esc(it.fuente) + "</b>" : esc(it.fuente)) + "</a>"; };
    return '<p class="nota-h">' + L("Lo publicó primero ", "First published by ") + link(c.primero, true) + ", " + hace(c.primero.fecha) + "." +
      (otros.length ? " " + L("Después lo publicaron ", "Then picked up by ") + otros.map(function (it) { return link(it); }).join(", ") + "." : "") + "</p>";
  }

  function veredicto(n, cruce) {
    var m = mediosDe(n), comunes = cruce && cruce.rastro ? cruce.rastro.comunes : [];
    var oficialLink = n.oficial ? '<a href="https://' + esc(n.oficial) + '" target="_blank" rel="noopener">' + esc(n.oficial) + "</a>" : "";
    var t = {
      oficial: [L("Confirmado por la fuente oficial", "Confirmed by the official source"),
        n.oficial && dominio(n.url) === n.oficial
          ? L("Lo publica " + esc(n.fuente) + ", que es quien lo hizo.", "Published by " + esc(n.fuente) + ", who made it.")
          : L("La nota cita a " + oficialLink + ", la fuente oficial.", "The story cites " + oficialLink + ", the official source.")],
      varios_medios: [L("Lo publicaron " + m + " medios por separado", m + " outlets published it separately"),
        L("Cada uno llegó por su lado: no citan todos el mismo origen.", "Each got there on its own: they do not all cite the same origin.")],
      fuente_repetida: [L(m + " medios, pero una sola fuente", m + " outlets, but one source"),
        L("Todos citan a " + esc(comunes.join(", ")) + ". No son " + m + " confirmaciones: es la misma fuente repetida.", "They all cite " + esc(comunes.join(", ")) + ". Not " + m + " confirmations: the same source, repeated.")],
      una_fuente: [L("Una sola fuente", "A single source"),
        L("Solo lo publicó " + esc(n.fuente) + " y no cita a la fuente oficial. Nadie más lo confirmó todavía.", "Only " + esc(n.fuente) + " published it and it does not cite the official source. Nobody else has confirmed it yet.")]
    }[n.confirmacion];
    if (n.confirmacion !== "oficial" || !t) return "";
    return '<div class="veredicto"><b>' + t[0] + "</b><span>" + t[1] + "</span></div>";
  }

  function chipsCitas(citas, leida, titulo, comunes) {
    if (leida === false) return '<div class="citas">' + L("No se pudo leer: el sitio bloquea a los lectores automáticos.", "Could not be read: the site blocks automated readers.") + "</div>";
    if (!citas) return '<div class="citas">' + L("No la abrimos (no entró a la selección).", "Not opened (not in the selection).") + "</div>";
    if (!citas.length) return '<div class="citas">' + L("No cita ninguna fuente externa.", "Cites no outside source.") + "</div>";
    return '<div class="citas">' + L("Cita a", "Cites") + " " + citas.slice(0, 8).map(function (c) {
      var clase = esOficial(c.dominio, titulo) ? "oficial" : comunes.indexOf(c.dominio) >= 0 ? "comun" : "";
      return '<a class="' + clase + '" href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.dominio) + "</a>";
    }).join("") + "</div>";
  }

  function quienCorto(fuente) {
    var d = R.duenos[fuente];
    return d ? "<small>" + esc(d.dueno.split(/[.(]/)[0]) + "</small>" : "";
  }

  function paso(it, primero, citasHtml) {
    return '<div class="paso"><time>' + hace(it.fecha) + '</time><div class="quien"><b>' + esc(it.fuente) + "</b>" +
      (primero ? '<span class="uno">' + L("primero", "first") + "</span>" : "") + quienCorto(it.fuente) + "</div>" +
      '<div class="que"><a class="t" href="' + esc(it.url) + '" target="_blank" rel="noopener">' + esc(it.titulo) + "</a>" + citasHtml + "</div></div>";
  }

  function rastroCruce(c) {
    var items = c.rastro ? c.rastro.items : c.items, comunes = c.rastro ? c.rastro.comunes : [];
    var ventaja = c.ventaja_min != null ? L(", " + duracion(c.ventaja_min) + " antes que el siguiente", ", " + duracion(c.ventaja_min) + " ahead of the next") : "";
    return '<p class="nota-h">' + L("Lo publicó primero <b>", "First published by <b>") + esc(c.primero.fuente) + "</b>" + ventaja + ".</p>" +
      '<div class="rastro">' + items.map(function (it, k) {
        return paso(it, k === 0, it.citas ? chipsCitas(it.citas.dominios, it.citas.leida, it.titulo, comunes) : "");
      }).join("") + "</div>";
  }
  function rastroSolo(n) {
    return '<div class="rastro">' + paso(n, false, chipsCitas(n.citas, n.citas_leidas, n.titulo, [])) + "</div>";
  }

  function duenos(fuentes) {
    return '<div class="duenos">' + fuentes.map(function (f) {
      var d = R.duenos[f];
      if (!d) return '<div class="dueno"><h3>' + esc(f) + "</h3><dd>" + L("Todavía no investigamos quién es dueño de este medio.", "We have not yet researched who owns this outlet.") + "</dd></div>";
      var fila = function (k, v, clase) { return v ? "<dt>" + k + '</dt><dd class="' + (clase || "") + '">' + esc(tr(v)) + "</dd>" : ""; };
      return '<div class="dueno"><h3>' + esc(f) + "</h3><dl style=\"display:contents\">" +
        fila(L("Dueño", "Owner"), d.dueno) + fila(L("Tipo", "Type"), d.tipo) + fila(L("Cómo se financia", "Funding"), d.financiamiento) +
        fila(L("Interés a tener en cuenta", "Interest to keep in mind"), d.interes, "int") + fila(L("Sede", "Based in"), d.sede) + "</dl>" +
        (d.fuentes && d.fuentes.length ? '<div class="src">' + L("Según ", "Source: ") + d.fuentes.slice(0, 3).map(function (u) { return '<a href="' + esc(u) + '" target="_blank" rel="noopener">' + esc(dominio(u)) + "</a>"; }).join(", ") + "</div>" : "") +
        "</div>";
    }).join("") + "</div>";
  }

  // ---------- Cruces ----------
  function vistaCruces() {
    if (!R) return esperando();
    var h = '<section class="bloque"><h1 class="titular">' + L("Cruces", "Cross-checks") + '</h1><p class="bajada">' + L(
      "Noticias que publicaron dos o más medios distintos. Abrimos cada nota para ver a quién cita: tres medios que citan lo mismo no son tres confirmaciones.",
      "Stories that two or more different outlets published. We open each one to see whom it cites: three outlets citing the same thing are not three confirmations.") + "</p></section>";
    if (!R.cruces.length) return h + '<div class="vacio">' + L("Ahora mismo ninguna noticia la publicaron dos medios distintos.", "Right now no story was published by two different outlets.") + "</div>";
    h += '<div class="lista">' + R.cruces.map(function (c) {
      var n = NOTA[idDeUrl(c.primero.url)] || { confirmacion: "varios_medios", cruce: c.id };
      return '<a class="fila sin-img" href="#/c/' + c.id + '"><div><div class="meta"><span class="f">' + esc(c.fuentes.join(" · ")) + "</span><span>" + hace(c.primero.fecha) + "</span></div>" +
        "<h3>" + esc(c.primero.titulo) + "</h3>" + etiquetaConf({ confirmacion: n.confirmacion, cruce: c.id }) +
        ' <span class="conf">' + L("primero: ", "first: ") + esc(c.primero.fuente) + (c.ventaja_min != null ? ", " + duracion(c.ventaja_min) + L(" antes", " ahead") : "") + "</span></div></a>";
    }).join("") + "</div>";
    if (R.primeros.length) {
      h += '<div class="seccion"><h2>' + L("Quién llega primero", "Who gets there first") + "</h2><p>" + L("Veces que cada fuente fue la primera en un cruce, últimas " + R.horas + " h.", "Times each source was first on a cross-check, last " + R.horas + " h.") + "</p></div>" +
        '<div class="desborde"><table class="tabla"><tbody>' + R.primeros.slice(0, 10).map(function (p) {
          return "<tr><td>" + esc(p.fuente) + '</td><td class="n">' + p.veces + "</td><td class=\"n\">" + (p.ventaja_media_min != null ? duracion(p.ventaja_media_min) + L(" de ventaja", " ahead") : "") + "</td></tr>";
        }).join("") + "</tbody></table></div>";
    }
    return h;
  }

  var ID_POR_URL = {};
  function idDeUrl(u) { return ID_POR_URL[u]; }

  function vistaCruce(r) {
    if (!R) return esperando();
    var c = CRUCE[r.id];
    if (!c) return '<div class="vacio">' + L("Ese cruce ya no está en el radar. ", "That cross-check is no longer on the radar. ") + '<a href="#/cruces">' + L("Ver los cruces", "See cross-checks") + "</a></div>";
    var n = NOTA[idDeUrl(c.primero.url)] || { confirmacion: "varios_medios", cruce: c.id, fuente: c.primero.fuente, url: c.primero.url };
    var img = null;
    c.items.forEach(function (it) { var x = NOTA[idDeUrl(it.url)]; if (!img && x && x.imagen) img = x.imagen; });
    var rastro = '<h3 class="sub">' + L("A quién cita cada medio", "Whom each outlet cites") + "</h3>" + rastroCruce(c);
    if (NOTA[idDeUrl(c.primero.url)]) return notaDelRadar(n, c, rastro);
    return formatoNota({
      meta: '<div class="meta"><span>' + c.fuentes.length + L(" medios", " outlets") + "</span><span>" + hace(c.primero.fecha) + "</span></div>",
      titulo: esc(c.primero.titulo), imagen: imagen(img), brief: [], hechos: [], atrib: "",
      completa: { url: c.primero.url, sitio: c.primero.fuente },
      fuentes: fuentesNota(n, c) + rastro, sello: veredicto(n, c), involucrados: [],
      quien: duenos(c.fuentes), donde: "",
    });
  }

  // ---------- Edición ----------
  function vistaEdicion() {
    var h = '<section class="bloque"><h1 class="titular">' + (ED.length ? L("Edición ", "Issue ") + tres(ED[0].edicion) : L("Edición", "Issue")) + '</h1><p class="bajada">' + L(
      "Lo que eligió la redacción. Cada nota trae los hechos, qué fuente confirma cada uno, dónde no coinciden y, aparte, qué le sirve al estudio. Sale una por día, cuando el equipo la aprueba.",
      "What the newsroom picked. Each story has the facts, which source confirms each one, where they disagree and, separately, what it means for the studio. One a day, once the team approves it.") + "</p></section>";
    if (D.prueba) h += avisoPrueba();
    if (!ED.length) return h + '<div class="vacio"><b>' + L("Todavía no hay una edición en este formato.", "No issue in this format yet.") + "</b> " + L("Mientras tanto, la portada muestra el radar curado.", "Meanwhile, the front page shows the curated radar.") + "</div>";
    return h + '<div class="lista">' + ED.map(filaEdicion).join("") + "</div>";
  }

  function vistaNotaEdicion(r) {
    var e = ED.filter(function (x) { return x.id === r.id; })[0];
    if (!e) return '<div class="vacio">' + L("Esa nota no está en la edición. ", "That story is not in the issue. ") + '<a href="#/edicion">' + L("Ver la edición", "See the issue") + "</a></div>";
    // El resumen de la edición es el brief, en dos párrafos como todas las notas. Una breve no tiene
    // resumen: el brief sale de sus hechos.
    var fuenteBrief = e.resumen ? e.resumen[lang()] || e.resumen.es : e.hechos.map(function (x) { return x[lang()] || x.es; }).join(" ");
    var fr = String(fuenteBrief).split(/(?<=[.!?])\s+(?=[A-ZÁÉÍÓÚÑ0-9“"¿¡])/).filter(Boolean);
    var corte = Math.ceil(fr.length / 2);
    var nombreFuente = function (f) { return f.tipo === "primaria" ? dominio(f.url) : tr(f.titulo).split(/[:·|]/)[0].trim() || dominio(f.url); };
    var primaria = e.fuentes.filter(function (f) { return f.tipo === "primaria"; })[0] || e.fuentes[0];
    var tipos = { primaria: L("Fuente original", "Original source"), medio: L("Medio", "Outlet"), redes: L("Redes", "Social"), comunidad: L("Comunidad", "Community") };
    var fuentes = "<h2>" + L("Fuentes", "Sources") + '</h2><p class="nota-h">' + L("De dónde sale la noticia, para seguir leyendo.", "Where the story comes from, to keep reading.") + '</p><ul class="fuentes-nota">' +
      e.fuentes.map(function (f) {
        var primero = e.quien_primero && e.quien_primero.fuente && f.url.indexOf(dominio(f.url)) >= 0 && nombreFuente(f).toLowerCase() === String(e.quien_primero.fuente).toLowerCase();
        return '<li><span class="rol">' + (tipos[f.tipo] || esc(tr(f.tipo))) + '</span><a href="' + esc(f.url) + '" target="_blank" rel="noopener">' + esc(tr(f.titulo)) + " &nearr;</a><small>" +
          esc(dominio(f.url)) + (f.interes ? " · " + esc(tr(f.interes)) : "") + (primero ? L(" · la publicó primero", " · first to publish") : "") + "</small></li>";
      }).join("") + "</ul>";
    var h = formatoNota({
      nota: { id: e.id },
      meta: (D.prueba ? avisoPrueba().replace('class="prueba"', 'class="prueba" style="margin:0 0 20px"') : "") +
        '<div class="meta"><span class="ed">' + esc(tr(e.kicker)) + "</span><span>" + L("Edición ", "Issue ") + tres(e.edicion) + "</span><span>" + esc(tr(e.lugar.ciudad)) + "</span></div>",
      titulo: bi(e.titulo),
      imagen: imagen(imagenDeEdicion(e), "oficial"),
      brief: [fr.slice(0, corte), fr.slice(corte)].filter(function (x) { return x.length; }).map(function (x) { return negritas(x.join(" ")); }),
      hechos: e.hechos.map(function (x) {
        return { t: negritas(x[lang()] || x.es), q: x.confirman.map(function (i) { return e.fuentes[i] ? nombreFuente(e.fuentes[i]) : ""; }).filter(Boolean).join(", ") };
      }),
      atrib: L("La armó la redacción de news_405 con las fuentes de abajo; al lado de cada hecho, qué fuente lo confirma. La aprobó el equipo.", "Put together by the news_405 newsroom from the sources below; next to each fact, which source confirms it. Approved by the team."),
      completa: primaria ? { url: primaria.url, sitio: dominio(primaria.url) } : null,
      fuentes: fuentes,
      sello: "",
      involucrados: e.involucrados ? e.involucrados[lang()] || e.involucrados.es : [],
      quien: '<p class="nota-h"><b>' + L("Redacción news_405", "news_405 newsroom") + "</b>: " + L("la arma la redacción de agentes del estudio mthd_405 y la aprueba el equipo antes de publicarla.", "put together by the mthd_405 studio's newsroom of agents and approved by the team before it is published.") + "</p>",
      donde: "<b>" + esc(tr(e.lugar.ciudad)) + ", " + esc(tr(e.lugar.pais)) + "</b>: " + esc(tr(e.lugar.motivo)) + ".",
    });
    return h;
  }

  // ---------- Fuentes: qué leemos y qué tiramos ----------
  function vistaFuentes() {
    if (!R) return esperando();
    var h = '<section class="bloque"><h1 class="titular">' + L("Criterio y fuentes", "Criteria and sources") + '</h1>' +
      '<p class="bajada criterio">' + esc(D.criterio[lang()]) + '</p><p class="bajada">' + L(
      "Todo lo que leemos es gratis y público: medios, blogs oficiales de empresas, releases de GitHub, Hacker News y X. De X seguimos una red de cuentas de empresas, herramientas y gente del oficio; acá figura como una sola fuente. Para cada fuente, de qué tema es y quién está detrás.",
      "Everything we read is free and public: outlets, official company blogs, GitHub releases, Hacker News and X. On X we follow a network of company, tool and industry accounts; here it shows as a single source. For each source, its topic and who is behind it.") + "</p></section>";
    // Las cuentas de X van juntas en una fila: X es una fuente, no cien.
    var deX = R.fuentes.filter(function (f) { return /^X @/.test(f.nombre); });
    var filas = R.fuentes.filter(function (f) { return !/^X @/.test(f.nombre); }).map(function (f) {
      var d = R.duenos[f.nombre];
      return "<tr><td>" + esc(f.nombre) + (d ? "<small>" + esc(tr(d.dueno).split(/[.(]/)[0]) + "</small>" : "") + "</td><td>" + nombreTema(f.tema) + "</td></tr>";
    });
    if (deX.length) filas.push("<tr><td>X (x.com)<small>" + L("Red de " + deX.length + " cuentas: empresas, herramientas y gente del oficio", "A network of " + deX.length + " accounts: companies, tools and industry people") + "</small></td><td>" + L("Varios", "Various") + "</td></tr>");
    h += '<div class="desborde"><table class="tabla"><thead><tr><th>' + L("Fuente", "Source") + "</th><th>" + L("Tema", "Topic") + "</th></tr></thead><tbody>" +
      filas.join("") + "</tbody></table></div>";
    return h;
  }

  // Clicks en los filtros de tema y resaltado de la ciudad al pasar por una nota.
  $vista.addEventListener("click", function (ev) {
    if (ev.target.closest("[data-perfil]")) abrirBienvenida();
  });
  $vista.addEventListener("mouseover", function (ev) {
    var a = ev.target.closest("[data-ciudad]");
    globo.resaltar(a ? a.dataset.ciudad : null);
  });

  // ======================================================================
  // 4. el globo (globo.ts dibuja; acá se decide qué mostrar según la ruta)
  // ======================================================================
  var globo = (function () {
    var tip = document.getElementById("tip");
    var aside = document.querySelector(".globo");
    function aviso(es, en) { aside.insertAdjacentHTML("beforeend", '<div class="aviso">' + L(es, en) + "</div>"); }

    var hud = { t: 0, txt: "", alcance: "", el: document.getElementById("hud-coord") };
    var g = crearGlobo({
      contenedor: document.getElementById("mapa"), quieto: quieto, movil: movil,
      fuente: getComputedStyle(raiz).getPropertyValue("--mono"),
      alElegirCiudad: function (c) { location.hash = "#/?ciudad=" + encodeURIComponent(c); },
      alElegirEdicion: function (i) { location.hash = "#/e/" + encodeURIComponent(ED[i].id); },
      alElegirHilo: function (id) { location.hash = hrefHilo(id); },
      // Tocar el globo donde no hay nada cierra el hilo elegido.
      alVacio: function () { if (rutaActual().hilo) cerrarHilo(); },
      alPasar: function (h, ev) {
        if (!h) { tip.style.display = "none"; return; }
        var d = h.d;
        tip.innerHTML = h.tipo === "hilo"
          ? "<small>" + L("hilo", "thread") + "</small>" + esc(h.d.nombre) + ": " + h.d.n + L(" noticias conectadas", " connected stories")
          : h.tipo === "ciudad"
          ? "<small>" + esc(d.pais) + "</small>" + esc(d.ciudad) + ": " + d.n + L(" noticias", " stories") + (d.p ? L(", " + d.p + " en el recorte", ", " + d.p + " in the cut") : "")
          : "<small>" + L("edición ", "issue ") + tres(ED[h.i].edicion) + "</small>" + bi(ED[h.i].titulo);
        var x = ev.clientX + 14;
        if (x + 290 > innerWidth) x = ev.clientX - 290;
        tip.style.left = x + "px"; tip.style.top = ev.clientY + 14 + "px"; tip.style.display = "block";
      },
      alFallar: function () { aviso("No se pudo cargar el mapa del mundo.", "The world map could not load."); },
      // Las coordenadas del centro del globo y el zoom, arriba a la derecha, como en el video.
      alMirar: function (lat, lon, k) {
        var ahora = Date.now();
        if (ahora - hud.t < 120) return;
        hud.t = ahora;
        var f = function (v, w) { return ("000" + Math.abs(v).toFixed(3)).slice(-w); };
        var d = new Date(), utc = d.toISOString().slice(0, 16).replace("T", " ");
        var txt = "LAT <b>" + f(lat, 6) + (lat >= 0 ? "N" : "S") + "</b>  LON <b>" + f(lon, 7) + (lon >= 0 ? "E" : "W") + "</b>\n" +
          "ZOOM <b>" + k.toFixed(2) + "×</b>  " + utc + " UTC\n" + hud.alcance;
        if (txt !== hud.txt) { hud.txt = txt; hud.el.innerHTML = txt; }
      }
    });
    document.querySelectorAll("[data-zoom]").forEach(function (b) {
      b.addEventListener("click", function () { g.zoom(Number(b.dataset.zoom)); });
    });
    // El botón "Hilos" prende y apaga todos los hilos del período en el globo. Si había uno elegido,
    // apagarlo también lo cierra.
    document.getElementById("ver-hilos").addEventListener("click", function () {
      VER_HILOS = !VER_HILOS;
      try { sessionStorage.setItem("news405-hilos", VER_HILOS ? "1" : "0"); } catch (e) {}
      var r = rutaActual();
      if (!VER_HILOS && r.hilo) location.hash = "#/" + (r.p !== "hoy" ? "?p=" + r.p : "");
      else pintar(false);
    });

    // Arco de círculo máximo entre dos lugares, como lista de [lon, lat].
    function arco(a, b) {
      var R0 = Math.PI / 180, la1 = a.lat * R0, lo1 = a.lon * R0, la2 = b.lat * R0, lo2 = b.lon * R0;
      var d = 2 * Math.asin(Math.sqrt(Math.pow(Math.sin((la2 - la1) / 2), 2) + Math.cos(la1) * Math.cos(la2) * Math.pow(Math.sin((lo2 - lo1) / 2), 2)));
      if (d < 1e-6) return [[a.lon, a.lat]];
      var out = [];
      for (var i = 0; i <= 64; i++) {
        var f = i / 64, A = Math.sin((1 - f) * d) / Math.sin(d), B = Math.sin(f * d) / Math.sin(d);
        var x = A * Math.cos(la1) * Math.cos(lo1) + B * Math.cos(la2) * Math.cos(lo2);
        var y = A * Math.cos(la1) * Math.sin(lo1) + B * Math.cos(la2) * Math.sin(lo2);
        var z = A * Math.sin(la1) + B * Math.sin(la2);
        out.push([Math.atan2(y, x) / R0, Math.atan2(z, Math.sqrt(x * x + y * y)) / R0]);
      }
      return out;
    }

    // Agrupa las notas por ciudad: n = cuántas, p = cuántas en portada. De más a menos.
    function porCiudad(notas) {
      var m = {};
      notas.forEach(function (n) {
        if (!n.lugar) return;
        var k = n.lugar.ciudad;
        if (!m[k]) m[k] = { ciudad: k, nombre: tr(k), pais: n.lugar.pais, lat: n.lugar.lat, lon: n.lugar.lon, n: 0, p: 0 };
        m[k].n++;
        if (n.portada) m[k].p++;
      });
      return Object.keys(m).map(function (k) { return m[k]; }).sort(function (a, b) { return b.n - a.n; });
    }

    function lugaresDeCruce(c) {
      var vistos = {}, out = [];
      c.items.forEach(function (it) {
        var n = NOTA[idDeUrl(it.url)];
        if (n && n.lugar && !vistos[n.lugar.ciudad]) { vistos[n.lugar.ciudad] = 1; out.push(n.lugar); }
      });
      return out;
    }

    function mostrar(r) {
      var notas = curadas();
      if (r.vista === "hoy" && r.tema && r.tema !== "hilos") notas = notas.filter(function (n) { return n.tema === r.tema; });
      var ciudades = porCiudad(notas);
      g.datos(ciudades, ED.map(function (e) { return e.lugar; }));

      var sel = null, lugares = [];
      if (r.vista === "n" && NOTA[r.id]) {
        var n = NOTA[r.id];
        sel = n.lugar;
        if (n.cruce && CRUCE[n.cruce]) lugares = lugaresDeCruce(CRUCE[n.cruce]);
      } else if (r.vista === "c" && CRUCE[r.id]) {
        lugares = lugaresDeCruce(CRUCE[r.id]); sel = lugares[0];
      } else if (r.vista === "e") {
        var e = ED.filter(function (x) { return x.id === r.id; })[0];
        if (e) { sel = e.lugar; lugares = [e.lugar].concat(e.otros || []); }
      } else if (r.vista === "hoy" && r.ciudad) {
        sel = porCiudad(curadas()).filter(function (c) { return c.ciudad === r.ciudad; })[0] || null;
      }
      var lineas = [];
      for (var i = 1; i < lugares.length; i++) lineas.push(arco(lugares[0], lugares[i]));

      // Hilos: todos con el botón prendido; el elegido, siempre.
      var hs = hilosActuales(), hiloSel = r.vista === "hoy" && r.hilo ? r.hilo : null;
      var elegido = hiloSel ? hs.filter(function (h) { return h.id === hiloSel; })[0] : null;
      g.hilos(hs.map(function (h) {
        var ls = [], nodos = [];
        // Desde la ciudad con más noticias del hilo salen hilos a cada una de las otras.
        for (var k = 1; k < h.ciudades.length; k++) ls.push(arco(h.ciudades[0].lugar, h.ciudades[k].lugar));
        // Donde se juntan varias noticias del hilo, un anillo: ahí está el nexo.
        h.ciudades.forEach(function (c) { if (c.n >= 2 || h.ciudades.length === 1) nodos.push({ lon: c.lugar.lon, lat: c.lugar.lat, n: c.n }); });
        return { id: h.id, nombre: h.nombre, n: h.notas.length, lineas: ls, nodos: nodos };
      }), hiloSel, VER_HILOS || r.tema === "hilos");
      var conHilos = VER_HILOS || !!elegido || r.tema === "hilos";
      // El alcance del mapa (recorte y ampliada) y los hilos del período, numerados, arriba a la izquierda.
      hud.alcance = L("Recorte + ampliada · ", "Cut + extended · ") + "<b>" + notas.length + "</b>" + L(" noticias", " stories");
      hud.txt = "";
      var nomPer = { hoy: L("hoy", "today"), semana: L("semana", "week"), mes: L("mes", "month") }[PERIODO] || "";
      var cuantos = conHilos ? 5 : 3, top = hs.slice(0, cuantos);
      if (elegido && top.indexOf(elegido) < 0) top = top.slice(0, cuantos - 1).concat([elegido]);
      document.getElementById("hud-hilos").innerHTML = hs.length ? '<span class="cab">' + hs.length + L(hs.length === 1 ? " hilo · " : " hilos · ", hs.length === 1 ? " thread · " : " threads · ") + esc(nomPer) + "</span><ol>" +
        top.map(function (h) {
          var cs = h.ciudades.slice(0, 2).map(function (c) { return esc(tr(c.lugar.ciudad)); }).join(" — ");
          return '<li><a href="' + hrefHilo(h.id) + '"' + (h.id === hiloSel ? ' aria-current="true"' : "") + "><span>" + ("0" + (hs.indexOf(h) + 1)).slice(-2) + "</span><span>" + esc(h.nombre) + '</span><span class="cs">' + cs + "</span></a></li>";
        }).join("") + "</ol>" : "";
      var boton = document.getElementById("ver-hilos");
      boton.setAttribute("aria-pressed", String(conHilos));
      document.getElementById("c-hilos").textContent = hs.length || "";
      document.querySelector(".ley-hilo").style.display = conHilos ? "" : "none";

      g.seleccionar(sel, lineas, r.vista === "hoy" ? 2.8 : 2.2);
      // Al elegir un hilo, el globo mira al medio de sus dos ciudades más lejanas: así el arco largo
      // se ve de frente, curvo, y no de canto.
      if (elegido && elegido.ciudades.length) {
        var R0 = Math.PI / 180, cs = elegido.ciudades.map(function (c) {
          var f = c.lugar.lat * R0, l = c.lugar.lon * R0;
          return [Math.cos(f) * Math.cos(l), Math.cos(f) * Math.sin(l), Math.sin(f)];
        });
        var par = [cs[0], cs[0]], lejos = -2;
        cs.forEach(function (a) { cs.forEach(function (b) { var d = -(a[0] * b[0] + a[1] * b[1] + a[2] * b[2]); if (d > lejos) { lejos = d; par = [a, b]; } }); });
        var vx = par[0][0] + par[1][0], vy = par[0][1] + par[1][1], vz = par[0][2] + par[1][2];
        var lonC = Math.atan2(vy, vx) / R0, latC = Math.atan2(vz, Math.sqrt(vx * vx + vy * vy)) / R0;
        g.mirar(lonC, latC, elegido.ciudades.length > 1 ? 1 : 1.8);
      }

      document.getElementById("rotulo").innerHTML = elegido
        ? L("Hilo · ", "Thread · ") + "<b>" + esc(elegido.nombre) + "</b>"
        : sel && sel.ciudad
        ? "<b>" + esc(tr(sel.ciudad)) + "</b>"
        : L("Dónde pasa · ", "Where it happens · ") + "<b>" + ciudades.length + "</b>" + (ciudades.length === 1 ? L(" ciudad", " city") : L(" ciudades", " cities"));
      document.getElementById("rotulo-der").textContent = r.tema === "hilos" ? L("Hilos", "Threads") : r.tema ? nombreTema(r.tema) : "";
      if (conHilos) {
        document.getElementById("ciudades").innerHTML = hs.length ? hs.map(function (h) {
          return '<li><a href="' + hrefHilo(h.id) + '"' + (h.id === hiloSel ? ' aria-current="true"' : "") + '><span><span class="hilo-ico" aria-hidden="true"></span>' + esc(h.nombre) + "</span><span>" +
            h.notas.length + (h.ciudades.length > 1 ? " · " + h.ciudades.length + L(" ciudades", " cities") : "") + "</span></a></li>";
        }).join("") : !R ? "" : '<li class="sin-hilos">' + L("Todavía no hay noticias conectadas en este período. En la semana o el mes aparecen más.", "No connected stories in this period yet. The week or the month has more.") + "</li>";
        return;
      }
      document.getElementById("ciudades").innerHTML = ciudades.slice(0, 12).map(function (c) {
        return '<li><a href="#/?ciudad=' + encodeURIComponent(c.ciudad) + '" data-ciudad="' + esc(c.ciudad) + '"' +
          (sel && sel.ciudad === c.ciudad ? ' aria-current="true"' : "") + "><span>" + esc(tr(c.ciudad)) + "</span><span>" + c.n + "</span></a></li>";
      }).join("");
    }

    return { mostrar: mostrar, resaltar: g.resaltar, idioma: function () {} };
  })();

  // ======================================================================
  // 5. arranque
  // ======================================================================
  document.getElementById("perfil").addEventListener("click", abrirBienvenida);
  document.getElementById("idioma").addEventListener("click", function () {
    var n = lang() === "en" ? "es" : "en";
    raiz.dataset.lang = n; raiz.lang = n;
    try { localStorage.setItem("news405-lang", n); } catch (e) {}
    globo.idioma();
    husos();
    if (BV) pintarBienvenida();
    if (VERSION) botonPerfil.innerHTML = L("Mis ejemplos", "My picks");
    pintar(false);
  });

  // Franja con la hora de las ciudades. Las que tienen noticias hoy dicen cuántas y llevan al filtro.
  var HUSOS = [
    ["San Francisco", "San Francisco", "America/Los_Angeles"], ["Ciudad de México", "Mexico City", "America/Mexico_City"],
    ["Nueva York", "New York", "America/New_York"], ["Buenos Aires", "Buenos Aires", "America/Argentina/Buenos_Aires"],
    ["São Paulo", "São Paulo", "America/Sao_Paulo"], ["Londres", "London", "Europe/London"], ["París", "Paris", "Europe/Paris"],
    ["Berlín", "Berlin", "Europe/Berlin"], ["Lagos", "Lagos", "Africa/Lagos"], ["Doha", "Doha", "Asia/Qatar"],
    ["Nueva Delhi", "New Delhi", "Asia/Kolkata"], ["Shanghái", "Shanghai", "Asia/Shanghai"], ["Seúl", "Seoul", "Asia/Seoul"],
    ["Tokio", "Tokyo", "Asia/Tokyo"], ["Sídney", "Sydney", "Australia/Sydney"]
  ];
  function husos() {
    var cuenta = {};
    curadas().forEach(function (n) { if (n.lugar) cuenta[n.lugar.ciudad] = (cuenta[n.lugar.ciudad] || 0) + 1; });
    var ahora = new Date();
    var h = HUSOS.map(function (c) {
      var hora = ahora.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: c[2] });
      var hh = Number(hora.slice(0, 2)), noche = hh < 7 || hh >= 20;
      return '<a href="#/?ciudad=' + encodeURIComponent(c[0]) + '" class="' + (noche ? "noche" : "") + (c[0] === "Buenos Aires" ? " casa" : "") + '">' +
        L(c[0], c[1]) + " <b>" + hora + "</b>" + (cuenta[c[0]] ? "<sup>" + cuenta[c[0]] + "</sup>" : "") + "</a>";
    }).join("");
    document.getElementById("husos").innerHTML = h + h;  // dos veces, para que la vuelta sea continua
  }
  husos(); setInterval(husos, 20000);

  // Las franjas avanzan solas; se frenan con el mouse encima y se pueden arrastrar o mover con la rueda.
  function franja(caja, pista, velocidad) {
    var x = 0, arrastre = null, encima = false, movio = 0, ultimo = 0;
    function mover(dx) {
      var mitad = pista.scrollWidth / 2 || 1;          // el contenido está dos veces: se da la vuelta en la mitad
      x = ((x + dx) % mitad + mitad) % mitad;
      pista.style.transform = "translateX(" + -x + "px)";
    }
    function paso(t) {
      var dt = ultimo ? Math.min(t - ultimo, 64) : 16; ultimo = t;
      if (!arrastre && !encima && !quieto && !document.hidden) mover(dt * velocidad);
      requestAnimationFrame(paso);
    }
    caja.addEventListener("pointerenter", function () { encima = true; });
    caja.addEventListener("pointerleave", function () { encima = false; });
    caja.addEventListener("pointerdown", function (ev) {
      arrastre = { x: ev.clientX }; movio = 0;
      caja.setPointerCapture(ev.pointerId); caja.classList.add("arrastrando");
    });
    caja.addEventListener("pointermove", function (ev) {
      if (!arrastre) return;
      var dx = arrastre.x - ev.clientX; arrastre.x = ev.clientX; movio += Math.abs(dx);
      mover(dx);
    });
    function soltar() { arrastre = null; caja.classList.remove("arrastrando"); }
    caja.addEventListener("pointerup", soltar);
    caja.addEventListener("pointercancel", soltar);
    // Si fue un arrastre, no es un click.
    caja.addEventListener("click", function (ev) { if (movio > 5) ev.preventDefault(); }, true);
    caja.addEventListener("wheel", function (ev) {
      var d = Math.abs(ev.deltaX) > Math.abs(ev.deltaY) ? ev.deltaX : ev.shiftKey ? ev.deltaY : 0;
      if (d) { ev.preventDefault(); mover(d); }
    }, { passive: false });
    requestAnimationFrame(paso);
  }
  franja(document.querySelector(".husos"), document.getElementById("husos"), 0.03);   // 30 px por segundo
  franja(document.querySelector(".mercados"), document.getElementById("mercados"), 0.04);

  // Cotizaciones: índices, criptos y acciones que le importan al estudio. Se renuevan cada 5 minutos.
  function cifra(v) {
    var d = v >= 1000 ? 0 : v >= 10 ? 2 : 3;
    return v.toLocaleString(lang() === "en" ? "en-US" : "es-AR", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function mercados() {
    var $m = document.getElementById("mercados");
    fetch(D.base + "/mercados.json").then(function (r) { return r.json(); }).then(function (d) {
      if (!d.cotizaciones || !d.cotizaciones.length) throw new Error("vacío");
      var h = d.cotizaciones.map(function (c) {
        var cambio = c.cambio == null ? "" : '<span class="' + (c.cambio >= 0 ? "sube" : "baja") + '">' +
          (c.cambio >= 0 ? "▲" : "▼") + " " + Math.abs(c.cambio).toFixed(2).replace(".", lang() === "en" ? "." : ",") + "%</span>";
        return '<a href="' + esc(c.url) + '" target="_blank" rel="noopener">' + esc(c.nombre) + " <b>" +
          (c.tipo === "indice" ? "" : "$") + cifra(c.precio) + "</b> " + cambio + "</a>";
      }).join("");
      $m.innerHTML = h + h;
    }).catch(function () {
      if (!$m.innerHTML) $m.innerHTML = '<span class="cargando-m">' + L("Cotizaciones no disponibles por ahora.", "Quotes unavailable right now.") + "</span>";
    });
  }
  mercados(); setInterval(mercados, 5 * 60 * 1000);

  // La marca de la cabecera: cuándo se actualizó el diario y si la redacción está trabajando ahora
  // (leyendo las fuentes, editando, titulando, conectando). Se pide cada minuto con la pestaña a la vista.
  var ESTADO = null;
  var CORRIDAS = [3, 7, 10, 13, 16, 19, 23]; // el armado de los agentes, a los 25 minutos, hora de Buenos Aires
  function proximoArmado() {
    var ba = new Date(Date.now() - 3 * 3600000);
    var base = Date.UTC(ba.getUTCFullYear(), ba.getUTCMonth(), ba.getUTCDate());
    for (var dia = 0; dia < 2; dia++) for (var i = 0; i < CORRIDAS.length; i++) {
      var t = base + dia * 86400000 + (CORRIDAS[i] * 60 + 25) * 60000 + 3 * 3600000;
      if (t > Date.now()) return new Date(t);
    }
    return null;
  }
  function abierto(p) { return !!p && !p.fin && Date.now() - Date.parse(p.inicio) < 40 * 60000; }
  function pintarEstado() {
    var $e = document.getElementById("estado");
    if (!$e) return;
    var a = ESTADO && ESTADO.armado, r = ESTADO && ESTADO.radar;
    if (abierto(a) || abierto(r)) {
      var p = abierto(a) ? a : r;
      $e.className = "estado vivo";
      $e.innerHTML = "<i></i>" + L("Trabajando: ", "Working: ") + esc(p[lang()] || p.es || "");
      $e.title = L("La redacción está trabajando ahora: lo nuevo aparece al volver a entrar.", "The newsroom is working right now: new work shows up on your next visit.");
      return;
    }
    var ts = [RS.hoy && RS.hoy.generado, a && a.fin, r && r.fin]
      .map(function (x) { return x ? Date.parse(x) : NaN; }).filter(function (x) { return !isNaN(x); });
    if (!ts.length) { $e.innerHTML = ""; return; }
    var px = proximoArmado();
    var hora = px ? px.toLocaleTimeString(lang() === "en" ? "en-US" : "es-AR", { hour: "2-digit", minute: "2-digit", hour12: lang() === "en" }) : "";
    $e.className = "estado";
    $e.innerHTML = "<i></i>" + L("Actualizado ", "Updated ") + hace(new Date(Math.max.apply(null, ts)).toISOString()) +
      (hora ? '<span class="prox">' + L(" · próxima edición ", " · next edit ") + hora + "</span>" : "");
    $e.title = L("Las fuentes se leen cada 20 minutos; los agentes editan cada 3 horas.", "Sources are read every 20 minutes; the agents edit every 3 hours.") +
      (a && a.fin && a.es ? " " + L("La última edición " + hace(a.fin) + ": " + a.es + ".", "Last edit " + hace(a.fin) + ": " + (a.en || a.es) + ".") : "");
  }
  function estado() {
    if (document.hidden) return;
    fetch(D.base + "/estado.json").then(function (r) { return r.json(); }).then(function (d) {
      ESTADO = d;
      pintarEstado();
    }).catch(function () {});
  }
  estado(); setInterval(estado, 60 * 1000); setInterval(pintarEstado, 30 * 1000);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) estado(); });

  var PIDIENDO = {};
  function cargar(per) {
    per = per || PERIODO;
    PIDIENDO[per] = true;
    fetch(D.base + "/radar.json" + (per !== "hoy" ? "?horas=" + HORAS[per] : "")).then(function (r) {
      if (!r.ok) throw new Error(r.status);
      return r.json();
    }).then(function (d) {
      RS[per] = d; PIDIENDO[per] = false;
      if (per === "hoy") pintarEstado();
      // Con el período a la vista ya cargado, se piden los otros dos: cambiar a la semana o al mes es instantáneo.
      Object.keys(HORAS).forEach(function (p) { if (!RS[p] && !PIDIENDO[p]) cargar(p); });
      if (per !== PERIODO) {
        // Llega otro período de fondo: sus notas leídas suman al índice. Si se está leyendo una nota o un
        // cruce, se vuelve a pintar (una nota de la semana abierta desde un link trae su brief).
        if (R) { usar(R); if (/^#\/(n|c)\//.test(location.hash)) pintar(false); }
        return;
      }
      usar(d);
      pintar(false);
      listo();
      if (BV && BV.v === 1 && !BV.ejemplos) pintarBienvenida();
    }).catch(function () {
      PIDIENDO[per] = false;
      if (per !== PERIODO) return;
      listo();
      $vista.innerHTML = '<div class="vacio"><b>' + L("No se pudieron leer las fuentes.", "The sources could not be read.") + "</b> " +
        L("Puede ser un corte momentáneo. ", "It may be a brief outage. ") + '<button class="ir sec" id="reintentar">' + L("Probar de nuevo", "Try again") + "</button></div>";
      document.getElementById("reintentar").onclick = function () { $vista.innerHTML = esperando(); cargar(per); };
    });
  }

  // Cambia el radar a la vista y rehace los índices por id (una nota o un cruce de la semana no tiene
  // que buscarse en los del día). Lo que ya se cargó de otros períodos queda de respaldo para links viejos.
  function usar(d) {
    R = d;
    NOTA = {}; CRUCE = {}; ID_POR_URL = {};
    Object.keys(RS).forEach(function (p) {
      var x = RS[p];
      if (!x || x === d) return;
      x.notas.forEach(function (n) { NOTA[n.id] = n; ID_POR_URL[n.url] = n.id; });
      x.cruces.forEach(function (c) { CRUCE[c.id] = c; });
    });
    // La misma nota puede estar leída en un período (tiene brief) y no en otro: queda la versión leída.
    d.notas.forEach(function (n) {
      var v = NOTA[n.id];
      if (!v || n.abstract || !v.abstract) NOTA[n.id] = n;
      ID_POR_URL[n.url] = n.id;
    });
    d.cruces.forEach(function (c) { CRUCE[c.id] = c; });
    document.getElementById("c-hoy").textContent = d.notas.filter(function (n) { return n.portada; }).length;
    document.getElementById("c-cruces").textContent = d.cruces.length;
    document.getElementById("c-fuentes").textContent = d.fuentes.length;
    husos();
  }

  // La pantalla de carga tapa la página hasta que está entera (las noticias del período, con el recorte y
  // los filtros). Nunca menos de medio segundo, para que no parpadee; a los 20 s se va igual, con el aviso.
  var T_CARGA = Date.now(), plazo = null;
  function mostrarCarga() {
    var c = document.getElementById("carga");
    if (!c) return;
    T_CARGA = Date.now(); c.classList.remove("fuera");
    clearTimeout(plazo); plazo = setTimeout(sacarCarga, 20000);
  }
  function sacarCarga() { var c = document.getElementById("carga"); if (c) c.classList.add("fuera"); }
  function listo() {
    clearTimeout(plazo);
    setTimeout(sacarCarga, Math.max(0, 500 - (Date.now() - T_CARGA)));
  }
  plazo = setTimeout(sacarCarga, 20000);
  PERIODO = rutaActual().p;
  pintar(false);
  cargar(PERIODO);
  // La primera vez se pregunta de qué querés que se hable; quien ya eligió (o pasó de largo) no la ve más.
  // En las versiones 1 y 2 la ventana se abre sola hasta que armás tu recorte ("Ahora no" la cierra
  // por esta visita). En la 0 no se pregunta nada.
  var botonPerfil = document.getElementById("perfil");
  if (!VERSION) botonPerfil.hidden = true;
  else botonPerfil.innerHTML = L("Mis ejemplos", "My picks");
  var omitida = false;
  try { omitida = sessionStorage.getItem("news405-ahora-no") === String(VERSION); } catch (e) {}
  if (VERSION && !(PERFIL && PERFIL.v === VERSION) && !omitida) abrirBienvenida();
})();
`;

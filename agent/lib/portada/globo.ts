// El globo de la portada, sin librerías de mapas: una esfera en proyección ortográfica dibujada con
// trama (dither ordenado de Bayer 4×4) de grano fino, con luz de arriba a la izquierda.
//
// Cómo se dibuja:
//   1. Los continentes y las fronteras salen de world-atlas (Natural Earth, dominio público). Se
//      rasterizan una sola vez en una máscara equirectangular: un byte por píxel (0 agua, 1 tierra,
//      2 frontera).
//   2. Cada cuadro recorre la esfera celda por celda (una celda = 1 px de pantalla), mira qué lugar cae
//      ahí en la máscara y prende o apaga la celda según la luz y la trama. La geometría por píxel se
//      precalcula (ver prepararTabla), así que girar cuesta poco.
//   3. Arriba se dibujan, nítidos, los puntos de noticias, la edición, la selección y los arcos.
//
// Es JavaScript plano dentro de String.raw (sin comillas invertidas ni "$" seguido de llave). Define
// crearGlobo(opciones), que usa cliente.ts.

export const GLOBO = String.raw`
function crearGlobo(o) {
  "use strict";
  var DATOS = "https://cdn.jsdelivr.net/npm/world-atlas@2/";
  var CELDA = 1;                       // px de pantalla por celda de trama
  var ZOOM_MAX = 6;
  var BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(function (v) { return (v + 0.5) / 16; });
  var LUZ = normalizar([-0.5, 0.55, 0.68]);
  // Colores de la trama (ABGR, para escribir directo en el buffer).
  var C_TIERRA = abgr(226, 226, 222), C_TIERRA_SOMBRA = abgr(70, 70, 68), C_AGUA = abgr(48, 48, 48);
  var C_FRONTERA = abgr(120, 120, 118), C_BORDE = abgr(90, 90, 90);
  var R0 = 0.44;                       // radio del globo, en fracción del lado

  var caja = o.contenedor, quieto = o.quieto, movil = o.movil;
  var lienzo = document.createElement("canvas");
  var ctx = lienzo.getContext("2d");
  var trama = document.createElement("canvas"), tctx = trama.getContext("2d");
  caja.appendChild(lienzo);

  var estado = { lon: -30, lat: 18, k: 1 };
  var lado = 0, dpr = 1, N = 0, img = null, px = null;
  var mascara = null, MW = 0, MH = 0;
  var ciudades = [], edicion = [], sel = null, arcos = [], resaltada = null;
  var blancos = [];                    // puntos dibujados, para saber qué se toca
  var tocado = -1e9, vuelo = null, cuadroPedido = false, ultimo = 0;

  function normalizar(v) { var m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; }
  function abgr(r, g, b) { return (255 << 24) | (b << 16) | (g << 8) | r; }
  var RAD = Math.PI / 180;

  // ---------- tamaño ----------
  function medir() {
    var w = Math.floor(caja.clientWidth);
    if (!w || w === lado) return;
    lado = w; dpr = Math.min(window.devicePixelRatio || 1, 2);
    lienzo.width = lienzo.height = Math.round(lado * dpr);
    lienzo.style.width = lienzo.style.height = lado + "px";
    N = Math.floor(lado / CELDA);
    trama.width = trama.height = N;
    img = tctx.createImageData(N, N);
    px = new Uint32Array(img.data.buffer);
    pedir();
  }
  if (window.ResizeObserver) new ResizeObserver(medir).observe(caja); else window.addEventListener("resize", medir);

  // ---------- datos de tierra ----------
  // TopoJSON mínimo: los arcos vienen cuantizados y en diferencias.
  function arcosDe(topo) {
    var t = topo.transform;
    return topo.arcs.map(function (arco) {
      var x = 0, y = 0;
      return arco.map(function (p) { x += p[0]; y += p[1]; return [x * t.scale[0] + t.translate[0], y * t.scale[1] + t.translate[1]]; });
    });
  }
  function anillo(arcos, indices) {
    var pts = [];
    indices.forEach(function (i) {
      var a = i < 0 ? arcos[~i].slice().reverse() : arcos[i];
      for (var j = pts.length ? 1 : 0; j < a.length; j++) pts.push(a[j]);
    });
    return pts;
  }
  function poligonos(g) { return g.type === "Polygon" ? [g.arcs] : g.type === "MultiPolygon" ? g.arcs : []; }

  function rasterizar(tierra, paises) {
    MW = movil ? 2048 : 4096; MH = MW / 2;
    var c = document.createElement("canvas"); c.width = MW; c.height = MH;
    var g = c.getContext("2d");
    var X = function (lon) { return (lon + 180) / 360 * MW; }, Y = function (lat) { return (90 - lat) / 180 * MH; };

    // Tierra: blanco sobre negro. La Antártida cierra contra el borde de abajo.
    g.fillStyle = "#000"; g.fillRect(0, 0, MW, MH);
    g.fillStyle = "#fff";
    var at = arcosDe(tierra);
    tierra.objects.land.geometries.forEach(function (geo) {
      poligonos(geo).forEach(function (poli) {
        g.beginPath();
        poli.forEach(function (idx) {
          anillo(at, idx).forEach(function (p, i) { if (i) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1])); });
          g.closePath();
        });
        g.fill("evenodd");
      });
    });
    g.fillRect(0, Y(-85), MW, MH);

    // Fronteras: los arcos que comparten dos países (las costas no son frontera).
    var ap = arcosDe(paises), usos = new Uint8Array(ap.length);
    paises.objects.countries.geometries.forEach(function (geo) {
      poligonos(geo).forEach(function (poli) { poli.forEach(function (idx) { idx.forEach(function (i) { usos[i < 0 ? ~i : i]++; }); }); });
    });
    g.strokeStyle = "rgb(0,0,255)"; g.lineWidth = movil ? 1 : 1.6;
    g.beginPath();
    ap.forEach(function (a, i) {
      if (usos[i] < 2) return;
      a.forEach(function (p, j) {
        if (j && Math.abs(p[0] - a[j - 1][0]) < 180) g.lineTo(X(p[0]), Y(p[1])); else g.moveTo(X(p[0]), Y(p[1]));
      });
    });
    g.stroke();

    var d = g.getImageData(0, 0, MW, MH).data;
    mascara = new Uint8Array(MW * MH);
    for (var i = 0, j = 0; i < mascara.length; i++, j += 4) mascara[i] = d[j + 2] > 140 && d[j] < 140 ? 2 : d[j] > 127 ? 1 : 0;
    pedir();
  }

  Promise.all(["land-50m.json", "countries-110m.json"].map(function (f) {
    return fetch(DATOS + f).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); });
  })).then(function (t) { rasterizar(t[0], t[1]); }).catch(function () {
    if (o.alFallar) o.alFallar();
  });

  // ---------- proyección ----------
  function radio() { return lado * R0 * estado.k; }
  // Lugar → pantalla (px CSS). Devuelve null si cae del otro lado del globo.
  function proyectar(lon, lat) {
    var f = lat * RAD, l = (lon - estado.lon) * RAD, f0 = estado.lat * RAD;
    var cosc = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    if (cosc < 0) return null;
    var r = radio();
    return { x: lado / 2 + r * Math.cos(f) * Math.sin(l), y: lado / 2 - r * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l)), z: cosc };
  }

  // ---------- dibujo ----------
  function pedir() { if (!cuadroPedido) { cuadroPedido = true; requestAnimationFrame(cuadro); } }

  function cuadro(t) {
    cuadroPedido = false;
    var dt = ultimo ? Math.min(t - ultimo, 64) : 16; ultimo = t;
    // Gira siempre, despacio: 4° por segundo (2° con una ciudad elegida). Se frena mientras se lo
    // arrastra y retoma apenas se lo suelta.
    var gira = !quieto && !arrastre && !document.hidden;
    if (vuelo) animarVuelo(t);
    else if (gira) estado.lon += dt * (sel ? 0.002 : 0.004);
    if (!lado) return;
    pintarTrama();
    pintarEncima();
    if (vuelo || !quieto) pedir();
  }

  // La geometría de cada píxel (qué latitud cae ahí, cuánta luz recibe, qué umbral de trama le toca)
  // depende de la latitud del centro, del zoom y del tamaño, no de la longitud. Se calcula una vez y,
  // mientras el globo solo gira, cada cuadro apenas desplaza la longitud y mira la máscara.
  var tabla = null;
  function prepararTabla() {
    var clave = N + "|" + estado.lat + "|" + estado.k + "|" + MW;
    if (tabla && tabla.clave === clave) return tabla;
    var r = N * R0 * estado.k, c = N / 2, f0 = estado.lat * RAD, s0 = Math.sin(f0), c0 = Math.cos(f0);
    var borde = Math.min(1, 1.6 / r) * 2, ancho = MW || 1, alto = MH || 1;
    var cap = Math.ceil(Math.PI * r * r) + 4 * N;
    var t = { clave: clave, n: 0, pix: new Int32Array(cap), u: new Float32Array(cap), fila: new Int32Array(cap), tierra: new Uint32Array(cap), agua: new Uint32Array(cap) };
    var y0 = Math.max(0, Math.floor(c - r - 2)), y1 = Math.min(N, Math.ceil(c + r + 2));
    for (var y = y0; y < y1; y++) {
      var ny = (c - y - 0.5) / r, by = (y & 3) << 2;
      for (var x = 0; x < N; x++) {
        var nx = (x + 0.5 - c) / r, r2 = nx * nx + ny * ny;
        if (r2 > 1) continue;
        var i = t.n++, z = Math.sqrt(1 - r2);
        var luz = Math.max(0, nx * LUZ[0] + ny * LUZ[1] + z * LUZ[2]), umbral = BAYER[by | (x & 3)];
        var lat = Math.asin(z * s0 + ny * c0) / RAD, my = Math.min(alto - 1, Math.floor((90 - lat) / 180 * alto));
        t.pix[i] = y * N + x;
        t.u[i] = Math.atan2(nx, z * c0 - ny * s0) / RAD / 360 * ancho;
        t.fila[i] = my * ancho;
        if (r2 > 1 - borde) { t.tierra[i] = t.agua[i] = C_BORDE; continue; }   // el contorno de la esfera
        t.tierra[i] = 0.18 + luz * 0.95 > umbral ? C_TIERRA : 0.06 + luz * 0.5 > umbral ? C_TIERRA_SOMBRA : 0;
        t.agua[i] = luz * 0.22 > umbral ? C_AGUA : 0;
      }
    }
    return (tabla = t);
  }

  function pintarTrama() {
    var t = prepararTabla(), verFronteras = estado.k > 1.35;
    px.fill(0);
    if (!mascara) for (var j = 0; j < t.n; j++) px[t.pix[j]] = t.agua[j];
    else {
      var corrida = (estado.lon + 180) / 360 * MW, mod = MW - 1;
      for (var i = 0; i < t.n; i++) {
        var m = mascara[t.fila[i] + (((t.u[i] + corrida) | 0) & mod)];
        px[t.pix[i]] = m === 0 ? t.agua[i] : m === 2 && verFronteras && t.tierra[i] !== C_BORDE ? C_FRONTERA : t.tierra[i];
      }
    }
    tctx.putImageData(img, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(trama, 0, 0, N * CELDA * dpr, N * CELDA * dpr);
  }

  function cuadrado(x, y, s, relleno, borde, ancho) {
    ctx.beginPath(); ctx.rect(Math.round(x - s / 2), Math.round(y - s / 2), s, s);
    if (relleno) { ctx.fillStyle = relleno; ctx.fill(); }
    if (borde) { ctx.lineWidth = ancho || 1; ctx.strokeStyle = borde; ctx.stroke(); }
  }

  function pintarEncima() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    blancos = [];

    // Arcos de círculo máximo: unen los lugares de una misma historia.
    ctx.setLineDash([2, 4]); ctx.lineWidth = 1.2; ctx.strokeStyle = "#ff2400";
    arcos.forEach(function (linea) {
      ctx.beginPath(); var antes = null;
      linea.forEach(function (p) {
        var q = proyectar(p[0], p[1]);
        if (q && antes) ctx.lineTo(q.x, q.y); else if (q) ctx.moveTo(q.x, q.y);
        antes = q;
      });
      ctx.stroke();
    });
    ctx.setLineDash([]);

    // Noticias por ciudad: cuadrados que crecen con la cantidad. Blancos si alguna llegó a portada.
    var rotulos = [];
    ciudades.forEach(function (c) {
      var q = proyectar(c.lon, c.lat); if (!q) return;
      var s = Math.min(14, 4 + 2.2 * Math.sqrt(c.n)), activa = c.ciudad === resaltada;
      cuadrado(q.x, q.y, s, c.p ? "#f2f2f2" : "#8c8c8c", activa ? "#ff2400" : "#000", activa ? 2 : 1);
      blancos.push({ x: q.x, y: q.y, r: s / 2 + 5, tipo: "ciudad", d: c });
      if (c.n >= 2 || activa) rotulos.push({ x: q.x + s / 2 + 5, y: q.y, t: c.ciudad + "  " + c.n, peso: c.n + (activa ? 1000 : 0), activa: activa });
    });
    edicion.forEach(function (e, i) {
      var q = proyectar(e.lon, e.lat); if (!q) return;
      cuadrado(q.x + 6, q.y - 6, 6, "#ff2400", "#000", 1);
      blancos.push({ x: q.x + 6, y: q.y - 6, r: 9, tipo: "edicion", d: e, i: i });
    });
    if (sel) { var q = proyectar(sel.lon, sel.lat); if (q) cuadrado(q.x, q.y, 22, null, "#ff2400", 1.5); }

    // Rótulos sin pisarse: primero los de más noticias.
    ctx.font = "500 10.5px " + o.fuente;
    ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    var ocupado = [], maximo = estado.k < 1.5 ? 6 : 30;
    rotulos.sort(function (a, b) { return b.peso - a.peso; }).forEach(function (r) {
      if (ocupado.length >= maximo) return;
      var w = ctx.measureText(r.t).width, caja = [r.x - 2, r.y - 8, r.x + w + 2, r.y + 8];
      if (caja[2] > lado - 4) return;
      for (var i = 0; i < ocupado.length; i++) { var b = ocupado[i]; if (caja[0] < b[2] && caja[2] > b[0] && caja[1] < b[3] && caja[3] > b[1]) return; }
      ocupado.push(caja);
      ctx.lineWidth = 3; ctx.strokeStyle = "#000"; ctx.strokeText(r.t, r.x, r.y);
      ctx.fillStyle = r.activa ? "#ff2400" : "#d6d6d6"; ctx.fillText(r.t, r.x, r.y);
    });
  }

  // ---------- vuelo hacia un lugar ----------
  function volar(lon, lat, k) {
    var d = ((lon - estado.lon) % 360 + 540) % 360 - 180;   // por el camino corto
    vuelo = { t0: 0, de: { lon: estado.lon, lat: estado.lat, k: estado.k }, a: { lon: estado.lon + d, lat: Math.max(-60, Math.min(70, lat)), k: k } };
    pedir();
  }
  function animarVuelo(t) {
    if (!vuelo.t0) vuelo.t0 = t;
    var u = Math.min(1, (t - vuelo.t0) / (quieto ? 1 : 900)), e = u < 0.5 ? 2 * u * u : 1 - Math.pow(-2 * u + 2, 2) / 2;
    estado.lon = vuelo.de.lon + (vuelo.a.lon - vuelo.de.lon) * e;
    estado.lat = vuelo.de.lat + (vuelo.a.lat - vuelo.de.lat) * e;
    estado.k = vuelo.de.k + (vuelo.a.k - vuelo.de.k) * e;
    if (u >= 1) vuelo = null;
  }

  // ---------- gestos ----------
  function quien(ev) {
    var b = lienzo.getBoundingClientRect(), x = ev.clientX - b.left, y = ev.clientY - b.top, mejor = null, dm = 1e9;
    // La marca de la edición está pegada a su ciudad: solo gana si se la toca justo encima; si no, la ciudad.
    blancos.forEach(function (h) {
      var d = Math.hypot(h.x - x, h.y - y) + (h.tipo === "edicion" ? 5 : 0);
      if (d < h.r && d < dm) { dm = d; mejor = h; }
    });
    return mejor;
  }
  var punteros = {}, arrastre = null;
  lienzo.addEventListener("pointerdown", function (ev) {
    punteros[ev.pointerId] = { x: ev.clientX, y: ev.clientY };
    arrastre = { x: ev.clientX, y: ev.clientY, movio: 0 };
    lienzo.setPointerCapture(ev.pointerId);
  });
  lienzo.addEventListener("pointermove", function (ev) {
    var p = punteros[ev.pointerId];
    if (!p) {
      var h = quien(ev);
      lienzo.style.cursor = h ? "pointer" : "grab";
      o.alPasar(h ? h : null, ev);
      return;
    }
    var ids = Object.keys(punteros);
    if (ids.length === 2) {                                     // pellizco: zoom
      var otro = punteros[ids[0] == ev.pointerId ? ids[1] : ids[0]];
      var antes = Math.hypot(p.x - otro.x, p.y - otro.y), ahora = Math.hypot(ev.clientX - otro.x, ev.clientY - otro.y);
      if (antes > 0) zoom(ahora / antes);
    } else {                                                    // arrastre: gira
      var r = radio();
      estado.lon -= (ev.clientX - p.x) / r / RAD;
      estado.lat = Math.max(-70, Math.min(75, estado.lat + (ev.clientY - p.y) / r / RAD));
      arrastre.movio += Math.abs(ev.clientX - p.x) + Math.abs(ev.clientY - p.y);
    }
    p.x = ev.clientX; p.y = ev.clientY;
    tocado = performance.now(); vuelo = null; lienzo.style.cursor = "grabbing";
    o.alPasar(null, ev);
    pedir();
  });
  function soltar(ev) {
    delete punteros[ev.pointerId];
    if (arrastre && arrastre.movio < 6) {
      var h = quien(ev);
      if (h && h.tipo === "ciudad") o.alElegirCiudad(h.d.ciudad);
      if (h && h.tipo === "edicion") o.alElegirEdicion(h.i);
    }
    arrastre = null; lienzo.style.cursor = "grab";
  }
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", function (ev) { delete punteros[ev.pointerId]; arrastre = null; });
  lienzo.addEventListener("pointerleave", function () { o.alPasar(null); });
  lienzo.addEventListener("wheel", function (ev) {
    ev.preventDefault();
    zoom(Math.exp(-ev.deltaY * 0.0015));
  }, { passive: false });

  function zoom(f) {
    estado.k = Math.max(1, Math.min(ZOOM_MAX, estado.k * f));
    tocado = performance.now(); vuelo = null; pedir();
  }

  medir();
  pedir();
  if (document.fonts) document.fonts.ready.then(pedir);   // los rótulos usan Geist Mono

  // ---------- lo que usa cliente.ts ----------
  return {
    // ciudades: [{ ciudad, pais, lat, lon, n, p }]; edicion: [{ lat, lon }]
    datos: function (c, e) { ciudades = c; edicion = e; pedir(); },
    // lugar seleccionado y líneas de arcos ([[lon, lat], ...]); vuela hacia el lugar
    seleccionar: function (lugar, lineas, k) {
      sel = lugar; arcos = lineas || [];
      if (lugar) volar(lugar.lon, lugar.lat, k || 2.4);
      else if (estado.k > 1.6) volar(estado.lon, estado.lat, 1);
      pedir();
    },
    resaltar: function (ciudad) { if (ciudad !== resaltada) { resaltada = ciudad; pedir(); } },
    zoom: function (f) { zoom(f); }
  };
}
`;

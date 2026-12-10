// El globo de la portada, sin librerías de mapas: una esfera en proyección ortográfica dibujada como un
// semitono de imprenta (puntos redondos en una grilla fija de pantalla), con luz de arriba a la izquierda.
//
// Cómo se dibuja:
//   1. Los continentes y las fronteras salen de world-atlas (Natural Earth, dominio público). Se
//      rasterizan una sola vez en una máscara equirectangular: un byte por píxel (0 agua, 1 tierra,
//      2 frontera).
//   2. La pantalla se divide en celdas de 3 o 4 px. Cada cuadro mira qué lugar cae en el centro de cada celda
//      y dibuja ahí un punto: grande y claro en tierra iluminada, chico y oscuro en sombra, apenas un
//      grano en el agua. Se dibuja a la resolución real de la pantalla, con borde suavizado. La geometría
//      por píxel se precalcula (ver prepararTabla), así que girar cuesta poco.
//   3. Arriba se dibujan, nítidos, los puntos de noticias, la edición, la selección y los arcos.
//
// Es JavaScript plano dentro de String.raw (sin comillas invertidas ni "$" seguido de llave). Define
// crearGlobo(opciones), que usa cliente.ts.

export const GLOBO = String.raw`
function crearGlobo(o) {
  "use strict";
  var DATOS = "https://cdn.jsdelivr.net/npm/world-atlas@2/";
  var ZOOM_MAX = 6;
  var LUZ = normalizar([-0.5, 0.55, 0.68]);
  var BANDAS = 24, NIVELES = 4;        // tonos de luz y pasos del borde suavizado de cada punto
  // Paletas (ABGR, para escribir directo en el buffer): [banda de luz * (NIVELES + 1) + nivel].
  var P_TIERRA = paleta(function (l) { return 88 + 160 * l; }, 1, 0.985);
  var P_FRONTERA = paleta(function (l) { return 50 + 70 * l; }, 1, 1);
  var P_AGUA = paleta(function (l) { return 46 + 52 * l; }, 1, 1);
  var R0 = 0.46;                       // radio del globo, en fracción del lado

  var caja = o.contenedor, quieto = o.quieto, movil = o.movil;
  var lienzo = document.createElement("canvas");
  var ctx = lienzo.getContext("2d");
  var trama = document.createElement("canvas"), tctx = trama.getContext("2d");
  caja.appendChild(lienzo);

  var estado = { lon: -30, lat: 18, k: 1 };
  var lado = 0, dpr = 1, N = 0, CEL = 4, img = null, px = null;
  var mascara = null, MW = 0, MH = 0;
  var ciudades = [], edicion = [], sel = null, arcos = [], resaltada = null;
  var blancos = [];                    // puntos dibujados, para saber qué se toca
  var hilos = [], hiloSel = null, verHilos = false, hiloEncima = null, trazos = [];
  var tocado = -1e9, vuelo = null, cuadroPedido = false, ultimo = 0, pintado = 0;

  function normalizar(v) { var m = Math.hypot(v[0], v[1], v[2]); return [v[0] / m, v[1] / m, v[2] / m]; }
  function abgr(r, g, b) { return (255 << 24) | (b << 16) | (g << 8) | r; }
  // Una paleta por tipo de punto: para cada banda de luz, el gris del punto mezclado con el negro del
  // fondo según cuánto cubre el píxel (nivel 0 = vacío).
  function paleta(gris, fr, fb) {
    var p = new Uint32Array(BANDAS * (NIVELES + 1));
    for (var b = 0; b < BANDAS; b++) for (var n = 0; n <= NIVELES; n++) {
      var g = gris((b + 0.5) / BANDAS) * n / NIVELES;
      p[b * (NIVELES + 1) + n] = n ? abgr(Math.round(g * fr), Math.round(g), Math.round(g * fb)) : 0;
    }
    return p;
  }
  var RAD = Math.PI / 180;

  // ---------- tamaño ----------
  function medir() {
    var w = Math.floor(caja.clientWidth);
    if (!w || w === lado) return;
    lado = w; dpr = Math.min(window.devicePixelRatio || 1, 2);
    N = Math.round(lado * dpr);
    CEL = dpr < 1.5 ? 3 : Math.round(2.5 * dpr);   // trama fina: celdas de 3 px en pantallas comunes, de 2,5 en retina
    lienzo.width = lienzo.height = N;
    lienzo.style.width = lienzo.style.height = lado + "px";
    trama.width = trama.height = N;
    img = tctx.createImageData(N, N);
    tabla = null;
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
    // Los anillos que cruzan el antimeridiano (Rusia, la Antártida) saltan de 180 a -180: dibujados tal
    // cual, ese salto es una línea que cruza todo el mapa y deja una franja de tierra, que en el globo
    // se veía como un anillo alrededor del polo. Se "desenrollan" (la longitud sigue de corrido) y se
    // dibujan tres veces, corridos una vuelta a cada lado; el que rodea un polo se cierra por el polo.
    tierra.objects.land.geometries.forEach(function (geo) {
      poligonos(geo).forEach(function (poli) {
        var anillos = poli.map(function (idx) {
          var pts = anillo(at, idx), u = [], prev = 0, vuelta = 0, lat = 0;
          pts.forEach(function (p, i) {
            var lon = p[0] + vuelta;
            if (i && lon - prev > 180) { vuelta -= 360; lon -= 360; }
            else if (i && lon - prev < -180) { vuelta += 360; lon += 360; }
            u.push([lon, p[1]]); prev = lon; lat += p[1];
          });
          if (u.length && Math.abs(u[u.length - 1][0] - u[0][0]) > 180) {
            var polo = lat / u.length < 0 ? -90 : 90;
            u.push([u[u.length - 1][0], polo], [u[0][0], polo]);
          }
          return u;
        });
        [-360, 0, 360].forEach(function (corre) {
          g.beginPath();
          anillos.forEach(function (u) {
            u.forEach(function (p, i) { if (i) g.lineTo(X(p[0] + corre), Y(p[1])); else g.moveTo(X(p[0] + corre), Y(p[1])); });
            g.closePath();
          });
          g.fill("evenodd");
        });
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
    // Gira despacio (4° por segundo) mientras se ve el mundo entero. Con zoom sobre una noticia o un
    // hilo elegido se queda quieto, para que lo que se mira no se vaya; al alejarse, vuelve a girar.
    // Se frena mientras se lo arrastra.
    var gira = !quieto && !arrastre && !document.hidden && estado.k < 1.3 && !hiloSel;
    if (vuelo) animarVuelo(t);
    else if (gira) estado.lon += dt * 0.004;
    if (!lado) return;
    // Girando solo, alcanza con 30 cuadros por segundo.
    if (!vuelo && !arrastre && !quieto && t - pintado < 30) { pedir(); return; }
    var hayMovimiento = gira || vuelo || hilos.length;
    pintado = t;
    pintarTrama();
    pintarEncima(t);
    if (vuelo || (!quieto && hayMovimiento)) pedir();
  }

  // La geometría depende de la latitud del centro, del zoom y del tamaño, no de la longitud. Se calcula
  // una vez: para cada celda, qué latitud cae en su centro, cuánta luz recibe y el radio de su punto en
  // tierra y en agua; para cada píxel, a qué celda pertenece y a qué distancia está de su centro.
  // Mientras el globo solo gira, cada cuadro apenas desplaza la longitud y mira la máscara.
  var tabla = null;
  function prepararTabla() {
    var clave = N + "|" + CEL + "|" + estado.lat + "|" + estado.k + "|" + MW;
    if (tabla && tabla.clave === clave) return tabla;
    var r = N * R0 * estado.k, c = N / 2, f0 = estado.lat * RAD, s0 = Math.sin(f0), c0 = Math.cos(f0);
    var ancho = MW || 1, alto = MH || 1, C = CEL, cols = Math.ceil(N / C);
    var mapa = new Int32Array(cols * cols).fill(-1);
    var nc = 0, u = new Float32Array(cols * cols), fila = new Int32Array(cols * cols), banda = new Uint8Array(cols * cols);
    var rt = new Float32Array(cols * cols), ra = new Float32Array(cols * cols), mm = new Uint8Array(cols * cols);
    for (var cy = 0; cy < cols; cy++) for (var cx = 0; cx < cols; cx++) {
      var nx = ((cx + 0.5) * C - c) / r, ny = (c - (cy + 0.5) * C) / r, r2 = nx * nx + ny * ny;
      if (r2 > 1) continue;
      var z = Math.sqrt(1 - r2), luz = Math.max(0, nx * LUZ[0] + ny * LUZ[1] + z * LUZ[2]);
      var lat = Math.asin(z * s0 + ny * c0) / RAD, k = nc++;
      mapa[cy * cols + cx] = k;
      u[k] = Math.atan2(nx, z * c0 - ny * s0) / RAD / 360 * ancho;
      fila[k] = Math.min(alto - 1, Math.floor((90 - lat) / 180 * alto)) * ancho;
      banda[k] = Math.min(BANDAS - 1, Math.floor(luz * BANDAS));
      // Los puntos se achican hacia el borde de la esfera, como en un semitono impreso sobre una bola.
      var borde = Math.min(1, z * 3);
      rt[k] = 0.43 * C * Math.sqrt(Math.min(1, 0.22 + 0.85 * luz)) * (0.55 + 0.45 * borde);
      ra[k] = C * (0.05 + 0.1 * luz) * borde;
    }
    var maxR = 0.5 * C + 1, cap = Math.min(N * N, Math.ceil(Math.PI * (r + C) * (r + C)) + 4 * N);
    var t = { clave: clave, nuevo: true, nc: nc, u: u, fila: fila, banda: banda, rt: rt, ra: ra, m: mm,
      np: 0, pix: new Int32Array(cap), cel: new Int32Array(cap), d: new Float32Array(cap) };
    var y0 = Math.max(0, Math.floor(c - r - C)), y1 = Math.min(N, Math.ceil(c + r + C));
    for (var y = y0; y < y1; y++) {
      var fy = Math.floor(y / C), dy = y + 0.5 - (fy + 0.5) * C;
      for (var x = 0; x < N; x++) {
        var fx = Math.floor(x / C), kk = mapa[fy * cols + fx];
        if (kk < 0) continue;
        var dx = x + 0.5 - (fx + 0.5) * C, d = Math.sqrt(dx * dx + dy * dy);
        if (d > maxR || t.np >= cap) continue;
        var i = t.np++;
        t.pix[i] = y * N + x; t.cel[i] = kk; t.d[i] = d;
      }
    }
    return (tabla = t);
  }

  function pintarTrama() {
    var t = prepararTabla(), verFronteras = estado.k > 1.35, k, i;
    if (t.nuevo) { px.fill(0); t.nuevo = false; }
    if (mascara) {
      var corrida = (estado.lon + 180) / 360 * MW, mod = MW - 1;
      for (k = 0; k < t.nc; k++) t.m[k] = mascara[t.fila[k] + (((t.u[k] + corrida) | 0) & mod)];
    }
    var paso = NIVELES + 1;
    for (i = 0; i < t.np; i++) {
      k = t.cel[i];
      var m = t.m[k], cub = (m === 0 ? t.ra[k] : t.rt[k]) - t.d[i] + 0.5;
      if (cub <= 0) { px[t.pix[i]] = 0; continue; }
      var nivel = cub >= 1 ? NIVELES : 1 + ((cub * (NIVELES - 1)) | 0);
      var pal = m === 0 ? P_AGUA : m === 2 && verFronteras ? P_FRONTERA : P_TIERRA;
      px[t.pix[i]] = pal[t.banda[k] * paso + nivel];
    }
    tctx.putImageData(img, 0, 0);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, lienzo.width, lienzo.height);

    // Atmósfera: un halo apenas visible y el contorno en una línea fina.
    var r = N * R0 * estado.k, c = N / 2;
    var halo = ctx.createRadialGradient(c, c, r * 0.98, c, c, r * 1.1);
    halo.addColorStop(0, "rgba(255,255,255,0.09)"); halo.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = halo; ctx.beginPath(); ctx.arc(c, c, r * 1.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#000"; ctx.beginPath(); ctx.arc(c, c, r, 0, Math.PI * 2); ctx.fill();
    ctx.drawImage(trama, 0, 0);
    ctx.lineWidth = dpr; ctx.strokeStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath(); ctx.arc(c, c, r + dpr * 0.5, 0, Math.PI * 2); ctx.stroke();
  }

  function circulo(x, y, r, relleno, borde, ancho) {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2);
    if (relleno) { ctx.fillStyle = relleno; ctx.fill(); }
    if (borde) { ctx.lineWidth = ancho || 1; ctx.strokeStyle = borde; ctx.stroke(); }
  }

  // Un punto con altura sobre la superficie (alto en fracción del radio): los hilos se levantan del
  // globo para leerse por encima del semitono. Del otro lado del globo solo se ve lo que asoma.
  function proyectarAlto(lon, lat, alto) {
    var f = lat * RAD, l = (lon - estado.lon) * RAD, f0 = estado.lat * RAD, r0 = radio();
    var cosc = Math.sin(f0) * Math.sin(f) + Math.cos(f0) * Math.cos(f) * Math.cos(l);
    var r = r0 * (1 + alto);
    var x = r * Math.cos(f) * Math.sin(l), y = r * (Math.cos(f0) * Math.sin(f) - Math.sin(f0) * Math.cos(f) * Math.cos(l));
    // Lo que queda del otro lado del globo no se dibuja: el hilo se pierde en el horizonte.
    if (cosc < 0.02) return null;
    return { x: lado / 2 + x, y: lado / 2 - y };
  }
  function angulo(a, b) {
    var f1 = a[1] * RAD, f2 = b[1] * RAD, dl = (b[0] - a[0]) * RAD;
    return Math.acos(Math.max(-1, Math.min(1, Math.sin(f1) * Math.sin(f2) + Math.cos(f1) * Math.cos(f2) * Math.cos(dl))));
  }

  // Hilos: noticias distintas conectadas entre sí. Con "Hilos" prendido se ven todos, finos y en
  // movimiento; el elegido va en rojo y los demás se apagan. Un hilo de una sola ciudad es un anillo.
  function pintarHilos(t) {
    trazos = [];
    var tenue = !verHilos && !hiloSel;   // sin el botón, los hilos se marcan apenas
    var fase = quieto ? 0 : -t * 0.02;
    var orden = hilos.slice().sort(function (a, b) { return (a.id === hiloSel) - (b.id === hiloSel); });
    var anillos = {};   // hilos de una sola ciudad: anillos concéntricos alrededor de ella
    orden.forEach(function (h) {
      var activo = h.id === hiloSel, apagado = hiloSel && !activo;
      var color = activo ? "#ff2400" : apagado ? "rgba(255,255,255,0.16)" : h.id === hiloEncima ? "#fff" : tenue ? "rgba(255,255,255,0.32)" : "rgba(255,255,255,0.8)";
      h.lineas.forEach(function (linea) {
        if (linea.length < 2) return;
        // Los hilos largos (San Francisco–Dubái pasa por el polo) van pegados al globo: con más altura
        // salían de la esfera y se veían como círculos deformes alrededor de los polos.
        var alto = Math.min(0.055, 0.02 + 0.1 * angulo(linea[0], linea[linea.length - 1]) / Math.PI), pts = [];
        ctx.beginPath();
        var antes = null;
        linea.forEach(function (p, i) {
          var q = proyectarAlto(p[0], p[1], alto * Math.sin(Math.PI * i / (linea.length - 1)));
          if (q && antes) ctx.lineTo(q.x, q.y); else if (q) ctx.moveTo(q.x, q.y);
          if (q) pts.push(q);
          antes = q;
        });
        ctx.lineCap = "round";
        ctx.strokeStyle = color; ctx.lineWidth = activo ? 2.6 : h.id === hiloEncima ? 2.2 : tenue ? 1.3 : 1.7;
        ctx.setLineDash(activo ? [] : [5, 4]); ctx.lineDashOffset = fase;
        ctx.stroke();
        // El elegido lleva un pulso que viaja por el hilo.
        if (activo) {
          ctx.strokeStyle = "#ffd2c7"; ctx.lineWidth = 3.2; ctx.setLineDash([14, 60]); ctx.lineDashOffset = fase * 2.5;
          ctx.stroke();
        }
        ctx.setLineDash([]);
        trazos.push({ id: h.id, nombre: h.nombre, n: h.n, pts: pts });
      });
      h.nodos.forEach(function (c) {
        var q = proyectar(c.lon, c.lat); if (!q) return;
        var clave = c.lon.toFixed(1) + "," + c.lat.toFixed(1), k = anillos[clave] = (anillos[clave] || 0) + 1;
        var r = 7 + 4 * k + (activo && !quieto ? 1.5 * Math.sin(t / 260) : 0);
        ctx.setLineDash(activo ? [] : [2, 3]); ctx.lineDashOffset = fase;
        circulo(q.x, q.y, r, null, color, activo ? 2.2 : 1.4);
        ctx.setLineDash([]);
        trazos.push({ id: h.id, nombre: h.nombre, n: h.n, x: q.x, y: q.y, r: r });
      });
    });
  }

  function pintarEncima(t) {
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
    pintarHilos(t || 0);

    // Noticias por ciudad, como en el video: un punto chico con su nombre y la cantidad al lado. Donde
    // pesan más noticias, anillos de radar alrededor (uno con 2, dos con 4, tres con 8). Blanco si alguna
    // llegó al recorte, gris si está solo en la ampliada. La ciudad elegida y la de la edición, en rojo, con
    // una mira de esquinas, su número de seguimiento y sus coordenadas.
    var rotulos = [], marcas = [], deEdicion = {}, ROJO = "#ff2400";
    edicion.forEach(function (e, i) { deEdicion[e.lat.toFixed(1) + "," + e.lon.toFixed(1)] = i; });
    var conEdicion = function (c) { return deEdicion[c.lat.toFixed(1) + "," + c.lon.toFixed(1)]; };
    var radar = function (x, y, n, color) {
      var k = n >= 8 ? 3 : n >= 4 ? 2 : n >= 2 ? 1 : 0;
      for (var a = 1; a <= k; a++) {
        if (a === k && k > 1) ctx.setLineDash([2, 3]);
        circulo(x, y, 3 + 5.5 * a, null, color, 1);
        ctx.setLineDash([]);
      }
      return 3 + 5.5 * k;
    };
    var miras = [];
    ciudades.forEach(function (c, i) {
      var q = proyectar(c.lon, c.lat); if (!q) return;
      var activa = c.ciudad === resaltada || (sel && sel.ciudad === c.ciudad), ed = conEdicion(c) !== undefined;
      var tono = activa || ed ? ROJO : c.p ? "#f4f4f2" : "#9a9a98";
      var aro = activa || ed ? "rgba(255,36,0,0.6)" : c.p ? "rgba(244,244,242,0.42)" : "rgba(154,154,152,0.4)";
      var fuera = Math.max(6, radar(q.x, q.y, c.n, aro));
      circulo(q.x, q.y, 4.4, "#000");
      circulo(q.x, q.y, 2.8, tono);
      marcas.push([q.x - fuera, q.y - fuera, q.x + fuera, q.y + fuera]);
      blancos.push({ x: q.x, y: q.y, r: fuera + 3, tipo: "ciudad", d: c });
      if (activa) miras.push({ q: q, c: c, i: i });
      rotulos.push({ x: q.x + 8, y: q.y, nombre: c.nombre || c.ciudad, n: String(c.n), peso: c.n + (activa ? 1000 : 0) + (ed ? 50 : 0), activa: activa, ed: ed });
    });
    // Las notas de la edición en un lugar sin otras noticias: el punto rojo con un anillo.
    edicion.forEach(function (e, i) {
      var q = proyectar(e.lon, e.lat); if (!q) return;
      blancos.push({ x: q.x, y: q.y, r: 10, tipo: "edicion", d: e, i: i });
      var suelta = !ciudades.some(function (c) { return conEdicion(c) === i; });
      if (suelta) { circulo(q.x, q.y, 4.4, "#000"); circulo(q.x, q.y, 2.8, ROJO); circulo(q.x, q.y, 8.5, null, "rgba(255,36,0,0.6)", 1); }
    });
    if (sel && !miras.length) { var qs = proyectar(sel.lon, sel.lat); if (qs) miras.push({ q: qs, c: sel, i: -1 }); }

    // La mira: líneas finas que cruzan el globo, esquinas alrededor del punto, el número de seguimiento
    // con las coordenadas arriba y el nombre con las coordenadas abajo.
    ctx.font = "500 10px " + o.fuente; ctx.textBaseline = "middle"; ctx.lineJoin = "round";
    miras.forEach(function (m) {
      var x = Math.round(m.q.x) + 0.5, y = Math.round(m.q.y) + 0.5, L = 13, t2 = 5;
      ctx.strokeStyle = "rgba(255,36,0,0.28)"; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(lado, y); ctx.moveTo(x, 0); ctx.lineTo(x, lado); ctx.stroke();
      ctx.strokeStyle = ROJO; ctx.lineWidth = 1.4; ctx.beginPath();
      [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (s) {
        ctx.moveTo(x + s[0] * L, y + s[1] * (L - t2)); ctx.lineTo(x + s[0] * L, y + s[1] * L); ctx.lineTo(x + s[0] * (L - t2), y + s[1] * L);
      });
      ctx.stroke();
      var coord = Math.abs(m.c.lat).toFixed(2) + (m.c.lat >= 0 ? "N " : "S ") + ("00" + Math.abs(m.c.lon).toFixed(2)).slice(-6) + (m.c.lon >= 0 ? "E" : "W");
      var tag = (m.i >= 0 ? "TRK " + ("0" + (m.i + 1)).slice(-2) + " · " : "") + coord;
      var w = ctx.measureText(tag).width + 10, tx = Math.min(lado - w - 2, x - L), ty = y - L - 13;
      ctx.fillStyle = "rgba(0,0,0,0.85)"; ctx.fillRect(tx, ty - 7, w, 14);
      ctx.strokeStyle = ROJO; ctx.lineWidth = 1; ctx.strokeRect(tx + 0.5, ty - 6.5, w - 1, 13);
      ctx.fillStyle = ROJO; ctx.fillText(tag, tx + 5, ty);
      marcas.push([tx, ty - 7, tx + w, ty + 7], [x - L, y - L, x + L, y + L]);
    });

    // Rótulos sin pisarse entre sí ni con los marcadores: primero los de más noticias. El nombre en
    // blanco y la cantidad en gris, con un halo negro para leerse sobre el semitono.
    ctx.font = "500 11px " + o.fuente;
    var ocupado = marcas.slice(), puestos = 0, maximo = estado.k < 1.5 ? 8 : 30;
    rotulos.sort(function (a, b) { return b.peso - a.peso; }).forEach(function (r) {
      if (puestos >= maximo) return;
      var w1 = ctx.measureText(r.nombre).width, w = w1 + 5 + ctx.measureText(r.n).width, caja = [r.x - 1, r.y - 7, r.x + w + 1, r.y + 7];
      if (caja[2] > lado - 4) return;
      for (var i = 0; i < ocupado.length; i++) {
        var b = ocupado[i];
        // El marcador propio (y su radar) no cuenta.
        if (b[0] < r.x && b[2] > r.x - 10 && b[1] < r.y && b[3] > r.y && Math.abs((b[0] + b[2]) / 2 - (r.x - 8)) < 1) continue;
        if (caja[0] < b[2] && caja[2] > b[0] && caja[1] < b[3] && caja[3] > b[1]) return;
      }
      ocupado.push(caja); puestos++;
      ctx.lineWidth = 4; ctx.strokeStyle = "#000";
      ctx.strokeText(r.nombre, r.x, r.y); ctx.strokeText(r.n, r.x + w1 + 5, r.y);
      ctx.fillStyle = r.activa || r.ed ? ROJO : "#ececea"; ctx.fillText(r.nombre, r.x, r.y);
      ctx.fillStyle = r.activa || r.ed ? "#ff7a5c" : "#8a8a88"; ctx.fillText(r.n, r.x + w1 + 5, r.y);
    });
    if (o.alMirar) o.alMirar(estado.lat, ((estado.lon % 360) + 540) % 360 - 180, estado.k);
  }

  // El hilo más cerca del puntero (a menos de 10 px de un tramo o de un anillo), o null.
  function hiloEn(x, y) {
    var mejor = null, dm = 10;
    trazos.forEach(function (tr) {
      if (tr.pts) {
        for (var i = 1; i < tr.pts.length; i++) {
          var a = tr.pts[i - 1], b = tr.pts[i], dx = b.x - a.x, dy = b.y - a.y, l2 = dx * dx + dy * dy;
          var u = l2 ? Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / l2)) : 0;
          var d = Math.hypot(a.x + u * dx - x, a.y + u * dy - y);
          if (d < dm) { dm = d; mejor = tr; }
        }
      } else {
        var dr = Math.abs(Math.hypot(tr.x - x, tr.y - y) - tr.r);
        if (dr < dm) { dm = dr; mejor = tr; }
      }
    });
    return mejor ? { tipo: "hilo", d: { id: mejor.id, nombre: mejor.nombre, n: mejor.n } } : null;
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
    return mejor || hiloEn(x, y);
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
      var h = quien(ev), sobre = h && h.tipo === "hilo" ? h.d.id : null;
      if (sobre !== hiloEncima) { hiloEncima = sobre; pedir(); }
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
      if (h && h.tipo === "hilo" && o.alElegirHilo) o.alElegirHilo(h.d.id);
      if (!h && o.alVacio) o.alVacio();
    }
    arrastre = null; lienzo.style.cursor = "grab";
  }
  lienzo.addEventListener("pointerup", soltar);
  lienzo.addEventListener("pointercancel", function (ev) { delete punteros[ev.pointerId]; arrastre = null; });
  lienzo.addEventListener("pointerleave", function () { o.alPasar(null); if (hiloEncima) { hiloEncima = null; pedir(); } });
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
    // hilos: [{ id, nombre, n, lineas: [[[lon, lat], ...]], nodos: [{ lon, lat, n }] }]
    hilos: function (lista, elegido, ver) { hilos = lista || []; hiloSel = elegido || null; verHilos = !!ver; pedir(); },
    mirar: function (lon, lat, k) { volar(lon, lat, k || 1); },
    resaltar: function (ciudad) { if (ciudad !== resaltada) { resaltada = ciudad; pedir(); } },
    zoom: function (f) { zoom(f); }
  };
}
`;

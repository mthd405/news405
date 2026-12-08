// Vista previa local, sin gastar en el modelo: levanta http://localhost:4050 con
//   /                            la portada, con la edición de prueba y el radar real de hoy
//   /eve/v1/diario/radar.json    el radar (tarda unos 15 segundos la primera vez)
//   /eve/v1/diario/e/5           la edición de prueba en su formato de página
// Uso: npm run vista-previa
import { createServer } from "node:http";
import { EDICION_PRUEBA } from "../agent/lib/edicion-prueba";
import { notasDeEdiciones, renderPortada } from "../agent/lib/portada";
import { radar } from "../agent/lib/radar";
import { renderEdicion } from "../agent/lib/render";

const PUERTO = Number(process.env.PORT ?? 4050);
const PORTADA = renderPortada({ edicion: notasDeEdiciones([EDICION_PRUEBA]), prueba: true });

createServer(async (req, res) => {
  const url = new URL(req.url ?? "/", `http://localhost:${PUERTO}`);
  try {
    if (url.pathname === "/" || url.pathname === "/eve/v1/diario") {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(PORTADA);
    } else if (url.pathname === "/eve/v1/diario/mercados.json") {
      const { mercados } = await import("../agent/lib/mercados");
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(await mercados()));
    } else if (url.pathname === "/eve/v1/diario/radar.json") {
      res.writeHead(200, { "content-type": "application/json" }).end(JSON.stringify(await radar([168, 720].includes(Number(url.searchParams.get("horas"))) ? Number(url.searchParams.get("horas")) : 48)));
    } else if (url.pathname.startsWith("/eve/v1/diario/e/")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(renderEdicion(EDICION_PRUEBA, [0, 1, 2, 3, 4, 5], true));
    } else {
      res.writeHead(404).end("no");
    }
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
}).listen(PUERTO, () => console.log(`Vista previa en http://localhost:${PUERTO}`));

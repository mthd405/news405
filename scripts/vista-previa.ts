// Vista previa local, sin gastar en el modelo: levanta http://localhost:4050 con
//   /                            la portada, con la edición del día y el radar real de hoy
//   /eve/v1/diario/radar.json    el radar (tarda unos 15 segundos la primera vez)
//   /eve/v1/diario/e/5           la edición del día en su formato de página
// Uso: npm run vista-previa
import { createServer } from "node:http";
import { EDICION_DEL_DIA } from "../agent/lib/edicion-del-dia";
import { notasDeEdiciones, renderPortada } from "../agent/lib/portada";
import { radar } from "../agent/lib/radar";
import { renderEdicion } from "../agent/lib/render";

const PUERTO = Number(process.env.PORT ?? 4050);
const PORTADA = renderPortada({ edicion: notasDeEdiciones([EDICION_DEL_DIA]) });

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
    } else if (url.pathname === "/eve/v1/diario/intereses" && req.method === "POST") {
      // La única ruta que usa el modelo (uno chico, una llamada por lector). Credenciales de .env.local.
      try { process.loadEnvFile(".env.local"); } catch { /* sin credenciales: la página cae a la lista */ }
      const { leerIntereses, MAX_TEXTO } = await import("../agent/lib/intereses");
      let cuerpo = "";
      for await (const c of req) cuerpo += c;
      const texto = String((JSON.parse(cuerpo || "{}") as { texto?: string }).texto ?? "").trim().slice(0, MAX_TEXTO);
      const l = texto.length >= 8 ? await leerIntereses(texto) : null;
      res.writeHead(l ? 200 : 400, { "content-type": "application/json" }).end(JSON.stringify(l ?? { error: "corto" }));
    } else if (url.pathname.startsWith("/eve/v1/diario/e/")) {
      res.writeHead(200, { "content-type": "text/html; charset=utf-8" }).end(renderEdicion(EDICION_DEL_DIA, [0, 1, 2, 3, 4, 5]));
    } else {
      res.writeHead(404).end("no");
    }
  } catch (e) {
    res.writeHead(500).end(String(e));
  }
}).listen(PUERTO, () => console.log(`Vista previa en http://localhost:${PUERTO}`));

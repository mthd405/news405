// Cotizaciones para la franja de arriba de la portada: índices, acciones que le importan al estudio y
// las criptos principales. Fuentes gratis y sin clave: Yahoo Finance (gráfico diario) y CoinGecko.
// Se piden a lo sumo cada 5 minutos; si una falla, esa queda afuera y las demás siguen.

export interface Cotizacion {
  id: string;
  nombre: string;
  precio: number;
  cambio: number | null; // variación porcentual del día
  moneda: string;
  url: string;
  tipo: "indice" | "accion" | "cripto";
}

const YAHOO: Array<[string, string, Cotizacion["tipo"]]> = [
  ["^GSPC", "S&P 500", "indice"],
  ["^IXIC", "Nasdaq", "indice"],
  ["^DJI", "Dow Jones", "indice"],
  ["ANT", "Anthropic", "accion"],
  ["NVDA", "Nvidia", "accion"],
  ["TSLA", "Tesla", "accion"],
  ["AAPL", "Apple", "accion"],
  ["GOOGL", "Alphabet", "accion"],
  ["MSFT", "Microsoft", "accion"],
  ["META", "Meta", "accion"],
  ["ADBE", "Adobe", "accion"],
  ["FIG", "Figma", "accion"],
  ["AMZN", "Amazon", "accion"],
  ["XOM", "ExxonMobil", "accion"],
];

const CRIPTO: Array<[string, string, string]> = [
  ["bitcoin", "BTC", "Bitcoin"],
  ["ethereum", "ETH", "Ethereum"],
  ["solana", "SOL", "Solana"],
  ["binancecoin", "BNB", "BNB"],
  ["monero", "XMR", "Monero"],
];

async function json(url: string): Promise<unknown> {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 news405" }, signal: AbortSignal.timeout(8000) });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  return res.json();
}

async function yahoo([simbolo, nombre, tipo]: (typeof YAHOO)[number]): Promise<Cotizacion> {
  const d = (await json(`https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(simbolo)}?range=1d&interval=1d`)) as {
    chart: { result: Array<{ meta: { regularMarketPrice: number; chartPreviousClose?: number; previousClose?: number; currency: string } }> };
  };
  const m = d.chart.result[0].meta;
  const antes = m.chartPreviousClose ?? m.previousClose;
  return {
    id: simbolo,
    nombre,
    precio: m.regularMarketPrice,
    cambio: antes ? ((m.regularMarketPrice - antes) / antes) * 100 : null,
    moneda: m.currency,
    url: `https://finance.yahoo.com/quote/${encodeURIComponent(simbolo)}`,
    tipo,
  };
}

async function criptos(): Promise<Cotizacion[]> {
  const ids = CRIPTO.map((c) => c[0]).join(",");
  const d = (await json(`https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd&include_24hr_change=true`)) as Record<
    string,
    { usd: number; usd_24h_change?: number }
  >;
  return CRIPTO.filter(([id]) => d[id]).map(([id, simbolo]) => ({
    id: simbolo,
    nombre: simbolo,
    precio: d[id].usd,
    cambio: d[id].usd_24h_change ?? null,
    moneda: "USD",
    url: `https://www.coingecko.com/en/coins/${id}`,
    tipo: "cripto" as const,
  }));
}

let cache: { t: number; datos: Promise<{ generado: string; cotizaciones: Cotizacion[] }> } | null = null;

export function mercados() {
  if (cache && Date.now() - cache.t < 5 * 60 * 1000) return cache.datos;
  const datos = (async () => {
    const [acciones, cripto] = await Promise.all([
      Promise.allSettled(YAHOO.map(yahoo)),
      criptos().catch(() => [] as Cotizacion[]),
    ]);
    const ok = acciones.flatMap((r) => (r.status === "fulfilled" ? [r.value] : []));
    // Índices primero, después las criptos y las acciones.
    const cotizaciones = [...ok.filter((c) => c.tipo === "indice"), ...cripto, ...ok.filter((c) => c.tipo === "accion")];
    return { generado: new Date().toISOString(), cotizaciones };
  })();
  cache = { t: Date.now(), datos };
  datos.catch(() => (cache = null));
  return datos;
}

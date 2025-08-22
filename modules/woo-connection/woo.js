// woo.js — sin SDK, usando fetch nativo de Node 18+
const BASE = (process.env.WOO_URL || "").replace(/\/+$/, "");
const CK = process.env.WOO_CONSUMER_KEY;
const CS = process.env.WOO_CONSUMER_SECRET;

function buildUrl(path, params = {}) {
  const url = new URL(`${BASE}/wp-json/wc/v3/${path}`);
  // Auth por query (válido sobre HTTPS)
  url.searchParams.set("consumer_key", CK);
  url.searchParams.set("consumer_secret", CS);
  for (const [k, v] of Object.entries(params)) {
    if (v !== undefined && v !== null && v !== "")
      url.searchParams.set(k, String(v));
  }
  return url;
}

async function wooGet(path, params = {}) {
  const url = buildUrl(path, params);
  const res = await fetch(url, { headers: { Accept: "application/json" } });
  const text = await res.text();
  if (!res.ok) throw new Error(`Woo error ${res.status}: ${text}`);
  // headers pueden ser útiles para paginación
  return {
    data: JSON.parse(text),
    headers: {
      totalPages: Number(res.headers.get("x-wp-totalpages") || "1"),
      total: Number(res.headers.get("x-wp-total") || "0"),
    },
  };
}

/** Trae un producto por ID (vista pública) */
export async function getProductById(id) {
  const { data } = await wooGet(`products/${id}`, { context: "view" });
  return data;
}

/** Trae productos modificados desde una fecha ISO (paginando) */
export async function getProductsUpdatedAfter(afterISO) {
  let page = 1;
  const perPage = 50;
  const results = [];

  while (true) {
    const { data, headers } = await wooGet("products", {
      per_page: perPage,
      page,
      orderby: "date",
      order: "desc",
      status: "any",
      modified_after: afterISO, // algunos servers lo ignoran; filtramos abajo por si acaso
    });

    results.push(...data);
    if (page >= (headers.totalPages || 1)) break;
    page++;
  }

  // Filtro defensivo si tu Woo ignora 'modified_after'
  const after = new Date(afterISO);
  return results.filter((p) => {
    const d = new Date(
      p.date_modified_gmt || p.date_modified || p.date_created_gmt || 0
    );
    return d >= after;
  });
}

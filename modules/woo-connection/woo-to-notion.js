import { Client } from "@notionhq/client";
import { sanitizeTagName } from "./helpers/import-helpers.js";

export const notion = new Client({ auth: process.env.NOTION_TOKEN });
const DB_ID = process.env.NOTION_DB_ID;

/**
 * Mapea un producto de WooCommerce al esquema EXACTO de tu DB:
 * Name (Title), Price (Number), Stock (Number), Stock Status (Select),
 * Categories (Multi-select), Brands (Multi-select), URL (URL),
 * Images (Files & media), Woo ID (Number), Last Synced (Date)
 */
export function mapWooToNotionProperties(woo) {
  const price =
    woo.price != null && woo.price !== "" ? parseFloat(woo.price) : null;

  const stockQty =
    typeof woo.stock_quantity === "number" ? woo.stock_quantity : null;

  const stockStatus = woo.stock_status || "instock"; // instock | outofstock | onbackorder

  const categories = Array.isArray(woo.categories)
    ? woo.categories.map((c) => ({ name: sanitizeTagName(c.name) }))
    : [];

  // Si usás marcas en Woo con un taxonomy separado (por ej. "brands"),
  // podés mapearlo acá. Si no, dejamos vacío y luego lo llenamos cuando tengamos la fuente real.
  const brands = Array.isArray(woo.brands)
    ? woo.brands.map((b) => ({ name: sanitizeTagName(b.name) }))
    : [];

  const images =
    Array.isArray(woo.images) && woo.images.length
      ? woo.images.map((img) => ({
          name: img.name || "image",
          external: { url: img.src },
        }))
      : [];

  return {
    // ===== PROPERTIES de Notion =====
    Name: { title: [{ text: { content: woo.name || `Producto ${woo.id}` } }] },
    Price: price != null ? { number: price } : undefined,
    Stock: stockQty != null ? { number: stockQty } : undefined,
    "Stock Status": { select: { name: stockStatus } },
    Categories: { multi_select: categories },
    Brands: { multi_select: brands },
    URL: woo.permalink ? { url: woo.permalink } : { url: null },
    "Woo ID": { number: woo.id },
    "Last Synced": { date: { start: new Date().toISOString() } },

    // campo interno para manejar files (no es propiedad de Notion)
    _files: images,
  };
}

/** Busca una página por "Woo ID" */
export async function findPageIdByWooId(wooId) {
  const res = await notion.databases.query({
    database_id: DB_ID,
    filter: { property: "Woo ID", number: { equals: wooId } },
    page_size: 1,
  });
  return res.results[0]?.id || null;
}

/** Crea o actualiza la página en Notion con el esquema de arriba */
export async function upsertProduct(woo) {
  const props = mapWooToNotionProperties(woo);
  const { _files, ...properties } = props;

  const pageId = await findPageIdByWooId(woo.id);

  if (pageId) {
    // Actualizar
    await notion.pages.update({ page_id: pageId, properties });
    if (_files && _files.length) {
      // Actualizar Files & media
      await notion.pages.update({
        page_id: pageId,
        properties: { Images: { files: _files } },
      });
    }
    return { action: "updated", pageId };
  } else {
    // Crear
    const payload = {
      parent: { database_id: DB_ID },
      properties,
    };
    if (_files && _files.length) {
      payload.properties.Images = { files: _files };
    }
    const created = await notion.pages.create(payload);
    return { action: "created", pageId: created.id };
  }
}

// sync-one.js
import "dotenv/config";
import { getProductById } from "./woo.js";
import { upsertProduct } from "../notion.js";

/** Mapea marcas si las tenés como taxonomía/plug-in (opcional) */
function enrichBrands(woo) {
  // Si usás WooCommerce Brands (extensión oficial), muchas veces la API expone `brands`:
  // Si no existe, dejamos vacío y seguimos.
  if (!Array.isArray(woo.brands)) {
    woo.brands = []; // o podrías mapear desde atributos si tenés uno llamado "brand"
  }
  return woo;
}

const PRODUCT_ID = Number(process.argv[2]); // pasás el ID por CLI

(async () => {
  try {
    if (!PRODUCT_ID)
      throw new Error("Pasá un ID de producto: node sync-one.js 123");

    const woo = await getProductById(PRODUCT_ID);
    enrichBrands(woo);

    const res = await upsertProduct(woo);
    console.log("✅ Sync OK:", res);
  } catch (e) {
    console.error("❌ Error:", e.response?.data || e.body || e.message || e);
  }
})();

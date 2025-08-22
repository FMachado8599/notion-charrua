// sync-updated-since.js
import "dotenv/config";
import fs from "fs";
import { getProductsUpdatedAfter } from "./woo.js";
import { upsertProduct } from "../notion.js";

const STATE_FILE = "./state.json";

function getLastSyncISO() {
  try {
    const raw = fs.readFileSync(STATE_FILE, "utf-8");
    return JSON.parse(raw).lastSyncISO || new Date(0).toISOString();
  } catch {
    return new Date(0).toISOString();
  }
}

function setLastSyncISO(iso) {
  fs.writeFileSync(STATE_FILE, JSON.stringify({ lastSyncISO: iso }, null, 2));
}

(async () => {
  try {
    const since = process.argv[2] || getLastSyncISO(); // podés pasar un ISO a mano
    console.log("[SYNC] Buscando modificados desde:", since);

    const products = await getProductsUpdatedAfter(since);

    // En orden cronológico para que el último estado sea el más reciente
    products.sort(
      (a, b) => new Date(a.date_modified_gmt) - new Date(b.date_modified_gmt)
    );

    let ok = 0;
    for (const p of products) {
      await upsertProduct(p);
      ok++;
      console.log(`   • Sync Woo ID ${p.id}`);
    }

    const now = new Date().toISOString();
    setLastSyncISO(now);
    console.log(`[SYNC] Listo. ${ok} productos. lastSyncISO=${now}`);
  } catch (e) {
    console.error("❌ Error:", e.response?.data || e.body || e.message || e);
  }
})();

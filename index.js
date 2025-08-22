// index.js
import "dotenv/config";
import cron from "node-cron";
import { ENV } from "./config/products-config.js";
import { runSync } from "./modules/product-automation/product-automation.js";

async function tick() {
  await runSync(ENV.DB_PRODUCTOS_ID, ENV.DB_TAREAS_ID, ENV.TASK_PAGE_ID);
  if (ENV.DEBUG) console.log("[tick] ejecutando sync…");
  const res = await runSync(
    ENV.DB_PRODUCTOS_ID,
    ENV.DB_TAREAS_ID,
    ENV.TASK_PAGE_ID
  );
  if (ENV.DEBUG) console.log("[tick] resultado:", res);
}

(async () => {
  await tick();
  console.log("Sync inicial OK ✅");

  setInterval(async () => {
    try {
      await tick();
    } catch (e) {
      console.error("[poll] error:", e.message);
    }
  }, ENV.POLL_SECONDS * 1000);

  cron.schedule(
    "0 9 * * *",
    async () => {
      try {
        // si más adelante querés un reset de Label, lo agregamos acá
        await tick();
        console.log("Job de las 09:00 OK ✅");
      } catch (e) {
        console.error("[cron] error:", e.message);
      }
    },
    { timezone: ENV.TIMEZONE }
  );
})();

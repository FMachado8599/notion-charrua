import "dotenv/config";
import { ENV, CFG } from "../config/products-config.js";
import {
  getDbSchema,
  getPropType,
  getProductosRelPropName,
} from "../lib/notion.js";

async function main() {
  console.log("ENV:", ENV);

  // 1) Validar existencia de props clave
  const dbProd = await getDbSchema(ENV.DB_PRODUCTOS_ID);
  const dbTask = await getDbSchema(ENV.DB_TAREAS_ID);

  const prodHasStatus = !!dbProd.properties?.[CFG.productos.statusProp];
  const taskHasStatus = !!dbTask.properties?.[CFG.tareas.statusProp];

  console.log("Productos tiene 'Status'?:", prodHasStatus);
  console.log("Tareas tiene 'Status'?:", taskHasStatus);

  if (!prodHasStatus || !taskHasStatus) {
    console.error(
      "❌ Falta la propiedad 'Status' en alguna DB. Revisá nombres exactos."
    );
    process.exit(1);
  }

  const prodStatusType = await getPropType(
    ENV.DB_PRODUCTOS_ID,
    CFG.productos.statusProp
  );
  const taskStatusType = await getPropType(
    ENV.DB_TAREAS_ID,
    CFG.tareas.statusProp
  );
  console.log("Tipos:", { prodStatusType, taskStatusType });

  // 2) Descubrir el nombre de la relación (desde Productos → Tareas)
  const relPropName = await getProductosRelPropName(
    ENV.DB_PRODUCTOS_ID,
    ENV.DB_TAREAS_ID
  );
  console.log("Relación Productos→Tareas se llama:", relPropName);

  // 3) Validar que la Tarea tenga la prop relación esperada
  const taskRelProp = dbTask.properties?.[CFG.tareas.relationPropOnTask];
  console.log(
    "En Tareas, existe prop relación",
    CFG.tareas.relationPropOnTask,
    "?:",
    !!taskRelProp
  );

  if (!taskRelProp || taskRelProp.type !== "relation") {
    console.error(
      `❌ En DB Tareas falta la relación '${CFG.tareas.relationPropOnTask}' o no es de tipo 'relation'.`
    );
    process.exit(1);
  }

  console.log("✅ Chequeos básicos OK");
}

main().catch((e) => {
  console.error("DEBUG ERROR:", e.message);
  process.exit(1);
});

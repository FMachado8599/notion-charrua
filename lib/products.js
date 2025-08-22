import {
  queryAll,
  getProductosRelPropName,
  updatePage,
  getPropType,
  buildFilterForProp,
} from "./notion.js";
import { CFG } from "../config/products-config.js";
import { ENV } from "../config/products-config.js";

export async function addPendingProductsToTask(
  DB_PRODUCTOS_ID,
  DB_TAREAS_ID,
  TASK_PAGE_ID
) {
  const relPropName = await getProductosRelPropName(
    DB_PRODUCTOS_ID,
    DB_TAREAS_ID
  );
  const statusType = await getPropType(
    DB_PRODUCTOS_ID,
    CFG.productos.statusProp
  ); // 'status' o 'select'

  // Filtro correcto según tipo
  const pendingFilter = buildFilterForProp(
    statusType,
    CFG.productos.statusProp,
    CFG.productos.statusValues.pending // 'Sin empezar'
  );

  const candidatos = await queryAll({
    database_id: DB_PRODUCTOS_ID,
    filter: {
      and: [
        pendingFilter,
        { property: relPropName, relation: { does_not_contain: TASK_PAGE_ID } },
      ],
    },
    sorts: [{ timestamp: "last_edited_time", direction: "descending" }],
  });

  if (ENV.DEBUG) {
    console.log(`[add] prop relación en Productos → Tareas: "${relPropName}"`);
    console.log(
      `[add] candidatos pendientes SIN relación a la tarea: ${candidatos.length}`
    );
    for (const p of candidatos.slice(0, 5)) {
      const title = p.properties?.Name?.title?.[0]?.plain_text ?? p.id;
      console.log(`   • ${title} (${p.id})`);
    }
  }

  for (const p of candidatos) {
    const currentRel = p.properties?.[relPropName]?.relation ?? [];
    const newRel = [
      ...currentRel.map((r) => ({ id: r.id })),
      { id: TASK_PAGE_ID },
    ];
    await updatePage(p.id, { [relPropName]: { relation: newRel } });
  }
  if (ENV.DEBUG) console.log(`[add] vinculados: ${candidatos.length}`);
}

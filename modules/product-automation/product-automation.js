// modules/products-automation/products-automation.js
import { addPendingProductsToTask } from "../../lib/products.js";
import {
  queryAll,
  getProductosRelPropName,
  updatePage,
  getPropType,
  buildUpdateForProp,
} from "../../lib/notion.js";
import { CFG } from "../../config/products-config.js";
import { ENV } from "../../config/products-config.js";

export async function updateTaskStatusFromProducts(
  DB_PRODUCTOS_ID,
  DB_TAREAS_ID,
  TASK_PAGE_ID
) {
  +console.log("[sync] DB_PRODUCTOS_ID:", DB_PRODUCTOS_ID);
  +console.log("[sync] DB_TAREAS_ID:", DB_TAREAS_ID);
  +console.log("[sync] TASK_PAGE_ID:", TASK_PAGE_ID);
  const relPropName = await getProductosRelPropName(
    DB_PRODUCTOS_ID,
    DB_TAREAS_ID
  );
  +console.log("[sync] relPropName (prop en Productos → Tareas):", relPropName);
  const prodStatusType = await getPropType(
    DB_PRODUCTOS_ID,
    CFG.productos.statusProp
  );

  const taskStatusType = await getPropType(DB_TAREAS_ID, CFG.tareas.statusProp);
  +console.log(
    "[sync] prodStatusType:",
    prodStatusType,
    "taskStatusType:",
    taskStatusType
  );
  const relacionados = await queryAll({
    database_id: DB_PRODUCTOS_ID,
    filter: { property: relPropName, relation: { contains: TASK_PAGE_ID } },
  });
  +console.log("[sync] productos relacionados:", relacionados.length);

  let anyPending = false,
    anyInProg = false,
    allDone = relacionados.length > 0;
  let tally = { pending: 0, inprogress: 0, done: 0, other: 0 };

  for (const p of relacionados) {
    const prop = p.properties?.[CFG.productos.statusProp];
    const current =
      prop?.[prodStatusType]?.name ||
      prop?.select?.name ||
      prop?.status?.name ||
      "";
    if (current === CFG.productos.statusValues.pending) anyPending = true;
    if (current === CFG.productos.statusValues.inprogress) anyInProg = true;
    if (current !== CFG.productos.statusValues.done) allDone = false;
    +console.log(`[sync] ${p.id} → status "${current}"`);
  }

  let newTaskStatus = CFG.tareas.statusValues.done;
  if (anyInProg) newTaskStatus = CFG.tareas.statusValues.working;
  else if (anyPending) newTaskStatus = CFG.tareas.statusValues.pending;
  if (ENV.DEBUG) {
    console.log(
      `[task] productos relacionados con la tarea: ${relacionados.length}`
    );
    console.log(
      `[task] tally → pending:${tally.pending} inprogress:${tally.inprogress} done:${tally.done} other:${tally.other}`
    );
    console.log(
      `[task] tipo Status en Tareas: ${taskStatusType} | nuevo estado calculado: "${newTaskStatus}"`
    );
  }

  await updatePage(TASK_PAGE_ID, {
    [CFG.tareas.statusProp]: buildUpdateForProp(taskStatusType, newTaskStatus),
  });

  if (allDone) {
    if (ENV.DEBUG)
      console.log(
        `[task] todos los productos están "Listo" → limpiando relación "${CFG.tareas.relationPropOnTask}" en la tarea`
      );

    await updatePage(TASK_PAGE_ID, {
      [CFG.tareas.relationPropOnTask]: { relation: [] },
    });
  }

  return { anyPending, anyInProg, allDone };
}

export async function runSync(DB_PRODUCTOS_ID, DB_TAREAS_ID, TASK_PAGE_ID) {
  await addPendingProductsToTask(DB_PRODUCTOS_ID, DB_TAREAS_ID, TASK_PAGE_ID);
  return updateTaskStatusFromProducts(
    DB_PRODUCTOS_ID,
    DB_TAREAS_ID,
    TASK_PAGE_ID
  );
}

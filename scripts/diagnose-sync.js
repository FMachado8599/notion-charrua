import "dotenv/config";
import { ENV, CFG } from "../config/products-config.js";
import {
  queryAll,
  getProductosRelPropName,
  getPropType,
} from "../lib/notion.js";

async function main() {
  const relPropName = await getProductosRelPropName(
    ENV.DB_PRODUCTOS_ID,
    ENV.DB_TAREAS_ID
  );
  const prodStatusType = await getPropType(
    ENV.DB_PRODUCTOS_ID,
    CFG.productos.statusProp
  );
  const taskStatusType = await getPropType(
    ENV.DB_TAREAS_ID,
    CFG.tareas.statusProp
  );

  // 1) ¿Qué se vincularía? (pendientes sin relación)
  const candidatos = await queryAll({
    database_id: ENV.DB_PRODUCTOS_ID,
    filter: {
      and: [
        {
          property: CFG.productos.statusProp,
          [prodStatusType]: { equals: CFG.productos.statusValues.pending },
        },
        {
          property: relPropName,
          relation: { does_not_contain: ENV.TASK_PAGE_ID },
        },
      ],
    },
  });

  // 2) ¿Qué está relacionado ahora y con qué estados?
  const relacionados = await queryAll({
    database_id: ENV.DB_PRODUCTOS_ID,
    filter: { property: relPropName, relation: { contains: ENV.TASK_PAGE_ID } },
  });

  let tally = { pending: 0, inprogress: 0, done: 0, other: 0 };
  for (const p of relacionados) {
    const prop = p.properties?.[CFG.productos.statusProp];
    const current =
      prop?.[prodStatusType]?.name ||
      prop?.select?.name ||
      prop?.status?.name ||
      "";
    if (current === CFG.productos.statusValues.pending) tally.pending++;
    else if (current === CFG.productos.statusValues.inprogress)
      tally.inprogress++;
    else if (current === CFG.productos.statusValues.done) tally.done++;
    else tally.other++;
  }

  console.log("=== DIAGNOSE ===");
  console.log("Relación (Productos→Tareas):", relPropName);
  console.log("Tipos:", { prodStatusType, taskStatusType });
  console.log(
    "Candidatos a vincular (pendientes y sin relación):",
    candidatos.length
  );
  console.log(
    "Relacionados con la tarea:",
    relacionados.length,
    "| tally:",
    tally
  );

  // 3) ¿Qué estado se pondría a la tarea?
  const anyPending = tally.pending > 0;
  const anyInProg = tally.inprogress > 0;
  const allDone = relacionados.length > 0 && tally.done === relacionados.length;

  let newTaskStatus = CFG.tareas.statusValues.done;
  if (anyInProg) newTaskStatus = CFG.tareas.statusValues.working;
  else if (anyPending) newTaskStatus = CFG.tareas.statusValues.pending;

  console.log("Nuevo estado calculado para Tarea:", `"${newTaskStatus}"`);
  console.log("¿Limpiaría relación en Tarea?:", allDone);
}

main().catch((e) => {
  console.error("Diagnose error:", e.message);
  process.exit(1);
});

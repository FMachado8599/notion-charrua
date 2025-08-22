// lib/notion.js
import { Client } from "@notionhq/client";

export const notion = new Client({
  auth: process.env.NOTION_NEW_PRODUCTS_TOKEN,
});

function norm(id = "") {
  return id.replace(/-/g, "").toLowerCase();
}

export async function queryAll(params) {
  let results = [],
    cursor;
  do {
    const res = await notion.databases.query({
      ...params,
      start_cursor: cursor,
    });
    results = results.concat(res.results ?? []);
    cursor = res.has_more ? res.next_cursor : undefined;
  } while (cursor);
  return results;
}

export async function getDbSchema(database_id) {
  return notion.databases.retrieve({ database_id });
}

export async function getProductosRelPropName(
  DB_PRODUCTOS_ID,
  DB_TAREAS_ID,
  forcedName
) {
  const db = await getDbSchema(DB_PRODUCTOS_ID);
  const target = norm(DB_TAREAS_ID);

  // Si querés forzar el nombre (por ej. "Trello"), úsalo si existe y es relation
  if (forcedName && db.properties[forcedName]?.type === "relation") {
    return forcedName;
  }

  // Buscar por database_id normalizado
  for (const [name, prop] of Object.entries(db.properties)) {
    if (
      prop.type === "relation" &&
      norm(prop.relation?.database_id) === target
    ) {
      return name;
    }
  }

  // Mensaje de ayuda si no encuentra
  const available = Object.entries(db.properties)
    .filter(([, p]) => p.type === "relation")
    .map(([n, p]) => `${n} -> ${p.relation?.database_id}`)
    .join("\n");
  throw new Error(
    `No encontré en “Nuevos Productos” una relación que apunte a DB_TRELLO_ID.\n` +
      `DB_TRELLO_ID(.env): ${DB_TAREAS_ID}\n` +
      `Relations disponibles:\n${available || "(ninguna)"}`
  );
}

export async function updatePage(page_id, properties) {
  return notion.pages.update({ page_id, properties });
}

export function buildFilterForProp(propType, propName, value) {
  // arma el filtro correcto según el tipo: status o select
  if (propType === "status")
    return { property: propName, status: { equals: value } };
  if (propType === "select")
    return { property: propName, select: { equals: value } };
  throw new Error(`Tipo de propiedad no soportado para filtros: ${propType}`);
}

export function buildUpdateForProp(propType, value) {
  // arma el update correcto según el tipo: status o select
  if (propType === "status") return { status: { name: value } };
  if (propType === "select") return { select: { name: value } };
  throw new Error(`Tipo de propiedad no soportado para updates: ${propType}`);
}

export async function getPropType(database_id, propName) {
  const db = await getDbSchema(database_id);
  const prop = db.properties?.[propName];
  if (!prop)
    throw new Error(
      `No existe la propiedad "${propName}" en la DB ${database_id}`
    );
  return prop.type; // 'status' o 'select', etc.
}

import "dotenv/config";

export const ENV = {
  DB_PRODUCTOS_ID: process.env.DB_NUEVOS_PRODUCTOS_ID,
  DB_TAREAS_ID: process.env.DB_TRELLO_ID,
  TASK_PAGE_ID: process.env.TASK_PAGE_ID,
  TIMEZONE: process.env.TIMEZONE || "America/Montevideo",
  POLL_SECONDS: Number(process.env.POLL_SECONDS || 300),
  DEBUG: process.env.DEBUG === "1",
};

export const CFG = {
  productos: {
    statusProp: "Status",
    statusValues: {
      pending: "Sin empezar",
      inprogress: "En curso",
      done: "Listo",
    },
  },
  tareas: {
    statusProp: "Status",
    statusValues: {
      pending: "Pendiente",
      working: "En Proceso",
      done: "Terminado",
    },
    relationPropOnTask: "productos", // así se llama en tu tarjeta
  },
};

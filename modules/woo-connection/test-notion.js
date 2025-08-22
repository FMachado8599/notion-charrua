// test-notion.js
import "dotenv/config";
import { upsertProduct } from "../notion.js";

const fakeWoo = {
  id: 123456,
  name: "🔌 Test con columnas correctas",
  price: "199.99",
  stock_quantity: 25,
  stock_status: "instock",
  categories: [
    { id: 1, name: "Accesorios" },
    { id: 2, name: "Fitness" },
  ],
  brands: [{ id: 10, name: "Se Fit" }], // si aún no tenés brands en Woo, dejalo []
  permalink: "https://tu-tienda.com/producto/test",
  images: [{ name: "foto1", src: "https://via.placeholder.com/800x600" }],
};

const run = async () => {
  try {
    const res = await upsertProduct(fakeWoo);
    console.log("OK:", res);
  } catch (e) {
    console.error("Error:", e.body || e.message || e);
  }
};

run();

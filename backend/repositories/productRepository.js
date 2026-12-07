// ORM · Repositorio de productos: única capa que habla con la base usando Drizzle.
// Los controladores no escriben SQL; llaman a estas funciones.
import { desc, eq, ilike } from "drizzle-orm";
import { products } from "../db/schema.js";

// Columnas que devuelve la API
const columnas = {
  id: products.id,
  name: products.name,
  price: products.price,
  image: products.image,
  created_at: products.created_at,
};

export const createProductRepository = (db) => ({
  // HU01 / HU06 · lista completa o filtrada por coincidencia parcial del nombre
  findAll: (search = "") =>
    db
      .select(columnas)
      .from(products)
      .where(search ? ilike(products.name, `%${search}%`) : undefined)
      .orderBy(desc(products.created_at), desc(products.id)),

  // HU02 · INSERT ... RETURNING
  create: async ({ name, price, image }) => {
    const [product] = await db
      .insert(products)
      .values({ name, price: String(price), image })
      .returning(columnas);
    return product;
  },

  // HU03 · UPDATE ... WHERE id ... RETURNING  (null si el id no existe)
  update: async (id, { name, price, image }) => {
    const [product] = await db
      .update(products)
      .set({ name, price: String(price), image })
      .where(eq(products.id, id))
      .returning(columnas);
    return product ?? null;
  },

  // HU04 · DELETE ... WHERE id ... RETURNING  (null si el id no existe)
  remove: async (id) => {
    const [product] = await db.delete(products).where(eq(products.id, id)).returning(columnas);
    return product ?? null;
  },
});

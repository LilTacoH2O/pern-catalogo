// ORM · Esquema de Drizzle: describe en JavaScript las mismas tablas de schema.sql y users.sql.
// Drizzle usa estas definiciones para armar consultas SQL parametrizadas y tipadas.
import { pgTable, serial, varchar, numeric, timestamp } from "drizzle-orm/pg-core";

// Tabla products (HU01). Las claves JS se llaman igual que las columnas para que
// la API siga respondiendo { id, name, price, image, created_at }.
export const products = pgTable("products", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 255 }).notNull(),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(), // llega como texto: "349.50"
  image: varchar("image", { length: 500 }).notNull(),
  created_at: timestamp("created_at").defaultNow(),
});

// Tabla users (INV01). Solo se guarda el hash de la contraseña.
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  password_hash: varchar("password_hash", { length: 255 }).notNull(),
  role: varchar("role", { length: 20 }).notNull(), // 'admin' | 'editor' (CHECK en la base)
  created_at: timestamp("created_at").defaultNow(),
});

import { describe, it, expect, beforeAll, beforeEach, afterAll } from "@jest/globals";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import * as schema from "../db/schema.js";
import { createProductRepository } from "../repositories/productRepository.js";
import { createUserRepository } from "../repositories/userRepository.js";

// ORM · Estas pruebas SÍ ejecutan el SQL que genera Drizzle, contra un PostgreSQL real
// en memoria (PGlite). Las tablas se crean con los mismos scripts que se usaron en Neon.
const client = new PGlite();
const db = drizzle(client, { schema });
const productos = createProductRepository(db);
const usuarios = createUserRepository(db);
const img = "https://placehold.co/600x400/png?text=Prueba";

beforeAll(async () => {
  await client.exec(readFileSync(new URL("../db/schema.sql", import.meta.url), "utf8"));
  await client.exec(readFileSync(new URL("../db/users.sql", import.meta.url), "utf8"));
});

beforeEach(async () => {
  await client.exec("TRUNCATE products, users RESTART IDENTITY");
});
// Cierra la base en memoria al terminar (si no, Jest avisa que el proceso no terminó limpio)
afterAll(async () => {
  await client.close();
});
describe("ORM · productRepository (Drizzle + PostgreSQL)", () => {
  it("create inserta y devuelve el producto con id, precio decimal y fecha", async () => {
    const p = await productos.create({ name: "Lámpara", price: 459.9, image: img });
    expect(p).toMatchObject({ id: 1, name: "Lámpara", price: "459.90", image: img });
    expect(p.created_at).toBeInstanceOf(Date);
  });

  it("findAll devuelve lista vacía y luego los productos, del más reciente al más antiguo", async () => {
    expect(await productos.findAll()).toEqual([]);
    await productos.create({ name: "Termo de acero", price: 349.5, image: img });
    await productos.create({ name: "Audífonos", price: 899, image: img });
    const lista = await productos.findAll();
    expect(lista.map((p) => p.name)).toEqual(["Audífonos", "Termo de acero"]);
  });

  it("findAll con búsqueda usa ILIKE: coincidencia parcial sin distinguir mayúsculas", async () => {
    await productos.create({ name: "Termo de acero", price: 349.5, image: img });
    await productos.create({ name: "Audífonos", price: 899, image: img });
    const r = await productos.findAll("TERMO");
    expect(r.map((p) => p.name)).toEqual(["Termo de acero"]);
  });

  it("los valores viajan como parámetros: un intento de inyección SQL no ejecuta nada", async () => {
    await productos.create({ name: "Termo de acero", price: 349.5, image: img });
    const r = await productos.findAll("x'; DROP TABLE products; --");
    expect(r).toEqual([]);
    expect(await productos.findAll()).toHaveLength(1); // la tabla sigue intacta
  });

  it("update devuelve el producto editado, o null si el id no existe", async () => {
    await productos.create({ name: "Termo", price: 349.5, image: img });
    const editado = await productos.update(1, { name: "Termo 1 L", price: 399, image: img });
    expect(editado).toMatchObject({ id: 1, name: "Termo 1 L", price: "399.00" });
    expect(await productos.update(999, { name: "X", price: 1, image: img })).toBeNull();
  });

  it("remove devuelve el producto retirado, o null si ya no existe", async () => {
    await productos.create({ name: "Termo", price: 349.5, image: img });
    expect(await productos.remove(1)).toMatchObject({ id: 1, name: "Termo" });
    expect(await productos.remove(1)).toBeNull();
    expect(await productos.findAll()).toEqual([]);
  });

  it("la restricción CHECK de la base rechaza un precio de 0 aunque se salte Zod", async () => {
    await expect(productos.create({ name: "Gratis", price: 0, image: img })).rejects.toThrow();
  });
});

describe("ORM · userRepository (Drizzle + PostgreSQL)", () => {
  it("upsert crea el usuario y lo actualiza si el correo ya existe", async () => {
    await usuarios.upsert({ name: "Editor", email: "editor@catalogo.test", password_hash: "hash-1", role: "editor" });
    await usuarios.upsert({ name: "Editor 2", email: "editor@catalogo.test", password_hash: "hash-2", role: "editor" });
    const u = await usuarios.findByEmail("editor@catalogo.test");
    expect(u).toMatchObject({ id: 1, name: "Editor 2", password_hash: "hash-2", role: "editor" });
    expect(await usuarios.findByEmail("nadie@catalogo.test")).toBeNull();
  });

  it("la restricción CHECK de la base solo acepta los roles admin y editor", async () => {
    await expect(
      usuarios.upsert({ name: "X", email: "x@catalogo.test", password_hash: "h", role: "root" })
    ).rejects.toThrow();
  });
});

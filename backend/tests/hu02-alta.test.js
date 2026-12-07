import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { authHeader } from "./helpers/auth.js"; // INV01: las rutas de escritura piden token

// ORM · Se reemplazan los repositorios (Drizzle) por simuladores: las pruebas no tocan la base real
import { repos, resetRepos } from "./helpers/repos.js";
jest.unstable_mockModule("../repositories/index.js", () => repos);
const { productRepository, userRepository } = repos;

const { default: request } = await import("supertest");
const { default: app } = await import("../app.js");

const valido = {
  name: "  Lámpara de escritorio  ",
  price: 459.9,
  image: "https://placehold.co/600x400/png?text=Lampara",
};

describe("HU02 · POST /api/products", () => {
  beforeEach(resetRepos);

  it("alta válida responde 201 y devuelve el producto creado", async () => {
    productRepository.create.mockResolvedValueOnce({ id: 5, name: "Lámpara de escritorio", price: "459.90", image: valido.image });

    const res = await request(app).post("/api/products").set(authHeader("editor")).send(valido);

    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({ id: 5, name: "Lámpara de escritorio" });
    expect(productRepository.create).toHaveBeenCalledTimes(1);
  });

  it("guarda el nombre sin espacios al inicio ni al final (DTO limpio)", async () => {
    productRepository.create.mockResolvedValueOnce({ id: 6 });

    await request(app).post("/api/products").set(authHeader("editor")).send(valido);

    // El repositorio recibe el DTO ya limpio por Zod
    expect(productRepository.create).toHaveBeenCalledWith({ name: "Lámpara de escritorio", price: 459.9, image: valido.image });
  });

  it("precio negativo responde 400 y no crea registro", async () => {
    const res = await request(app).post("/api/products").set(authHeader("editor")).send({ ...valido, price: -10 });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors[0].field).toBe("price");
    expect(productRepository.create).not.toHaveBeenCalled();
  });

  it("precio no numérico responde 400 y no crea registro", async () => {
    const res = await request(app).post("/api/products").set(authHeader("editor")).send({ ...valido, price: "abc" });

    expect(res.status).toBe(400);
    expect(productRepository.create).not.toHaveBeenCalled();
  });

  it("nombre con solo espacios responde 400", async () => {
    const res = await request(app).post("/api/products").set(authHeader("editor")).send({ ...valido, name: "    " });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("name");
    expect(productRepository.create).not.toHaveBeenCalled();
  });

  it("imagen que no es URL responde 400", async () => {
    const res = await request(app).post("/api/products").set(authHeader("editor")).send({ ...valido, image: "foto.png" });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("image");
    expect(productRepository.create).not.toHaveBeenCalled();
  });
});

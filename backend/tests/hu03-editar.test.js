import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { authHeader } from "./helpers/auth.js"; // INV01: las rutas de escritura piden token

// ORM · Se reemplazan los repositorios (Drizzle) por simuladores: las pruebas no tocan la base real
import { repos, resetRepos } from "./helpers/repos.js";
jest.unstable_mockModule("../repositories/index.js", () => repos);
const { productRepository, userRepository } = repos;

const { default: request } = await import("supertest");
const { default: app } = await import("../app.js");

const valido = {
  name: "  Lámpara LED  ",
  price: 499.5,
  image: "https://placehold.co/600x400/png?text=Lampara",
};

describe("HU03 · PUT /api/products/:id", () => {
  beforeEach(resetRepos);

  it("edición válida responde 200 y devuelve el producto actualizado", async () => {
    productRepository.update.mockResolvedValueOnce({ id: 5, name: "Lámpara LED", price: "499.50", image: valido.image });

    const res = await request(app).put("/api/products/5").set(authHeader("editor")).send(valido);

    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.data).toMatchObject({ id: 5, name: "Lámpara LED" });
    expect(productRepository.update).toHaveBeenCalledTimes(1);
  });

  it("envía al ORM el DTO limpio y el id numérico", async () => {
    productRepository.update.mockResolvedValueOnce({ id: 5 });

    await request(app).put("/api/products/5").set(authHeader("editor")).send(valido);

    expect(productRepository.update).toHaveBeenCalledWith(5, { name: "Lámpara LED", price: 499.5, image: valido.image });
  });

  it("id inexistente responde 404", async () => {
    productRepository.update.mockResolvedValueOnce(null); // UPDATE ... RETURNING sin filas

    const res = await request(app).put("/api/products/999").set(authHeader("editor")).send(valido);

    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("id que no es número responde 400 y no toca la base", async () => {
    const res = await request(app).put("/api/products/abc").set(authHeader("editor")).send(valido);

    expect(res.status).toBe(400);
    expect(productRepository.update).not.toHaveBeenCalled();
  });

  it("precio negativo responde 400 y no modifica nada", async () => {
    const res = await request(app).put("/api/products/5").set(authHeader("editor")).send({ ...valido, price: -5 });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("price");
    expect(productRepository.update).not.toHaveBeenCalled();
  });

  it("nombre vacío responde 400", async () => {
    const res = await request(app).put("/api/products/5").set(authHeader("editor")).send({ ...valido, name: "   " });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("name");
    expect(productRepository.update).not.toHaveBeenCalled();
  });

  it("imagen que no es URL responde 400", async () => {
    const res = await request(app).put("/api/products/5").set(authHeader("editor")).send({ ...valido, image: "foto.png" });

    expect(res.status).toBe(400);
    expect(res.body.errors[0].field).toBe("image");
    expect(productRepository.update).not.toHaveBeenCalled();
  });
});

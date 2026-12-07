import { jest, describe, it, expect, beforeEach } from "@jest/globals";
import { authHeader } from "./helpers/auth.js"; // INV01: las rutas de escritura piden token

// ORM · Se reemplazan los repositorios (Drizzle) por simuladores: las pruebas no tocan la base real
import { repos, resetRepos } from "./helpers/repos.js";
jest.unstable_mockModule("../repositories/index.js", () => repos);
const { productRepository, userRepository } = repos;

const { default: request } = await import("supertest");
const { default: app } = await import("../app.js");

describe("HU04 · DELETE /api/products/:id", () => {
  beforeEach(resetRepos);

  it("eliminar un producto existente responde 200 y devuelve el producto retirado", async () => {
    productRepository.remove.mockResolvedValueOnce({ id: 3, name: "Audífonos inalámbricos" });

    const res = await request(app).delete("/api/products/3").set(authHeader("admin"));

    expect(res.status).toBe(200);
    expect(res.body.data.id).toBe(3);
    expect(productRepository.remove).toHaveBeenCalledWith(3); // id numérico
  });

  it("eliminar un ID que ya no existe responde 404", async () => {
    productRepository.remove.mockResolvedValueOnce(null); // DELETE ... RETURNING sin filas

    const res = await request(app).delete("/api/products/3").set(authHeader("admin"));

    expect(res.status).toBe(404);
    expect(res.body.message).toBe("Producto no encontrado");
  });

  it("un ID inválido responde 400 sin consultar la base", async () => {
    const res = await request(app).delete("/api/products/-1").set(authHeader("admin"));

    expect(res.status).toBe(400);
    expect(productRepository.remove).not.toHaveBeenCalled();
  });
});

import { jest } from "@jest/globals";

// ORM · Repositorios simulados: reemplazan a Drizzle en las pruebas de la API.
// Cada prueba decide qué "devuelve la base" y revisa con qué datos se llamó.
export const repos = {
  productRepository: { findAll: jest.fn(), create: jest.fn(), update: jest.fn(), remove: jest.fn() },
  userRepository: { findByEmail: jest.fn(), upsert: jest.fn() },
};

export const resetRepos = () =>
  [...Object.values(repos.productRepository), ...Object.values(repos.userRepository)].forEach((fn) => fn.mockReset());

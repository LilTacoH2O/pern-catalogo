// ORM · Instancias de los repositorios conectadas a la base real (Neon).
// Las pruebas reemplazan este módulo por funciones simuladas.
import { db } from "../config/db.js";
import { createProductRepository } from "./productRepository.js";
import { createUserRepository } from "./userRepository.js";

export const productRepository = createProductRepository(db);
export const userRepository = createUserRepository(db);

import { neon } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import "dotenv/config";
import * as schema from "../db/schema.js";

if (!process.env.DATABASE_URL) {
  throw new Error("Falta DATABASE_URL en el archivo .env (revisa .env.example)");
}

// Cliente de Neon (conexión por HTTPS a PostgreSQL)
const client = neon(process.env.DATABASE_URL);

// ORM · db es la instancia de Drizzle: todas las consultas de la app pasan por aquí
export const db = drizzle(client, { schema });

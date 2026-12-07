// ORM · Repositorio de usuarios (INV01) con Drizzle.
import { eq } from "drizzle-orm";
import { users } from "../db/schema.js";

export const createUserRepository = (db) => ({
  // Login: busca por correo (ya normalizado en minúsculas por loginSchema)
  findByEmail: async (email) => {
    const [user] = await db
      .select({ id: users.id, name: users.name, email: users.email, password_hash: users.password_hash, role: users.role })
      .from(users)
      .where(eq(users.email, email))
      .limit(1);
    return user ?? null;
  },

  // npm run users: crea el usuario o actualiza su nombre, contraseña y rol
  upsert: ({ name, email, password_hash, role }) =>
    db
      .insert(users)
      .values({ name, email, password_hash, role })
      .onConflictDoUpdate({ target: users.email, set: { name, password_hash, role } }),
});

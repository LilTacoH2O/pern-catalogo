// Crea o actualiza los usuarios de práctica usando ADMIN_PASSWORD y EDITOR_PASSWORD.
import bcrypt from "bcryptjs";
import "dotenv/config";
import { userRepository } from "../repositories/index.js"; // ORM (Drizzle)

const usuarios = [
  {
    name: "Administrador",
    email: "admin@catalogo.test",
    role: "admin",
    password: process.env.ADMIN_PASSWORD,
  },
  {
    name: "Editor",
    email: "editor@catalogo.test",
    role: "editor",
    password: process.env.EDITOR_PASSWORD,
  },
];

for (const usuario of usuarios) {
  if (!usuario.password || usuario.password.length < 8) {
    throw new Error(
      `Falta ${usuario.role.toUpperCase()}_PASSWORD en .env (mínimo 8 caracteres)`,
    );
  }
}

for (const usuario of usuarios) {
  const hash = await bcrypt.hash(usuario.password, 10);
  await userRepository.upsert({ name: usuario.name, email: usuario.email, password_hash: hash, role: usuario.role });
  console.log(`Usuario listo: ${usuario.email} (${usuario.role})`);
}

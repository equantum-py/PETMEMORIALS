import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";
import { randomUUID, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { examples } from "./content";
import { tributeFixtures } from "./mural";

import type { Memorial, Account } from "./models";
export type { Memorial, Account, Message, Plan } from "./models";
export const root = process.env.DEMO_DATA_DIR ?? resolve("data");

export function passwordHash(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + scryptSync(password, salt, 64).toString("hex");
}
export function validPassword(password: string, stored: string) {
  const [salt, digest] = stored.split(":");
  return timingSafeEqual(scryptSync(password, salt, 64), Buffer.from(digest, "hex"));
}

let database: DatabaseSync | undefined;
export function db() {
  if (database) return database;
  mkdirSync(root, { recursive: true, mode: 0o700 });
  const connection = new DatabaseSync(resolve(root, "demo.sqlite"));
  connection.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS plans (id TEXT PRIMARY KEY, name TEXT NOT NULL, photos INTEGER NOT NULL, videos INTEGER NOT NULL DEFAULT 0, capacity INTEGER NOT NULL DEFAULT 30, price INTEGER, currency TEXT NOT NULL DEFAULT 'PYG', period TEXT NOT NULL DEFAULT 'pendiente', benefits TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1) STRICT;
    CREATE TABLE IF NOT EXISTS accounts (id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, secret TEXT NOT NULL, role TEXT NOT NULL DEFAULT 'owner', plan TEXT NOT NULL REFERENCES plans(id), suspended INTEGER NOT NULL DEFAULT 0, verified INTEGER NOT NULL DEFAULT 0) STRICT;
    CREATE TABLE IF NOT EXISTS sessions (token TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, expires INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS mail_tokens (token TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, purpose TEXT NOT NULL, expires INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS memorials (id TEXT PRIMARY KEY, owner TEXT REFERENCES accounts(id) ON DELETE CASCADE, slug TEXT UNIQUE NOT NULL, name TEXT NOT NULL, species TEXT NOT NULL, born TEXT NOT NULL DEFAULT '', died TEXT NOT NULL DEFAULT '', title TEXT NOT NULL DEFAULT '', dedication TEXT NOT NULL DEFAULT '', story TEXT NOT NULL DEFAULT '', favorite TEXT NOT NULL DEFAULT '', visibility TEXT NOT NULL DEFAULT 'private' CHECK(visibility IN ('private','public','unlisted')), state TEXT NOT NULL DEFAULT 'draft' CHECK(state IN ('draft','published','archived','hidden')), messages INTEGER NOT NULL DEFAULT 1, photos TEXT NOT NULL DEFAULT '[]', created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, published TEXT) STRICT;
    CREATE INDEX IF NOT EXISTS public_memorials ON memorials(state, visibility, published DESC);
    CREATE INDEX IF NOT EXISTS owner_memorials ON memorials(owner);
    CREATE TABLE IF NOT EXISTS messages (id TEXT PRIMARY KEY, memorial TEXT NOT NULL REFERENCES memorials(id) ON DELETE CASCADE, name TEXT NOT NULL, body TEXT NOT NULL, author_id TEXT REFERENCES accounts(id) ON DELETE SET NULL, email TEXT NOT NULL DEFAULT '', state TEXT NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','approved','rejected')), created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;
    CREATE INDEX IF NOT EXISTS memorial_messages ON messages(memorial, state, created DESC);
    CREATE TABLE IF NOT EXISTS reports (id TEXT PRIMARY KEY, message TEXT NOT NULL REFERENCES messages(id) ON DELETE CASCADE, reason TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;
    CREATE TABLE IF NOT EXISTS transactions (id TEXT PRIMARY KEY, account TEXT NOT NULL REFERENCES accounts(id) ON DELETE CASCADE, plan TEXT NOT NULL REFERENCES plans(id), created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;
    CREATE TABLE IF NOT EXISTS audit (id TEXT PRIMARY KEY, actor TEXT NOT NULL, action TEXT NOT NULL, subject TEXT NOT NULL, created TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP) STRICT;
    CREATE TABLE IF NOT EXISTS limits (bucket TEXT PRIMARY KEY, count INTEGER NOT NULL, expires INTEGER NOT NULL) STRICT;
    CREATE TABLE IF NOT EXISTS seeds (id TEXT PRIMARY KEY) STRICT;
  `);
  connection.exec("BEGIN IMMEDIATE");
  try {
    const columns = connection.prepare("PRAGMA table_info(messages)").all();
    if (!columns.some(column => column.name === "author_id")) {
      connection.exec("ALTER TABLE messages ADD COLUMN author_id TEXT REFERENCES accounts(id) ON DELETE SET NULL");
    }
    const plan = connection.prepare("INSERT OR IGNORE INTO plans(id,name,photos,benefits) VALUES (?,?,?,?)");
    plan.run("free", "Free", 1, "Historia y dedicatoria|Mensajes con aprobación|Enlace para compartir");
    plan.run("premium", "Premium", 8, "Álbum con más fotografías|Historia y dedicatoria|Mensajes con aprobación");
    plan.run("premium-plus", "Premium Plus", 20, "Álbum ampliado|Historia y dedicatoria|Mensajes con aprobación");
    if (connection.prepare("INSERT OR IGNORE INTO seeds VALUES ('memorials-v1')").run().changes) {
      for (const pet of examples) {
        const id = randomUUID();
        connection.prepare("INSERT INTO memorials(id,slug,name,species,born,died,title,dedication,story,favorite,visibility,state,photos,published) VALUES (?,?,?,?,?,?,?,?,?,?,'public','published',?,?)").run(id, pet.slug, pet.name, pet.species, pet.born, pet.died, pet.title, pet.dedication, pet.story, pet.favorite, JSON.stringify([pet.photo]), pet.died);
        connection.prepare("INSERT INTO messages(id,memorial,name,body,state) VALUES (?,?,?,?,'approved')").run(randomUUID(), id, "Familia · Ejemplo", "Siempre vamos a guardar un lugar para vos en nuestros recuerdos.");
      }
    }
    if (connection.prepare("INSERT OR IGNORE INTO seeds VALUES ('mural-v2')").run().changes) {
      const insert=connection.prepare("INSERT OR IGNORE INTO memorials(id,slug,name,species,born,died,title,dedication,story,favorite,visibility,state,photos,published) VALUES (?,?,?,?,?,?,?,?,?,?,'public','published',?,?)");
      for (const pet of tributeFixtures) insert.run(pet.id,pet.slug,pet.name,pet.species,pet.born,pet.died,pet.title,pet.dedication,pet.story,pet.favorite,pet.photos,pet.published);
    }
    const admin = process.env.DEMO_ADMIN_PASSWORD;
    if (admin && admin.length >= 12 && !connection.prepare("SELECT id FROM accounts WHERE email='admin@example.test'").get()) {
      connection.prepare("INSERT INTO accounts(id,email,name,secret,role,plan,verified) VALUES (?,?,?,?, 'admin','free',1)").run(randomUUID(), "admin@example.test", "Administración demo", passwordHash(admin));
    }
    connection.exec("COMMIT");
  } catch (error) {
    connection.exec("ROLLBACK");
    connection.close();
    throw error;
  }
  database = connection;
  return connection;
}

export function canRead(pet: Memorial, account?: Account | null) {
  return account?.role === "admin" || (pet.owner !== null && account?.id === pet.owner) ||
    (pet.state === "published" && pet.visibility !== "private");
}

export function atomic<T>(work: () => T): T {
  const connection = db();
  connection.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    connection.exec("COMMIT");
    return result;
  } catch (error) {
    connection.exec("ROLLBACK");
    throw error;
  }
}

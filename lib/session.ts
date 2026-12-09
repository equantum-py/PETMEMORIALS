import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { createHash, randomBytes } from "node:crypto";
import { db, type Account } from "./db";

export const hashToken = (value: string) => createHash("sha256").update(value).digest("hex");
export const newToken = () => randomBytes(32).toString("hex");
export const cookieName = "pet_session";
export const appUrl = () => process.env.APP_URL || "http://localhost:3000";

export async function account() {
  const token = (await cookies()).get(cookieName)?.value;
  if (!token) return null;
  return (db().prepare("SELECT a.* FROM accounts a JOIN sessions s ON s.account=a.id WHERE s.token=? AND s.expires>? AND a.suspended=0 AND a.verified=1").get(hashToken(token), Date.now()) as Account | undefined) ?? null;
}

export async function requireAccount() {
  const user = await account();
  if (!user) redirect("/iniciar-sesion");
  return user;
}

export async function startSession(id: string) {
  const token = newToken();
  const maxAge = 60 * 60 * 24 * 7;
  const connection = db();
  connection.prepare("DELETE FROM sessions WHERE expires <= ?").run(Date.now());
  connection.prepare("INSERT INTO sessions VALUES (?,?,?)").run(hashToken(token), id, Date.now() + maxAge * 1000);
  (await cookies()).set(cookieName, token, { httpOnly: true, sameSite: "lax", secure: appUrl().startsWith("https://"), path: "/", maxAge });
}

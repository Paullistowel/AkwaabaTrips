import "server-only";
import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cache } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { query } from "./db";

const derive = promisify(scrypt) as (pw: string, salt: Buffer, len: number) => Promise<Buffer>;
const COOKIE = "at_session";
const DAYS = 7;
const sha = (t: string) => createHash("sha256").update(t).digest("hex");

export type User = { id: number; email: string; name: string; role: "admin" | "staff" };

export async function hashPassword(pw: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(pw, salt, 64)).toString("hex")}`;
}
export async function verifyPassword(pw: string, stored: string) {
  const [salt, hash] = stored.split(":").map((h) => Buffer.from(h, "hex"));
  const got = await derive(pw, salt, 64);
  return got.length === hash.length && timingSafeEqual(got, hash);
}

let decoy: Promise<string> | undefined;
export async function signIn(email: string, password: string) {
  const [u] = await query<{ id: number; password_hash: string; active: boolean }>("select id, password_hash, active from users where email = $1", [email.trim().toLowerCase()]);
  // Hash even when the account is unknown, so timing doesn't reveal which emails exist.
  const ok = await verifyPassword(password, u?.password_hash ?? (await (decoy ??= hashPassword("decoy"))));
  if (!u || !ok || !u.active) return false;
  await startSession(u.id);
  return true;
}

export async function startSession(userId: number) {
  const token = randomBytes(32).toString("base64url");
  await query("delete from sessions where expires_at < now()");
  await query("insert into sessions(token_hash, user_id, expires_at) values ($1,$2, now() + make_interval(days => $3))", [sha(token), userId, DAYS]);
  (await cookies()).set(COOKIE, token, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production" && !process.env.PGLITE_DIR, path: "/", maxAge: DAYS * 86_400 });
}

export async function signOut() {
  const jar = await cookies();
  const token = jar.get(COOKIE)?.value;
  if (token) await query("delete from sessions where token_hash = $1", [sha(token)]);
  jar.delete(COOKIE);
}

export const currentUser = cache(async (): Promise<User | null> => {
  const token = (await cookies()).get(COOKIE)?.value;
  if (!token) return null;
  const [u] = await query<User>(
    "select u.id, u.email, u.name, u.role from sessions s join users u on u.id = s.user_id where s.token_hash = $1 and s.expires_at > now() and u.active", [sha(token)]);
  return u ?? null;
});

/** Guards every admin page and action. Staff handle bookings; admins also manage inventory, team and settings. */
export async function requireUser(role: "staff" | "admin" = "staff"): Promise<User> {
  const user = await currentUser();
  if (!user) redirect("/admin/login");
  if (role === "admin" && user.role !== "admin") redirect("/admin?denied=1");
  return user;
}

export async function hasUsers() {
  return (await query("select 1 from users limit 1")).length > 0;
}

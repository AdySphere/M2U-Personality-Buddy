import "server-only";
import { createHash, randomBytes, randomUUID, scrypt as scryptCb, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";
import { cookies } from "next/headers";
import { demoStore } from "@/lib/db/demo-store";
import { isProduction } from "@/lib/config";

const scrypt = promisify(scryptCb) as (pw: string, salt: Buffer, keylen: number) => Promise<Buffer>;
export const DEMO_SESSION_COOKIE = "m2u_demo_session";
const SESSION_DAYS = 14;

async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const key = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${key.toString("hex")}`;
}

async function verifyPassword(password: string, stored: string) {
  const [, saltHex, keyHex] = stored.split("$");
  if (!saltHex || !keyHex) return false;
  const key = await scrypt(password, Buffer.from(saltHex, "hex"), 64);
  const expected = Buffer.from(keyHex, "hex");
  return expected.length === key.length && timingSafeEqual(expected, key);
}

const sha256 = (v: string) => createHash("sha256").update(v).digest("hex");

export async function demoSignUp(email: string, password: string) {
  const data = await demoStore.raw();
  const normalised = email.toLowerCase();
  if (data.auth.users.some((u) => u.email === normalised)) return { error: "An account with this email already exists." as const };
  const user = { id: randomUUID(), email: normalised, password_hash: await hashPassword(password), created_at: new Date().toISOString() };
  data.auth.users.push(user);
  await demoStore.persist();
  return { user: { id: user.id, email: user.email } };
}

export async function demoSignIn(email: string, password: string) {
  const data = await demoStore.raw();
  const user = data.auth.users.find((u) => u.email === email.toLowerCase());
  // Always run a hash to keep timing similar whether or not the user exists.
  const ok = user ? await verifyPassword(password, user.password_hash) : (await hashPassword(password), false);
  if (!user || !ok) return { error: "That email and password combination didn't work." as const };
  return { user: { id: user.id, email: user.email } };
}

export async function createDemoSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const data = await demoStore.raw();
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000);
  data.auth.sessions = data.auth.sessions.filter((s) => new Date(s.expires_at) > new Date());
  data.auth.sessions.push({ token_hash: sha256(token), user_id: userId, expires_at: expires.toISOString() });
  await demoStore.persist();
  (await cookies()).set(DEMO_SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: isProduction,
    path: "/",
    expires,
  });
}

export async function getDemoSessionUser(): Promise<{ id: string; email: string } | null> {
  const token = (await cookies()).get(DEMO_SESSION_COOKIE)?.value;
  if (!token) return null;
  const data = await demoStore.raw();
  const session = data.auth.sessions.find((s) => s.token_hash === sha256(token));
  if (!session || new Date(session.expires_at) <= new Date()) return null;
  const user = data.auth.users.find((u) => u.id === session.user_id);
  return user ? { id: user.id, email: user.email } : null;
}

export async function destroyDemoSession() {
  const store = await cookies();
  const token = store.get(DEMO_SESSION_COOKIE)?.value;
  if (token) {
    const data = await demoStore.raw();
    data.auth.sessions = data.auth.sessions.filter((s) => s.token_hash !== sha256(token));
    await demoStore.persist();
  }
  store.delete(DEMO_SESSION_COOKIE);
}

export async function deleteDemoAuthUser(userId: string) {
  const data = await demoStore.raw();
  data.auth.users = data.auth.users.filter((u) => u.id !== userId);
  data.auth.sessions = data.auth.sessions.filter((s) => s.user_id !== userId);
  await demoStore.persist();
}

export async function demoAuthUserCount() {
  return (await demoStore.raw()).auth.users.length;
}

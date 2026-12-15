import crypto from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "altincag_panel";
const SESSION_MAX_AGE_S = 60 * 60 * 24 * 14; // 14 gün
const DEFAULT_PASSWORD = "altincag2026";

function getSecret() {
  return process.env.ADMIN_PASSWORD?.trim() || DEFAULT_PASSWORD;
}

/** Firebase App Hosting / ortam değişkenlerinde ADMIN_PASSWORD tanımlanmadıysa varsayılan şifre kullanılır. */
export function isUsingDefaultPassword() {
  return !process.env.ADMIN_PASSWORD?.trim();
}

function sign(payload: string) {
  return crypto.createHmac("sha256", getSecret()).update(payload).digest("hex");
}

export function verifyPassword(input: string) {
  const expected = Buffer.from(getSecret());
  const actual = Buffer.from(input.trim());
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function createSessionToken() {
  const payload = `admin:${Date.now()}`;
  return `${payload}.${sign(payload)}`;
}

export function isAdminAuthenticated() {
  const token = cookies().get(COOKIE_NAME)?.value;
  if (!token) return false;
  const dot = token.lastIndexOf(".");
  if (dot === -1) return false;
  const payload = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  const expected = sign(payload);
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  // Oturum süresi dolduysa (çerez kopyalanmış olsa bile) reddet
  const issuedAt = Number(payload.split(":")[1]);
  if (!Number.isFinite(issuedAt)) return false;
  return Date.now() - issuedAt < SESSION_MAX_AGE_S * 1000;
}

export function setAdminCookie() {
  cookies().set(COOKIE_NAME, createSessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_MAX_AGE_S,
  });
}

export function clearAdminCookie() {
  cookies().set(COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
}

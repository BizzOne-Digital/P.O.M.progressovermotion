import "server-only";
import { createHash, randomBytes } from "crypto";
import bcrypt from "bcryptjs";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import type { Types } from "mongoose";
import { connectDB, hasDb } from "./db";
import { SessionModel } from "@/models/Session";
import { AdminUserModel } from "@/models/AdminUser";
import { CustomerModel } from "@/models/Customer";

export const ADMIN_COOKIE = "pom_admin";
export const CUSTOMER_COOKIE = "pom_customer";
type Kind = "admin" | "customer";
const TTL: Record<Kind, number> = { admin: 8 * 3600_000, customer: 30 * 24 * 3600_000 };
const cookieName = (k: Kind) => (k === "admin" ? ADMIN_COOKIE : CUSTOMER_COOKIE);

export const hashToken = (t: string) => createHash("sha256").update(t).digest("hex");
export const newToken = () => randomBytes(32).toString("hex");
export const hashPassword = (p: string) => bcrypt.hash(p, 12);
export const verifyPassword = (p: string, h: string) => bcrypt.compare(p, h);
// Constant-ish timing when the account doesn't exist.
const DUMMY_HASH = "$2a$12$CwTycUXWue0Thq9StjUM0uJ8.5kKXa8bM6mJ6n0pZ0iYkF7m2Q9xS";
export const burnPasswordCheck = (p: string) => bcrypt.compare(p, DUMMY_HASH).catch(() => false);

export async function createSession(kind: Kind, userId: Types.ObjectId | string) {
  await connectDB();
  const token = newToken();
  const expiresAt = new Date(Date.now() + TTL[kind]);
  await SessionModel.create({ tokenHash: hashToken(token), userId, kind, expiresAt });
  (await cookies()).set(cookieName(kind), token, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", expires: expiresAt });
}

export async function destroySession(kind: Kind) {
  const jar = await cookies();
  const token = jar.get(cookieName(kind))?.value;
  if (token && hasDb()) { await connectDB(); await SessionModel.deleteOne({ tokenHash: hashToken(token) }); }
  jar.delete(cookieName(kind));
}

async function getSession(kind: Kind) {
  if (!hasDb()) return null;
  const token = (await cookies()).get(cookieName(kind))?.value;
  if (!token || token.length !== 64) return null;
  await connectDB();
  return SessionModel.findOne({ tokenHash: hashToken(token), kind, expiresAt: { $gt: new Date() } }).lean<{ userId: Types.ObjectId }>();
}

export async function getAdminSession() { return getSession("admin"); }

export async function getAdmin() {
  const s = await getSession("admin");
  if (!s) return null;
  return AdminUserModel.findById(s.userId).lean<{ _id: Types.ObjectId; email: string; role: "owner" | "admin" | "editor" }>();
}

/** Call at the top of EVERY admin page/action. Middleware is not relied on. */
export async function requireAdmin(roles: ("owner" | "admin" | "editor")[] = ["owner", "admin", "editor"]) {
  const a = await getAdmin();
  if (!a || !roles.includes(a.role)) redirect("/admin/login");
  return a;
}

export type CustomerView = { _id: Types.ObjectId; email: string; firstName?: string; lastName?: string; address?: Record<string, string>; wishlist?: string[] };
export async function getCustomer() {
  const s = await getSession("customer");
  if (!s) return null;
  return CustomerModel.findById(s.userId).lean<CustomerView>();
}

/** CSRF defence for cookie-authenticated JSON routes (Server Actions get this from Next automatically). */
export async function assertSameOrigin() {
  const h = await headers();
  const origin = h.get("origin");
  const host = h.get("x-forwarded-host") || h.get("host");
  if (origin && host && new URL(origin).host !== host) throw new Error("Cross-origin request blocked");
}

/** Only allow relative in-site redirects. */
export const safeRedirect = (to: unknown, fallback = "/") => (typeof to === "string" && to.startsWith("/") && !to.startsWith("//") && !to.includes("\\") ? to : fallback);

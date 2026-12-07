"use server";
import { z } from "zod";
import { redirect } from "next/navigation";
import { headers } from "next/headers";
import { connectDB, hasDb } from "@/lib/db";
import { CustomerModel } from "@/models/Customer";
import { PasswordResetTokenModel } from "@/models/PasswordResetToken";
import { SessionModel } from "@/models/Session";
import { burnPasswordCheck, createSession, destroySession, hashPassword, hashToken, newToken, safeRedirect, verifyPassword } from "@/lib/auth";
import { rateLimit } from "@/lib/rate-limit";
import { sendMail } from "@/lib/email";

export type FormState = { error?: string; ok?: string } | undefined;
const Password = z.string().min(10, "Password must be at least 10 characters.").max(200);
const ip = async () => (await headers()).get("x-forwarded-for")?.split(",")[0].trim() || "unknown";
const noDb: FormState = { error: "Accounts are temporarily unavailable." };

export async function registerAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return noDb;
  if (!rateLimit(`reg:${await ip()}`, 5, 15 * 60_000)) return { error: "Too many attempts. Try again later." };
  const p = z.object({ firstName: z.string().trim().min(1).max(80), lastName: z.string().trim().max(80), email: z.string().trim().toLowerCase().email(), password: Password }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await connectDB();
  if (await CustomerModel.exists({ email: p.data.email })) return { error: "An account with this email may already exist. Try logging in or resetting your password." };
  const c = await CustomerModel.create({ email: p.data.email, firstName: p.data.firstName, lastName: p.data.lastName, passwordHash: await hashPassword(p.data.password) });
  await createSession("customer", c._id);
  redirect(safeRedirect(fd.get("next"), "/account"));
}

export async function loginAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return noDb;
  const email = String(fd.get("email") || "").trim().toLowerCase();
  if (!rateLimit(`login:${await ip()}:${email}`, 8, 15 * 60_000)) return { error: "Too many attempts. Try again in 15 minutes." };
  await connectDB();
  const c = await CustomerModel.findOne({ email }).select("+passwordHash").lean<{ _id: string; passwordHash: string }>();
  const pw = String(fd.get("password") || "");
  if (!c) { await burnPasswordCheck(pw); return { error: "Incorrect email or password." }; }
  if (!(await verifyPassword(pw, c.passwordHash))) return { error: "Incorrect email or password." };
  await createSession("customer", c._id);
  redirect(safeRedirect(fd.get("next"), "/account"));
}

export async function logoutAction() {
  await destroySession("customer");
  redirect("/");
}

export async function forgotPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const generic: FormState = { ok: "If an account exists for that email, a reset link has been sent." };
  if (!hasDb()) return noDb;
  if (!rateLimit(`fp:${await ip()}`, 5, 15 * 60_000)) return generic;
  const email = z.string().trim().toLowerCase().email().safeParse(fd.get("email"));
  if (!email.success) return { error: "Enter a valid email." };
  await connectDB();
  const c = await CustomerModel.findOne({ email: email.data }).lean<{ _id: string }>();
  if (c) {
    const token = newToken();
    await PasswordResetTokenModel.create({ customerId: c._id, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + 3600_000) });
    const site = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
    await sendMail(email.data, "Reset your P.O.M. password", ["We received a request to reset your password. This link expires in 1 hour:", `${site}/reset-password?token=${token}`, "If you didn't request this, you can ignore this email."]);
  }
  return generic;
}

export async function resetPasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  if (!hasDb()) return noDb;
  const p = z.object({ token: z.string().regex(/^[a-f0-9]{64}$/), password: Password }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: p.error.issues[0].message };
  await connectDB();
  const t = await PasswordResetTokenModel.findOneAndUpdate({ tokenHash: hashToken(p.data.token), usedAt: null, expiresAt: { $gt: new Date() } }, { $set: { usedAt: new Date() } }).lean<{ customerId: string }>();
  if (!t) return { error: "This reset link is invalid or has expired." };
  await CustomerModel.updateOne({ _id: t.customerId }, { $set: { passwordHash: await hashPassword(p.data.password) } });
  await SessionModel.deleteMany({ userId: t.customerId, kind: "customer" }); // sign out everywhere
  return { ok: "Password updated. You can now log in." };
}

"use server";
import { z } from "zod";
import { revalidatePath } from "next/cache";
import { connectDB } from "@/lib/db";
import { getCustomer, hashPassword, verifyPassword } from "@/lib/auth";
import { CustomerModel } from "@/models/Customer";
import type { FormState } from "@/app/(auth)/actions";

export async function updateProfileAction(_: FormState, fd: FormData): Promise<FormState> {
  const c = await getCustomer();
  if (!c) return { error: "Please log in again." };
  const p = z.object({
    firstName: z.string().trim().max(80), lastName: z.string().trim().max(80),
    name: z.string().trim().max(120), line1: z.string().trim().max(160), line2: z.string().trim().max(160), city: z.string().trim().max(80),
    state: z.string().trim().max(80), postalCode: z.string().trim().max(12), phone: z.string().trim().max(30),
  }).safeParse(Object.fromEntries(fd));
  if (!p.success) return { error: "Please check your details." };
  const { firstName, lastName, ...address } = p.data;
  await connectDB();
  await CustomerModel.updateOne({ _id: c._id }, { $set: { firstName, lastName, address: { ...address, country: "US" } } });
  revalidatePath("/account");
  return { ok: "Saved." };
}

export async function changePasswordAction(_: FormState, fd: FormData): Promise<FormState> {
  const c = await getCustomer();
  if (!c) return { error: "Please log in again." };
  const next = String(fd.get("newPassword") || "");
  if (next.length < 10) return { error: "New password must be at least 10 characters." };
  await connectDB();
  const doc = await CustomerModel.findById(c._id).select("+passwordHash").lean<{ passwordHash: string }>();
  if (!doc || !(await verifyPassword(String(fd.get("currentPassword") || ""), doc.passwordHash))) return { error: "Current password is incorrect." };
  await CustomerModel.updateOne({ _id: c._id }, { $set: { passwordHash: await hashPassword(next) } });
  return { ok: "Password updated." };
}

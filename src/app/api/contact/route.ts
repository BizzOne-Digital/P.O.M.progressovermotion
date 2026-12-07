import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, hasDb } from "@/lib/db";
import { ContactMessageModel } from "@/models/ContactMessage";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().toLowerCase().email().max(254),
  orderNumber: z.string().trim().max(40).optional().default(""),
  subject: z.string().trim().min(1).max(160),
  message: z.string().trim().min(5).max(4000),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(req: Request) {
  if (!rateLimit(`ct:${clientIp(req)}`, 3, 60_000)) return NextResponse.json({ error: "Too many messages. Try again shortly." }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please complete all required fields." }, { status: 400 });
  if (!hasDb()) return NextResponse.json({ error: "Messaging is temporarily unavailable. Please email info@wearpom.com." }, { status: 503 });
  const { website: _hp, ...data } = parsed.data;
  await connectDB();
  await ContactMessageModel.create(data);
  return NextResponse.json({ success: true });
}

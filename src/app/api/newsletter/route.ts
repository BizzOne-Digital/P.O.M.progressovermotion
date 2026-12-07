import { NextResponse } from "next/server";
import { randomBytes } from "crypto";
import { z } from "zod";
import { connectDB, hasDb } from "@/lib/db";
import { SubscriberModel } from "@/models/Subscriber";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const Body = z.object({ email: z.string().trim().toLowerCase().email().max(254), consent: z.literal(true) });

export async function POST(req: Request) {
  if (!rateLimit(`nl:${clientIp(req)}`, 5, 60_000)) return NextResponse.json({ error: "Too many requests. Try again shortly." }, { status: 429 });
  const parsed = Body.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email and confirm consent." }, { status: 400 });
  if (!hasDb()) return NextResponse.json({ error: "Sign-up is temporarily unavailable." }, { status: 503 });
  await connectDB();
  const { email } = parsed.data;
  const existing = await SubscriberModel.findOne({ email }).lean<{ status: string }>();
  if (existing?.status === "subscribed") return NextResponse.json({ message: "You're already on the list." });
  await SubscriberModel.updateOne(
    { email },
    { $set: { consent: true, status: "subscribed", source: "website" }, $setOnInsert: { unsubscribeToken: randomBytes(24).toString("hex") } },
    { upsert: true },
  );
  return NextResponse.json({ message: "You're on the list. Watch your inbox for early access." });
}

/** One-click unsubscribe: /api/newsletter?token=... */
export async function GET(req: Request) {
  const token = new URL(req.url).searchParams.get("token") || "";
  if (!/^[a-f0-9]{48}$/.test(token) || !hasDb()) return new NextResponse("Invalid link.", { status: 400 });
  await connectDB();
  await SubscriberModel.updateOne({ unsubscribeToken: token }, { $set: { status: "unsubscribed" } });
  return new NextResponse("You have been unsubscribed.", { headers: { "Content-Type": "text/plain" } });
}

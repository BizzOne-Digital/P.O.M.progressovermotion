import { NextResponse } from "next/server";
import { z } from "zod";
import { connectDB, hasDb } from "@/lib/db";
import { OrderModel } from "@/models/Order";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const Body = z.object({ orderNumber: z.string().trim().toUpperCase().max(30), email: z.string().trim().toLowerCase().email() });

/** Requires order number AND matching email; generic error prevents enumeration; rate-limited. */
export async function POST(req: Request) {
  if (!rateLimit(`ot:${clientIp(req)}`, 8, 10 * 60_000)) return NextResponse.json({ error: "Too many lookups. Try again later." }, { status: 429 });
  const p = Body.safeParse(await req.json().catch(() => null));
  if (!p.success || !hasDb()) return NextResponse.json({ error: "We couldn't find an order matching those details." }, { status: 404 });
  await connectDB();
  const o = await OrderModel.findOne({ orderNumber: p.data.orderNumber, email: p.data.email })
    .select("orderNumber createdAt paymentStatus fulfillmentStatus carrier trackingNumber trackingUrl items.name items.qty items.color items.size")
    .lean();
  if (!o) return NextResponse.json({ error: "We couldn't find an order matching those details." }, { status: 404 });
  return NextResponse.json({ order: o }, { headers: { "Cache-Control": "no-store" } });
}

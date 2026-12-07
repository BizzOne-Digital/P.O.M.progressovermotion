import { NextResponse } from "next/server";
import { hasDb } from "@/lib/db";
import { releaseExpiredReservations } from "@/services/inventory";

/** Vercel Cron (see vercel.json). Protected with CRON_SECRET. */
export async function GET(req: Request) {
  if (!process.env.CRON_SECRET || req.headers.get("authorization") !== `Bearer ${process.env.CRON_SECRET}`) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!hasDb()) return NextResponse.json({ released: 0 });
  return NextResponse.json({ released: await releaseExpiredReservations(200) });
}

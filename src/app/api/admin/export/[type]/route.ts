import { connectDB } from "@/lib/db";
import { getAdmin } from "@/lib/auth";
import { SubscriberModel } from "@/models/Subscriber";
import { OrderModel } from "@/models/Order";
import { CustomerModel } from "@/models/Customer";

const csv = (rows: (string | number | undefined | null)[][]) =>
  rows.map((r) => r.map((v) => { let s = String(v ?? ""); if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`; return `"${s.replace(/"/g, '""')}"`; }).join(",")).join("\n");

/** Admin-only CSV exports (customer data export / ownership handover). Formula-injection safe. */
export async function GET(_: Request, { params }: { params: Promise<{ type: string }> }) {
  const admin = await getAdmin();
  if (!admin || admin.role === "editor") return new Response("Unauthorized", { status: 401 });
  const { type } = await params;
  await connectDB();
  let body = "";
  if (type === "subscribers") {
    const s = await SubscriberModel.find().sort({ createdAt: -1 }).lean<{ email: string; status: string; createdAt: Date }[]>();
    body = csv([["email", "status", "subscribed_at"], ...s.map((x) => [x.email, x.status, x.createdAt?.toISOString()])]);
  } else if (type === "orders") {
    const o = await OrderModel.find().sort({ createdAt: -1 }).lean<{ orderNumber: string; createdAt: Date; email: string; total: number; paymentStatus: string; fulfillmentStatus: string; trackingNumber?: string; items: { sku: string; qty: number }[]; shippingAddress?: Record<string, string> }[]>();
    body = csv([["order", "date", "email", "total_usd", "payment", "fulfillment", "tracking", "items", "ship_name", "ship_address", "ship_city", "ship_state", "ship_zip"],
      ...o.map((x) => [x.orderNumber, x.createdAt?.toISOString(), x.email, (x.total / 100).toFixed(2), x.paymentStatus, x.fulfillmentStatus, x.trackingNumber, x.items.map((i) => `${i.sku}x${i.qty}`).join(" "),
        x.shippingAddress?.name, `${x.shippingAddress?.line1 ?? ""} ${x.shippingAddress?.line2 ?? ""}`.trim(), x.shippingAddress?.city, x.shippingAddress?.state, x.shippingAddress?.postalCode])]);
  } else if (type === "customers") {
    const c = await CustomerModel.find().sort({ createdAt: -1 }).lean<{ email: string; firstName?: string; lastName?: string; createdAt: Date }[]>();
    body = csv([["email", "first_name", "last_name", "created_at"], ...c.map((x) => [x.email, x.firstName, x.lastName, x.createdAt?.toISOString()])]);
  } else return new Response("Not found", { status: 404 });
  return new Response(body, { headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="pom-${type}-${new Date().toISOString().slice(0, 10)}.csv"`, "Cache-Control": "no-store" } });
}

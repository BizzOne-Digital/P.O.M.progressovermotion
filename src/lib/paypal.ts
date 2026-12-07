import "server-only";

export const paypalEnabled = () => Boolean(process.env.PAYPAL_CLIENT_ID && process.env.PAYPAL_CLIENT_SECRET);
const base = () => (process.env.PAYPAL_MODE === "live" ? "https://api-m.paypal.com" : "https://api-m.sandbox.paypal.com");

async function token() {
  const r = await fetch(`${base()}/v1/oauth2/token`, {
    method: "POST", cache: "no-store",
    headers: { Authorization: `Basic ${Buffer.from(`${process.env.PAYPAL_CLIENT_ID}:${process.env.PAYPAL_CLIENT_SECRET}`).toString("base64")}`, "Content-Type": "application/x-www-form-urlencoded" },
    body: "grant_type=client_credentials",
  });
  if (!r.ok) throw new Error("PayPal auth failed");
  return (await r.json()).access_token as string;
}

async function call<T>(path: string, init: { method: string; body?: unknown; requestId?: string }): Promise<T> {
  const r = await fetch(`${base()}${path}`, {
    method: init.method, cache: "no-store",
    headers: { Authorization: `Bearer ${await token()}`, "Content-Type": "application/json", ...(init.requestId ? { "PayPal-Request-Id": init.requestId } : {}) },
    body: init.body ? JSON.stringify(init.body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`PayPal ${path} failed: ${r.status}`);
  return data as T;
}

const money = (cents: number) => (cents / 100).toFixed(2);

export async function createPaypalOrder(o: { orderNumber: string; total: number; currency: string; returnUrl: string; cancelUrl: string }) {
  return call<{ id: string; links: { rel: string; href: string }[] }>("/v2/checkout/orders", {
    method: "POST", requestId: `create-${o.orderNumber}`,
    body: {
      intent: "CAPTURE",
      purchase_units: [{ reference_id: o.orderNumber, custom_id: o.orderNumber, amount: { currency_code: o.currency, value: money(o.total) } }],
      payment_source: { paypal: { experience_context: { brand_name: "P.O.M.", user_action: "PAY_NOW", shipping_preference: "NO_SHIPPING", return_url: o.returnUrl, cancel_url: o.cancelUrl } } },
    },
  });
}

type Capture = { id: string; status: string; purchase_units: { custom_id?: string; payments?: { captures?: { id: string; status: string; amount: { value: string; currency_code: string } }[] } }[] };
export async function capturePaypalOrder(paypalOrderId: string) {
  return call<Capture>(`/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}/capture`, { method: "POST", requestId: `capture-${paypalOrderId}` });
}
export async function getPaypalOrder(paypalOrderId: string) {
  return call<Capture>(`/v2/checkout/orders/${encodeURIComponent(paypalOrderId)}`, { method: "GET" });
}
export async function refundPaypalCapture(captureId: string) {
  return call<{ status: string }>(`/v2/payments/captures/${encodeURIComponent(captureId)}/refund`, { method: "POST", body: {}, requestId: `refund-${captureId}` });
}
export const toCents = (v: string) => Math.round(Number(v) * 100);

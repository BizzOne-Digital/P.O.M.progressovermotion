// E2E payment/inventory safety suite. Run ONLY against a disposable test DB:
//   TEST_MONGODB_URI=... TEST_BASE_URL=http://localhost:3000 STRIPE_WEBHOOK_SECRET=whsec_... npm run test:e2e
// Server must run with a sk_test_ key and the same webhook secret, and seeded dev products (npm run seed -- --dev-products).
import mongoose from "mongoose"; import Stripe from "stripe";
const B = process.env.TEST_BASE_URL || "http://localhost:3000"; const SKU = "POM-TS-01-BLA-S";
await mongoose.connect(process.env.TEST_MONGODB_URI); const db = mongoose.connection.db;
const P = db.collection("products"), O = db.collection("orders"), R = db.collection("inventoryreservations"), E = db.collection("paymentevents");
const stock = async () => (await P.findOne({ "variants.sku": SKU })).variants.find((v) => v.sku === SKU).stock;
const ok = (c, m) => console.log(c ? "PASS" : "FAIL", m);

// 1) Concurrency: stock 1, 6 parallel checkouts -> exactly 1 reaches payment init; all others "sold out"; stock restored after payment init fails (fake key)
await P.updateOne({ "variants.sku": SKU }, { $set: { "variants.$.stock": 1 } });
const body = (e) => JSON.stringify({ items: [{ sku: SKU, qty: 1 }], email: e, shippingAddress: { name: "T", line1: "1 St", city: "X", state: "NY", postalCode: "10001" }, billingSameAsShipping: true, shippingMethodId: "standard", provider: "stripe" });
const rs = await Promise.all([...Array(6)].map((_, i) => fetch(`${B}/api/checkout`, { method: "POST", headers: { "Content-Type": "application/json", Origin: B, "X-Forwarded-For": `10.0.0.${i}` }, body: body(`c${i}@t.co`) }).then((r) => r.status)));
console.log("statuses", rs.join(","));
ok(rs.filter((s) => s === 502).length === 1 && rs.filter((s) => s === 409).length === 5, "only one buyer reserved the last unit (others 409)");
ok((await stock()) === 1, "failed payment init released the reservation (stock back to 1)");
ok((await R.countDocuments({ status: "active" })) === 0, "no dangling active reservations");

// 2) Webhook: paid once, idempotent on replay, stock not double-decremented
const s = new Stripe("sk_test_x"); const secret = process.env.STRIPE_WEBHOOK_SECRET;
async function mkOrder(total) {
  const { insertedId } = await O.insertOne({ orderNumber: `POM-TEST-${Math.random().toString(36).slice(2, 8)}`, accessKey: "x", email: "w@t.co", items: [{ sku: SKU, qty: 1, name: "Tee", lineTotal: total }], total, subtotal: total, discount: 0, shipping: 0, tax: 0, paymentStatus: "pending", fulfillmentStatus: "unfulfilled", paymentProvider: "stripe", createdAt: new Date(), updatedAt: new Date() });
  await P.updateOne({ "variants.sku": SKU }, { $inc: { "variants.$.stock": -1 } });
  await R.insertOne({ orderId: insertedId, items: [{ sku: SKU, qty: 1 }], status: "active", expiresAt: new Date(Date.now() + 9e5) });
  return insertedId;
}
async function hook(id, orderId, amount, type = "checkout.session.completed") {
  const payload = JSON.stringify({ id, object: "event", type, data: { object: { id: "cs_test", object: "checkout.session", payment_status: "paid", amount_total: amount, metadata: { orderId: String(orderId) }, payment_intent: "pi_test" } } });
  const r = await fetch(`${B}/api/webhooks/stripe`, { method: "POST", headers: { "stripe-signature": s.webhooks.generateTestHeaderString({ payload, secret }), "Content-Type": "application/json" }, body: payload });
  return r.status;
}
await P.updateOne({ "variants.sku": SKU }, { $set: { "variants.$.stock": 5 } });
const o1 = await mkOrder(4900);
const st = [await hook("evt_1", o1, 4900), await hook("evt_1", o1, 4900), await hook("evt_2", o1, 4900)];
const ord = await O.findOne({ _id: o1 });
ok(st.every((x) => x === 200) && ord.paymentStatus === "paid" && ord.fulfillmentStatus === "processing", "webhook marks order paid");
ok((await stock()) === 4, "replayed/duplicate events don't decrement stock twice");
ok((await E.countDocuments({ eventId: "evt_1" })) === 1, "event ledger idempotent");
ok((await R.findOne({ orderId: o1 })).status === "committed", "reservation committed");

// 3) Amount mismatch rejected
const o2 = await mkOrder(4900);
await hook("evt_3", o2, 100);
ok((await O.findOne({ _id: o2 })).paymentStatus === "pending", "wrong paid amount does NOT mark order paid");

// 4) Bad signature rejected
const bad = await fetch(`${B}/api/webhooks/stripe`, { method: "POST", headers: { "stripe-signature": "t=1,v1=deadbeef" }, body: "{}" });
ok(bad.status === 400, "forged webhook signature rejected");

// 5) Expiry: session expired event releases reservation and cancels order
await hook("evt_4", o2, 0, "checkout.session.expired");
ok((await O.findOne({ _id: o2 })).paymentStatus === "expired" && (await stock()) === 4, "expired session releases stock exactly once");
await hook("evt_5", o2, 0, "checkout.session.expired");
ok((await stock()) === 4, "second expiry does not over-release");
process.exit(0);

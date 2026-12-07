/**
 * Bootstrap script. Run once after configuring .env.local:
 *   npm run seed                 -> creates the first owner admin (only if NO admin exists yet)
 *   npm run seed -- --dev-products  -> also inserts PLACEHOLDER products + placeholder shipping (development only)
 * Never resets an existing admin password; safe to re-run.
 */
import { config } from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
config({ path: ".env.local" }); config();

async function main() {
  const uri = process.env.MONGODB_URI;
  if (!uri) throw new Error("MONGODB_URI missing");
  await mongoose.connect(uri);
  const { AdminUserModel } = await import("../src/models/AdminUser");
  const { ProductModel } = await import("../src/models/Product");
  const { ContentModel } = await import("../src/models/Content");
  await Promise.all(mongoose.modelNames().map((n) => mongoose.model(n).syncIndexes()));

  if ((await AdminUserModel.countDocuments()) === 0) {
    const email = process.env.ADMIN_EMAIL?.toLowerCase();
    const pw = process.env.ADMIN_INITIAL_PASSWORD;
    if (!email || !pw || pw.length < 12) throw new Error("Set ADMIN_EMAIL and ADMIN_INITIAL_PASSWORD (min 12 chars) for first-time bootstrap");
    await AdminUserModel.create({ email, passwordHash: await bcrypt.hash(pw, 12), role: "owner" });
    console.log(`Created owner admin ${email}. Change the password after first login and remove ADMIN_INITIAL_PASSWORD from env.`);
  } else console.log("Admin already exists — skipping (password NOT changed).");

  if (process.argv.includes("--dev-products")) {
    if (process.env.NODE_ENV === "production") throw new Error("Refusing to seed placeholder products in production");
    const { SEED_PRODUCTS } = await import("../src/lib/seed-data");
    for (const p of SEED_PRODUCTS) await ProductModel.updateOne({ slug: p.slug }, { $setOnInsert: p }, { upsert: true });
    await ContentModel.updateOne({ key: "shipping" }, { $setOnInsert: { data: { methods: [{ id: "standard", label: "Standard (PLACEHOLDER RATE)", price: 800, estimate: "PLACEHOLDER — confirm with business" }], freeOver: null, processingTime: "", regions: "Nationwide" } } }, { upsert: true });
    console.log(`Seeded ${SEED_PRODUCTS.length} PLACEHOLDER products and a PLACEHOLDER shipping method.`);
  }
  await mongoose.disconnect();
}
main().catch((e) => { console.error(e.message); process.exit(1); });

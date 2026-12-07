# P.O.M. — Progress Over Motion | Storefront + Admin

Next.js 15 (App Router) · TypeScript · Tailwind CSS v4 · MongoDB Atlas/Mongoose · Stripe · PayPal · Framer Motion · Zod. Built for Vercel.

## 1. Quick start (local)
```bash
npm install
cp .env.example .env.local        # fill in values (section 3)
npm run seed                       # creates the first owner admin (one time only)
npm run seed -- --dev-products     # OPTIONAL, dev only: placeholder products + placeholder shipping rate
npm run dev                        # store: http://localhost:3000   admin: /admin
```

## 2. What's included
**Storefront:** homepage built to the reference design, Shop (filters/sort in the URL), product pages (gallery, zoom, variant stock), collections, categories, New Drops, cart drawer and page, **checkout (Stripe incl. Apple Pay, PayPal)**, order confirmation, **order tracking**, **customer accounts** (register, login, password reset, order history, saved address, change password), wishlist, About, Contact, FAQ, Shipping & Returns, Size Guide (inches/cm toggle), legal pages, 404, sitemap, robots, structured data.

**Admin (`/admin`):** dashboard (live revenue, orders, low-stock and sold-out alerts, 30-day chart, best sellers), Products (create, edit, duplicate, archive/delete, bulk status, variant stock and price, image upload), Categories, Collections, Inventory (quick stock edit), Orders (filter, fulfilment, tracking, customer email, full refund, CSV), Customers (CSV), Promotions, Limited Drops, Homepage, Page Content, Media & Gallery, Subscribers (CSV), Contact Messages, Size Guides, FAQs, Shipping, Payment status, Website Settings, Account (change password).

**Content editing:** Homepage, Settings, Collections, FAQ, Size Guides, Shipping and Legal pages are edited as structured JSON. The server validates every save against a schema, so a broken edit can never reach the live site. Each editor has an image-upload panel. *(Possible upgrade: friendlier form-based editors for these sections.)*

## 3. Environment variables
| Variable | Purpose |
|---|---|
| `MONGODB_URI` | Atlas connection string |
| `NEXT_PUBLIC_SITE_URL` | `https://wearpom.com` in production |
| `ADMIN_EMAIL`, `ADMIN_INITIAL_PASSWORD` | Used **once** by `npm run seed`. Remove after first login. Never re-applied. |
| `STRIPE_SECRET_KEY`, `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`, `STRIPE_WEBHOOK_SECRET` | Card / Apple Pay |
| `PAYPAL_CLIENT_ID`, `PAYPAL_CLIENT_SECRET`, `PAYPAL_MODE` (`sandbox`/`live`) | PayPal |
| `SMTP_HOST/PORT/USER/PASS`, `FROM_EMAIL` | Order and password-reset emails (optional. Without these, no email is sent.) |
| `CRON_SECRET` | Protects the abandoned-checkout cleanup job |

A payment method appears at checkout only when its keys are set **and** it is enabled in Admin → Website Settings. Otherwise checkout says it is unavailable.

## 4. Payments setup
**Stripe:** add your keys. Dashboard → Developers → Webhooks → endpoint `https://wearpom.com/api/webhooks/stripe` with events `checkout.session.completed`, `checkout.session.expired`, `checkout.session.async_payment_succeeded`, `checkout.session.async_payment_failed`, `charge.refunded`. Copy the signing secret into `STRIPE_WEBHOOK_SECRET`. Turn on Apple Pay under Settings → Payment methods.
**PayPal:** create a REST app at developer.paypal.com and use the sandbox keys first. Payment is captured and checked on the server when the customer returns. Set `PAYPAL_MODE=live` for launch.

**How orders stay safe:**
- Prices, discounts and shipping are recalculated on the server. Prices sent from the browser are ignored.
- Stock is held with an atomic update the moment checkout starts, so two buyers can never get the last unit.
- Held stock is released if payment fails or expires: by the Stripe expiry webhook, by the cron job (`vercel.json`, every 15 minutes), and as a sweep at each checkout.
- An order is marked paid only after the webhook signature is verified (or the PayPal capture is checked) **and** the amount matches the order total.
- A ledger of processed payment events stops repeated webhooks from double-processing.
- **Note:** Vercel Hobby only runs cron jobs daily. The per-checkout sweep still covers abandoned carts.

## 5. Tested (local, against a real MongoDB)
- **Access control:** all 17 admin pages require a session (they redirect without one). Customer account pages redirect to login. Exports reject requests without an admin session.
- **Uploads:** upload, store, serve and path-traversal blocking.
- **Checkout:** server-side quotes, tampered carts rejected, cross-site requests blocked, "unavailable" state when keys are missing.
- **Promo codes:** percentage discount, minimum order, collection scope, invalid code.
- **Payment and stock safety:** `tests/payments.e2e.mjs`, 11/11 passing. Covers 6 simultaneous buyers for 1 unit (exactly 1 succeeds), release after a failed payment start, webhook paid, replayed webhooks idempotent, wrong amount rejected, forged signature rejected, expiry releases stock exactly once.
- **Still to test before launch:** a real Stripe **test-mode** and PayPal **sandbox** payment end to end with real keys, the browser UI on real devices, and email delivery.

Run the suite: see the header of `tests/payments.e2e.mjs`. Use a **disposable** test database only.

## 6. Placeholders to replace before launch
| Item | Where |
|---|---|
| Products, prices, stock, photos (Unsplash) | Admin → Products (dev seed data is clearly marked PLACEHOLDER) |
| Hero, collection, drop and about images | Admin → Homepage / Collections |
| Shipping methods and rates (**checkout is blocked until set**) | Admin → Shipping Settings |
| Size-chart measurements | Admin → Size Guides |
| Privacy Policy and Terms (draft, hidden until approved) | Admin → Page Content |
| Instagram / TikTok URLs, logo, favicon | Admin → Website Settings |
| Sales tax: **not calculated** (tax = 0) | Decide with an accountant. Stripe Tax can be added. |

## 7. Deploy (Vercel) and domain
1. Push to a GitHub repo **owned by the business**. Import it in a Vercel account owned by the business.
2. Add all environment variables (section 3). Run `npm run seed` once against the production database from a trusted machine.
3. Domain: Vercel → Domains → add `wearpom.com` and `www`. Change **only** the A/CNAME records Vercel shows, and **keep the existing MX, SPF, DKIM and TXT email records**.
4. Register the Stripe webhook with the live URL. Switch PayPal to live.

## 8. Ownership, backup and data export
- The business should own the GitHub repo, the Vercel account, the Atlas project, the Stripe and PayPal accounts, and the domain registrar. Add developers as members, never as owners.
- **Backups:** Atlas M10+ has continuous backups. On M0, schedule `mongodump --uri "$MONGODB_URI"` and restore with `mongorestore`.
- **Data export:** Admin CSV exports for orders, customers and subscribers. Uploaded images live in the `storeduploads` collection, so they are included in database backups.

## 9. Costs to approve
Vercel Pro (commercial use, cron frequency) · MongoDB Atlas (M0 free, M10+ paid for backups and scale) · Stripe and PayPal per-transaction fees · SMTP provider (volume-based) · optional Stripe Tax.

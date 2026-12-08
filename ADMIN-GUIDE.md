# P.O.M. Website: Admin Guide

This guide shows you how to manage your store day to day: products, photos, the homepage, orders and settings. You don't need any technical knowledge.

**Admin login:** `https://wearpom.com/admin`
Keep your admin email and password private. Change your password after your first login: **Account Settings → Change Password**.

---

## 1. Add a new product
1. Go to **Products → Add Product**.
2. Fill in the **Name**. The web address (slug) fills in automatically.
3. Enter a **Base SKU** (your product code, for example `POM-HD-01`).
4. Choose a **Category** and tick the **Collections** it belongs to (Luxury, Streetwear, Varsity).
5. Enter the **Price** in dollars, for example `89.00`.
6. Upload photos:
   - **Front:** the main photo shown in the shop.
   - **Back:** shown when a customer hovers over the product.
   - **Detail images:** optional close-ups.
   - Photos can be up to 8MB. The site resizes them automatically.
7. Under **Colors, Sizes & Variants**:
   - Add each color and pick its swatch.
   - Type the sizes, for example `S, M, L, XL`.
   - Click **Generate / sync variants**.
   - Enter the **Stock** quantity for every size and color.
8. Choose a **Status** (see section 2), then click **Save Product**.

Tip: to create a similar product quickly, open an existing one and click **Duplicate**.

## 2. Product status: what customers see
| Status | What happens |
|---|---|
| **Draft** | Hidden from customers. Use it while you're still preparing a product. |
| **Active** | Visible and available to buy. |
| **Coming soon** | Visible with a "Coming Soon" label but can't be bought yet. If you set a **Release date**, it goes on sale automatically on that date. |
| **Archived** | Hidden. Order history is kept. |

To change several products at once, tick them on the **Products** page and use **Bulk → Apply to selected**.

## 3. Update stock
Go to **Inventory**. Change the number next to any size or color and click **Save**.
- **Low stock** shows items that are almost sold out.
- **Sold out** shows items with zero stock. Customers can't select sold-out sizes.

## 4. Orders
Go to **Orders** and click an order number to open it.
1. When you start packing, set **Status** to **Processing**.
2. When you ship:
   - Set the status to **Shipped**.
   - Enter the **Carrier**, for example USPS, and the **Tracking number**.
   - Click **Update Order**.
   - The customer is emailed automatically if "Email customer" is ticked.
3. When the order arrives, set the status to **Delivered**.

Customers can track their order on the website's **Order Tracking** page.

**Refunds:** open the order and click **Refund Full Amount**. The money goes back through Stripe or PayPal. Only the owner account can do this.

**Export:** click **Export CSV** on the Orders, Customers or Subscribers pages to download a spreadsheet.

## 5. Change the homepage
Go to **Homepage**. The page shows your current homepage content in an editing box. Change only the words between quote marks, then click **Save & Publish**. If something is wrong, the site will tell you what to fix and won't publish.
- **Announcement bar:** the `announcements` lines at the very top of the site.
- **Main banner slides:** the `hero` section, with a heading, text, button and image for each slide.
- **First Release section:** the `drop` section.
  - Set `"status"` to `"upcoming"` (coming soon), `"active"` (on sale) or `"ended"` (hidden).
  - When the drop goes on sale, set it to `"active"`. The **Shop the Drop** button then appears.
- **Hide a section:** set its `"enabled"` value to `false`.

**To change an image:**
1. Use **Upload Image** on the right of the Homepage page.
2. Copy the link it gives you.
3. Paste it in place of the old image link.

## 6. Collections and categories
- **Collections** (Luxury, Streetwear, Varsity): edit their name, description and cover image under **Collections**.
- **Categories** (Hoodies, T-Shirts and so on) are fixed. Any category without products automatically shows **"Coming Soon"** on the website.

## 7. Other content
| What | Where |
|---|---|
| FAQ questions and answers | **FAQs** |
| Size charts (enter measurements in inches; the site converts to cm) | **Size Guides** |
| Shipping options and prices (checkout is blocked until at least one is set) | **Shipping Settings** |
| Privacy Policy and Terms | **Page Content** (keep them unpublished until approved) |
| Social media links, logo, contact email, music track | **Website Settings** |
| Promo codes (percent or dollar discounts, dates, limits) | **Promotions** |
| Photo library | **Media & Gallery** (photos in use can't be deleted) |
| Newsletter sign-ups | **Newsletter Subscribers** |
| Contact form messages | **Contact Messages** |

## 8. Music player
Once a music file is added, a small **Play** button appears in the bottom-left corner of the website. Music never plays automatically: visitors press Play.
Send the MP3 to BizzOne Digital to add, or enter its link under **Website Settings → music**.

## 9. Need help?
Contact BizzOne Digital by email or Facebook Messenger. Monthly website maintenance and support is $40 per month.

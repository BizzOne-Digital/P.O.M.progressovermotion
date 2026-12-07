import { z } from "zod";

export const Address = z.object({
  name: z.string().trim().min(1).max(120),
  line1: z.string().trim().min(1).max(160),
  line2: z.string().trim().max(160).optional().default(""),
  city: z.string().trim().min(1).max(80),
  state: z.string().trim().min(1).max(80),
  postalCode: z.string().trim().min(3).max(12),
  country: z.literal("US").default("US"),
  phone: z.string().trim().max(30).optional().default(""),
});
export const CartItems = z.array(z.object({ sku: z.string().max(80), qty: z.number().int().min(1).max(10) })).min(1).max(30);

export const QuoteBody = z.object({ items: CartItems, promoCode: z.string().max(40).optional(), shippingMethodId: z.string().max(40).optional() });

export const CheckoutBody = z.object({
  items: CartItems,
  email: z.string().trim().toLowerCase().email().max(254),
  shippingAddress: Address,
  billingSameAsShipping: z.boolean(),
  billingAddress: Address.optional(),
  shippingMethodId: z.string().max(40),
  promoCode: z.string().max(40).optional(),
  provider: z.enum(["stripe", "paypal"]),
});

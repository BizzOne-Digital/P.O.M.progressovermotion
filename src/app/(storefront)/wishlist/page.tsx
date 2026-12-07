import type { Metadata } from "next";
import { getProducts } from "@/services/catalog";
import { WishlistView } from "@/components/shop/WishlistView";
export const metadata: Metadata = { title: "Wishlist", robots: { index: false } };
export default async function WishlistPage() { return <WishlistView products={await getProducts()} />; }

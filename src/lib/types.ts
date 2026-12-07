export type Variant = { sku: string; color: string; size: string; stock: number; price?: number };
export type ColorOption = { name: string; hex: string };
export type ProductStatus = "draft" | "active" | "archived" | "coming-soon";

export type Product = {
  _id?: string;
  slug: string;
  sku: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  collections: string[];
  price: number; // cents
  compareAtPrice?: number;
  status: ProductStatus;
  featured?: boolean;
  newArrival?: boolean;
  limitedEdition?: boolean;
  releaseDate?: string;
  images: { front: string; back?: string; gallery: string[]; alt: string };
  colors: ColorOption[];
  sizes: string[];
  variants: Variant[];
  material?: string;
  fit?: string;
  care?: string;
  seo?: { title?: string; description?: string };
  createdAt?: string;
};

export type Collection = { slug: string; name: string; subtitle: string; description: string; image: string };

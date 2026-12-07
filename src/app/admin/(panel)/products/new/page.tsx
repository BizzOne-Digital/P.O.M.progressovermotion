import { ProductForm, EMPTY_PRODUCT } from "@/components/admin/ProductForm";
import { PageTitle } from "@/components/admin/ui";
import { loadContentUncached } from "@/services/content";
export const metadata = { title: "New Product" };
export default async function NewProduct() {
  const cols = await loadContentUncached("collections");
  return <><PageTitle title="New Product" /><ProductForm id={null} initial={EMPTY_PRODUCT} collections={cols} /></>;
}

import { getCatalog } from "@/lib/catalog";
import { ProductList } from "@/components/product-list";

export const revalidate = 60;

export default async function Home() {
  const { products, source } = await getCatalog();
  return <ProductList products={products} source={source} />;
}

import { ProductListing, type SearchParams } from "@/components/store/listing";
import { listingMetadata } from "@/lib/listing-meta";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  return listingMetadata({
    title: "Shop Perfumes, Cosmetics, Gifts & Watches Online in Pakistan",
    description: "Shop the full ZULLORA collection: perfumes, cosmetics, gifts and watches. Prices in PKR, Cash on Delivery in Pakistan and worldwide delivery.",
    path: "/shop",
    sp: await searchParams,
  });
}

export default async function ShopPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  return (
    <ProductListing
      basePath="/shop"
      sp={sp}
      eyebrow="The Collection"
      title="Shop All"
      description="Perfumes, cosmetics, gifts and watches — a luxury lifestyle edit for Pakistan."
      breadcrumbs={[{ name: "Shop", path: "/shop" }]}
    />
  );
}

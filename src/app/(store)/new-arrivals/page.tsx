import { ProductListing, type SearchParams } from "@/components/store/listing";
import { listingMetadata } from "@/lib/listing-meta";

export async function generateMetadata({ searchParams }: { searchParams: SearchParams }) {
  return listingMetadata({
    title: "New Arrivals – Latest Perfumes, Cosmetics, Gifts & Watches",
    description: "Discover the newest perfumes, cosmetics, gifts and watches at ZULLORA. Fresh arrivals with prices in PKR and delivery across Pakistan and worldwide.",
    path: "/new-arrivals",
    sp: await searchParams,
  });
}

export default async function Page({ searchParams }: { searchParams: SearchParams }) {
  return (
    <ProductListing
      basePath="/new-arrivals"
      sp={await searchParams}
      preset={{ flag: "new" }}
      eyebrow="Just In"
      title="New Arrivals"
      description="The latest additions to our collection."
      breadcrumbs={[{ name: "New Arrivals", path: "/new-arrivals" }]}
    />
  );
}

import { notFound } from "next/navigation";
import Link from "next/link";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { ProductListing, type SearchParams } from "@/components/store/listing";
import { listingMetadata } from "@/lib/listing-meta";

const getCategory = cache((slug: string) =>
  prisma.category.findFirst({
    where: { slug, isActive: true },
    include: {
      parent: { select: { name: true, slug: true, isActive: true } },
      children: { where: { isActive: true }, select: { name: true, slug: true }, orderBy: { sortOrder: "asc" } },
    },
  }),
);

type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

export async function generateMetadata({ params, searchParams }: Props) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  return listingMetadata({
    title: c.seoTitle || `${c.name} Online in Pakistan`,
    description: c.seoDescription || c.description || `Shop ${c.name} online at ZULLORA. Prices in PKR, Cash on Delivery in Pakistan and worldwide delivery.`,
    path: `/category/${c.slug}`,
    sp: await searchParams,
    image: c.image,
  });
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const c = await getCategory(slug);
  if (!c) notFound();
  const sp = await searchParams;
  const crumbs = [
    { name: "Shop", path: "/shop" },
    ...(c.parent?.isActive ? [{ name: c.parent.name, path: `/category/${c.parent.slug}` }] : []),
    { name: c.name, path: `/category/${c.slug}` },
  ];
  return (
    <ProductListing
      basePath={`/category/${c.slug}`}
      sp={sp}
      preset={{ category: c.slug }}
      title={c.name}
      eyebrow={c.parent?.name ?? "Collection"}
      description={c.description}
      heroImage={c.image}
      breadcrumbs={crumbs}
      content={c.content}
      heroExtra={
        c.children.length > 0 ? (
          <nav aria-label={`${c.name} subcategories`} className="flex flex-wrap gap-2">
            {c.children.map((ch) => (
              <Link key={ch.slug} href={`/category/${ch.slug}`} className="rounded-full border border-charcoal/20 bg-ivory/70 px-4 py-2 text-[11.5px] font-medium uppercase tracking-[0.14em] text-charcoal transition hover:border-charcoal hover:bg-charcoal hover:text-ivory">
                {ch.name}
              </Link>
            ))}
          </nav>
        ) : null
      }
    />
  );
}


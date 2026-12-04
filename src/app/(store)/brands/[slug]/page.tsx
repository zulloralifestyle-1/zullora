import { notFound } from "next/navigation";
import Link from "next/link";
import { Info } from "lucide-react";
import { cn } from "@/lib/utils";
import { cache } from "react";
import { prisma } from "@/lib/db";
import { ProductListing, type SearchParams } from "@/components/store/listing";
import { listingMetadata } from "@/lib/listing-meta";
import { getSettings } from "@/lib/settings";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { BrandName } from "@/components/store/brand-name";

const getBrand = cache((slug: string) => prisma.brand.findFirst({ where: { slug, isActive: true } }));
type Props = { params: Promise<{ slug: string }>; searchParams: SearchParams };

export async function generateMetadata({ params, searchParams }: Props) {
  const { slug } = await params;
  const b = await getBrand(slug);
  if (!b) notFound();
  // Brand pages are indexable landing pages (unique description, notice and collections) even before products arrive.
  return listingMetadata({
    title: b.seoTitle || `${b.name} Collection Pakistan`,
    description: b.seoDescription || `Shop ${b.name} collection at ZULLORA in Pakistan.`,
    path: `/brands/${b.slug}`,
    sp: await searchParams,
    image: b.image || b.logo,
  });
}

export default async function BrandPage({ params, searchParams }: Props) {
  const { slug } = await params;
  const b = await getBrand(slug);
  if (!b) notFound();
  const [sp, settings, count, subs] = await Promise.all([
    searchParams,
    getSettings(),
    prisma.product.count({ where: { brandId: b.id, status: "ACTIVE" } }),
    // Sub-collections: active children of the category that shares the brand's slug (Admin → Categories).
    prisma.category.findMany({ where: { isActive: true, parent: { slug: b.slug, isActive: true } }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }], select: { name: true, slug: true } }),
  ]);
  const activeSub = typeof sp.category === "string" ? subs.find((c) => c.slug === sp.category) : undefined;
  const subTabs = subs.length
    ? [{ name: "All pieces", href: `/brands/${b.slug}`, on: !activeSub }, ...subs.map((c) => ({ name: c.name, href: `/brands/${b.slug}?category=${c.slug}`, on: activeSub?.slug === c.slug }))]
    : [];
  return (
    <ProductListing
      basePath={`/brands/${b.slug}`}
      sp={sp}
      preset={{ brand: b.slug, category: activeSub?.slug }}
      hideBrandFilter
      title={b.name}
      breadcrumbs={[
        { name: "Brands", path: "/brands" },
        { name: b.name, path: `/brands/${b.slug}` },
      ]}
      content={b.content}
      emptyText={`Our ${b.name} collection is being prepared. Message us on WhatsApp to ask about available ${b.name} pieces.`}
      eyebrow="Brand Collection"
      titleNode={<BrandName name={b.name} />}
      description={b.description}
      heroImage={b.heroImage || b.image}
      categoryNav={false}
      heroExtra={
        b.notice || subTabs.length > 0 || count === 0 ? (
          <div className="space-y-6">
            {b.notice && (
              <p className="flex max-w-lg items-start gap-2.5 border border-gold/50 bg-ivory/80 px-4 py-3 text-[13.5px] leading-relaxed text-charcoal" role="note">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold-dark" aria-hidden />
                <span>{b.notice}</span>
              </p>
            )}
            {subTabs.length > 0 && (
              <nav aria-label={`${b.name} collections`}>
                <ul className="flex flex-wrap gap-2">
                  {subTabs.map((t) => (
                    <li key={t.href}>
                      <Link
                        href={t.href}
                        scroll={false}
                        aria-current={t.on ? "page" : undefined}
                        className={cn("block whitespace-nowrap rounded-full border px-4 py-2.5 text-[11.5px] font-medium uppercase tracking-[0.16em] transition sm:px-5 sm:text-[12px]", t.on ? "border-charcoal bg-charcoal text-ivory" : "border-charcoal/20 bg-ivory/70 text-charcoal hover:border-charcoal")}
                      >
                        {t.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </nav>
            )}
            {count === 0 && (
              <a href={whatsappLink(settings.whatsappNumber, `Hello ZULLORA, do you have any ${b.name} pieces available?`)} target="_blank" rel="noopener noreferrer" className="btn-primary">
                <WhatsAppIcon className="h-4 w-4" /> Ask about {b.name}
              </a>
            )}
          </div>
        ) : null
      }
    />
  );
}

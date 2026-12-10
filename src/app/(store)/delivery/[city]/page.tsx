import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Banknote, MapPin, Truck } from "lucide-react";
import { buildMetadata, breadcrumbLd, cityServiceLd, faqLd, webPageLd } from "@/lib/seo";
import { getSettings } from "@/lib/settings";
import { formatPKR } from "@/lib/money";
import { CITIES, CITY_BY_SLUG, CITY_GUIDE_POSTS, cityFaqs } from "@/lib/cities";
import { getMenuCategories, getProductsByFlag } from "@/lib/services/catalog";
import { Breadcrumbs, JsonLd } from "@/components/ui/primitives";
import { ProductGrid } from "@/components/store/product-card";

export const revalidate = 3600;
type Props = { params: Promise<{ city: string }> };

export function generateStaticParams() {
  return CITIES.map((c) => ({ city: c.slug }));
}

export async function generateMetadata({ params }: Props) {
  const { city: slug } = await params;
  const c = CITY_BY_SLUG.get(slug);
  if (!c) notFound();
  return buildMetadata({
    title: `Perfume & Gift Delivery in ${c.name} – COD Available`,
    description: `Buy luxury perfumes, cosmetics, gift sets and watches online in ${c.name}, ${c.province === "Islamabad Capital Territory" ? "Islamabad" : c.province}. Flat-rate delivery to ${c.areas.slice(0, 3).join(", ")} and across ${c.name}. Cash on Delivery available.`,
    path: `/delivery/${c.slug}`,
    keywords: `perfume shop in ${c.name}, buy perfume online ${c.name}, luxury gifts ${c.name}, bouquets ${c.name}, watches ${c.name}, cash on delivery ${c.name}`,
  });
}

export default async function CityPage({ params }: Props) {
  const { city: slug } = await params;
  const c = CITY_BY_SLUG.get(slug);
  if (!c) notFound();
  const [s, products, cats] = await Promise.all([getSettings(), getProductsByFlag("featured", 4).catch(() => []), getMenuCategories().catch(() => [])]);
  const fee = formatPKR(s.defaultShippingFee);
  const faqs = cityFaqs(c, fee, s.codEnabled);
  const path = `/delivery/${c.slug}`;
  const desc = `Luxury perfumes, cosmetics, gifts and watches delivered in ${c.name}.`;
  const nearby = c.nearby.map((n) => CITY_BY_SLUG.get(n)).filter((x): x is NonNullable<typeof x> => Boolean(x));

  return (
    <div className="container-luxe pb-24 pt-8">
      <JsonLd
        data={[
          webPageLd(`Perfumes, cosmetics & gifts in ${c.name}`, path, desc),
          cityServiceLd(c, path),
          breadcrumbLd([{ name: "Home", path: "/" }, { name: "Delivery across Pakistan", path: "/delivery" }, { name: c.name, path }]),
          faqLd(faqs),
        ]}
      />
      <Breadcrumbs items={[{ name: "Delivery across Pakistan", path: "/delivery" }, { name: c.name, path }]} />

      <header className="mx-auto max-w-3xl py-12 text-center">
        <p className="eyebrow mb-3">Delivery in {c.name}</p>
        <h1 className="text-4xl sm:text-5xl">Luxury Perfumes, Cosmetics &amp; Gifts in {c.name}</h1>
        <p className="mt-5 text-[16px] leading-relaxed text-muted">{c.intro}</p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link href="/shop" className="btn-gold">
            Shop now <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <Link href="/category/perfumes" className="btn-outline">Browse perfumes</Link>
        </div>
      </header>

      <ul className="mx-auto grid max-w-4xl gap-4 sm:grid-cols-3">
        {[
          { Icon: Truck, t: `${fee} delivery to ${c.name}`, d: "One flat rate across Pakistan" },
          { Icon: Banknote, t: s.codEnabled ? "Cash on Delivery" : "Secure checkout", d: s.codEnabled ? `Pay when your ${c.name} parcel arrives` : "Choose your payment at checkout" },
          { Icon: MapPin, t: "Order tracking", d: "Email updates and a tracking page" },
        ].map(({ Icon, t, d }) => (
          <li key={t} className="flex items-start gap-3 rounded-sm border border-line bg-white p-5">
            <Icon className="mt-0.5 h-6 w-6 shrink-0 text-gold-dark" aria-hidden strokeWidth={1.4} />
            <span>
              <span className="block text-[13px] font-semibold uppercase tracking-[0.1em]">{t}</span>
              <span className="mt-1 block text-[13.5px] text-muted">{d}</span>
            </span>
          </li>
        ))}
      </ul>

      <div className="mx-auto mt-16 grid max-w-5xl gap-12 lg:grid-cols-2">
        <section aria-label={`Choosing a fragrance in ${c.name}`}>
          <h2 className="font-serif text-3xl">Choosing a fragrance in {c.name}</h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{c.scentTip}</p>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Not sure where to start? Read our guide to <Link href="/blog/make-perfume-last-longer-pakistan-heat" className="link-underline">making perfume last longer in Pakistan&apos;s heat</Link>, or message us on WhatsApp and we will suggest something for you.
          </p>
        </section>
        <section aria-label={`Popular occasions in ${c.name}`}>
          <h2 className="font-serif text-3xl">Popular in {c.name}</h2>
          <ul className="mt-4 space-y-3 text-[15px] text-muted">
            {c.occasions.map((o) => (
              <li key={o} className="flex gap-3">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-gold-dark" />
                {o}
              </li>
            ))}
          </ul>
        </section>
      </div>

      {products.length > 0 && (
        <section className="mt-20" aria-label={`Featured products for ${c.name}`}>
          <h2 className="mb-8 text-center font-serif text-3xl">Featured for {c.name}</h2>
          <ProductGrid products={products} headingLevel={3} />
        </section>
      )}

      <section className="mx-auto mt-20 max-w-5xl" aria-label="Shop by category">
        <h2 className="font-serif text-3xl">Shop by category in {c.name}</h2>
        <ul className="mt-5 flex flex-wrap gap-3">
          {cats.map((cat) => (
            <li key={cat.slug}>
              <Link href={`/category/${cat.slug}`} className="inline-block rounded-full border border-line bg-white px-5 py-2.5 text-[13px] transition-colors hover:border-gold-dark hover:text-gold-dark">
                {cat.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <section className="mx-auto mt-16 max-w-5xl" aria-label={`Areas we deliver to in ${c.name}`}>
        <h2 className="font-serif text-3xl">Areas we deliver to in {c.name}</h2>
        <p className="mt-4 text-[15px] leading-relaxed text-muted">
          We deliver to addresses throughout {c.name}, including {c.areas.join(", ")} and surrounding neighbourhoods. Enter your full address at checkout and we will take care of the rest.
        </p>
      </section>

      <section className="mx-auto mt-16 max-w-3xl" aria-label={`Questions about delivery to ${c.name}`}>
        <h2 className="mb-6 text-center font-serif text-3xl">Questions about delivery to {c.name}</h2>
        <div className="divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-4">
              <summary className="cursor-pointer list-none font-medium [&::-webkit-details-marker]:hidden">{f.q}</summary>
              <p className="mt-3 text-[14.5px] leading-relaxed text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      <section className="mx-auto mt-16 grid max-w-5xl gap-10 md:grid-cols-2" aria-label="Related guides and cities">
        <div>
          <h2 className="font-serif text-2xl">Guides from our journal</h2>
          <ul className="mt-4 space-y-2 text-[14.5px]">
            {CITY_GUIDE_POSTS.map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`} className="link-underline">{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl">We also deliver to</h2>
          <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-[14.5px]">
            {[...nearby, ...CITIES.filter((x) => x.slug !== c.slug && !nearby.some((n) => n.slug === x.slug)).slice(0, 5)].map((x) => (
              <li key={x.slug}>
                <Link href={`/delivery/${x.slug}`} className="link-underline">{x.name}</Link>
              </li>
            ))}
            <li>
              <Link href="/delivery" className="link-underline">All cities →</Link>
            </li>
          </ul>
        </div>
      </section>
    </div>
  );
}

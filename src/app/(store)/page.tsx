import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { getBanners, getHomepageSections, getPage, getRecentPosts } from "@/lib/services/content";
import { renderMarkdown } from "@/lib/markdown";
import { whatsappLink } from "@/lib/whatsapp";
import { getBrandCards, getHeroBrands, getProductsByFlag, getProductsInCategory } from "@/lib/services/catalog";
import { buildMetadata, organizationLd, webPageLd, websiteLd } from "@/lib/seo";
import { absoluteUrl, formatDate } from "@/lib/utils";
import type { HeroData } from "@/components/store/hero";
import { ProductCarousel } from "@/components/store/product-carousel";
import { Reveal } from "@/components/ui/reveal";
import { JsonLd, SectionHeading } from "@/components/ui/primitives";
import { Gallery, NewsletterBand, PromoBanners, ServicePromise, WhatsAppBand } from "@/components/store/home-sections";
import { CategoryCircles } from "@/components/store/category-circles";
import { CustomerFeedback, Hero, ProductTabs, SeasonIndex, VideoStory } from "@/components/store/home-lazy";
import { CategorySpotlight, ShopByPrice, TrustStrip } from "@/components/store/home-editorial";
import { BrandWall } from "@/components/store/brand-wall";
import { BrandHero } from "@/components/store/brand-hero";
import { MarqueeBand } from "@/components/store/home-extra";
import { FaqSection } from "@/components/store/faq-section";
import { getFeedbackStats, getPublishedFeedback } from "@/lib/services/feedback";

export const dynamic = "force-dynamic";

/** The picture shown beside the home page in search results and shared links (a real product, square). */
const HOME_IMAGE = "/brand/home-share.jpg";

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  // A different picture chosen in admin still wins over the built-in one.
  const image = s.seo.ogImage === "/brand/og-image.jpg" ? HOME_IMAGE : s.seo.ogImage;
  return buildMetadata({ title: s.seo.defaultTitle, absoluteTitle: true, description: s.seo.defaultDescription, path: "/", image, imageAlt: "ZULLORA Imagination Eau de Parfum" });
}

const FALLBACK_HERO: HeroData = {
  eyebrow: "Every moment deserves elegance",
  title: "Scent of Luxury, Crafted for Pakistan",
  subtitle: "Signature perfumes, radiant cosmetics, thoughtful gifts and timeless watches — delivered across Pakistan with Cash on Delivery.",
  imageUrl: "/images/hero-woman-perfume-poster.webp",
  mobileImageUrl: null,
  videoUrl: "/videos/hero-v2.webm",
  imageAlt: "A woman spraying perfume on her wrist",
  ctaLabel: "Shop Now",
  ctaHref: "/shop",
  cta2Label: "Explore Collections",
  cta2Href: "/collections",
};

type Cfg = { limit?: number; category?: string; slugs?: string[]; labels?: Record<string, string>; images?: string[]; video?: string; poster?: string; href?: string; cta?: string };

export default async function HomePage() {
  const [settings, sections, heroBanners] = await Promise.all([getSettings(), getHomepageSections(), getBanners("HERO")]);
  const hero = heroBanners[0] ?? FALLBACK_HERO;

  const blocks = await Promise.all(
    sections.map(async (s) => {
      const cfg = (s.config ?? {}) as Cfg;
      const limit = Math.min(cfg.limit ?? 8, 16);
      switch (s.key) {
        case "hero": {
          // Brand showcase slider when brands are ticked "Show in homepage hero"; otherwise the video hero.
          const slides = await getHeroBrands();
          return slides.length ? <BrandHero key={s.key} slides={slides} /> : <div key={s.key}><Hero hero={hero} /><MarqueeBand /></div>;
        }
        case "categories": {
          const slugs = cfg.slugs ?? [];
          const cats = await prisma.category.findMany({
            where: slugs.length ? { slug: { in: slugs }, isActive: true } : { parentId: null, isActive: true },
            select: { name: true, slug: true, image: true },
          });
          const ordered = slugs.length ? slugs.map((sl) => cats.find((c) => c.slug === sl)).filter((c): c is (typeof cats)[number] => Boolean(c)) : cats;
          return ordered.length ? <CategoryCircles key={s.key} items={ordered.map((c) => ({ ...c, name: cfg.labels?.[c.slug] ?? c.name.replace(/^Women's /, "") }))} /> : null;
        }
        case "trust_strip":
          return <TrustStrip key={s.key} freeThreshold={settings.freeShippingThreshold} returnsDays={settings.returnsWindowDays} cod={settings.codEnabled} />;
        case "product_tabs": {
          const [n, b, t] = await Promise.all([getProductsByFlag("new", limit), getProductsByFlag("best", limit), getProductsByFlag("trending", limit)]);
          return (
            <ProductTabs
              key={s.key}
              title={s.title}
              subtitle={s.subtitle}
              tabs={[
                { key: "new", label: "New Arrivals", href: "/new-arrivals", products: n },
                { key: "best", label: "Best Sellers", href: "/best-sellers", products: b },
                { key: "trending", label: "Trending", href: "/shop?sort=popular", products: t },
              ]}
            />
          );
        }
        case "new_arrivals":
        case "best_sellers":
        case "trending":
        case "featured": {
          const flag = ({ new_arrivals: "new", best_sellers: "best", trending: "trending", featured: "featured" } as const)[s.key];
          const products = await getProductsByFlag(flag, limit);
          if (!products.length) return null;
          const href = { new: "/new-arrivals", best: "/best-sellers", trending: "/shop?sort=popular", featured: "/shop?sort=featured" }[flag];
          return (
            <section key={s.key} className="container-luxe py-16 sm:py-20" aria-label={s.title}>
              <Reveal>
                <SectionHeading eyebrow={flag === "featured" ? "Editor's Pick" : "Shop now"} title={s.title} subtitle={s.subtitle} action={{ href, label: "View all" }} />
              </Reveal>
              <ProductCarousel products={products} label={s.title} />
            </section>
          );
        }
        case "dresses":
        case "shawls":
        case "bags": {
          if (!cfg.category) return null;
          const [products, cat] = await Promise.all([
            getProductsInCategory(cfg.category, 4),
            prisma.category.findUnique({ where: { slug: cfg.category }, select: { image: true } }),
          ]);
          const reverse = false; // text card always on the left (the wide category covers keep their photos on the right)
          return <CategorySpotlight key={s.key} title={s.title} subtitle={s.subtitle} slug={cfg.category} video={typeof cfg.video === "string" ? cfg.video : null} image={cat?.image?.startsWith("/images/categories/") ? cat.image.replace(/\.webp$/, "-wide.webp") : (cat?.image ?? null)} products={products} reverse={reverse} />;
        }
        case "video_story":
          return <VideoStory key={s.key} title={s.title} subtitle={s.subtitle} video={cfg.video} poster={cfg.poster} href={cfg.href} cta={cfg.cta} />;
        case "shop_by_price":
          return <ShopByPrice key={s.key} title={s.title} />;
        case "promo_banners":
          return <PromoBanners key={s.key} banners={await getBanners("PROMO")} />;
        case "seasonal": {
          const banners = await getBanners("SEASONAL");
          const items = banners.slice(0, 6).map((b) => ({ id: b.id, title: b.title, eyebrow: b.eyebrow, subtitle: b.subtitle, imageUrl: b.imageUrl, imageAlt: b.imageAlt, ctaLabel: b.ctaLabel, href: b.ctaHref || "/category/seasonal-collections" }));
          return <SeasonIndex key={s.key} title={s.title} subtitle={s.subtitle} items={items} />;
        }
        case "brands": {
          const brands = await getBrandCards({ featuredOnly: true, take: 8 });
          return <BrandWall key={s.key} title={s.title} subtitle={s.subtitle} brands={brands} />;
        }
        case "testimonials": {
          const [{ items, hasMore }, stats] = await Promise.all([getPublishedFeedback(1), getFeedbackStats()]);
          return <CustomerFeedback key={s.key} title={s.title} subtitle={s.subtitle} initial={items} hasMore={hasMore} stats={stats} />;
        }
        case "gallery":
          return <Gallery key={s.key} title={s.title} subtitle={s.subtitle} images={cfg.images ?? []} instagramUrl={settings.social.instagram || undefined} />;
        case "whatsapp":
          return <WhatsAppBand key={s.key} title={s.title} subtitle={s.subtitle} number={settings.whatsappNumber} channelUrl={settings.whatsappChannelUrl} />;
        case "newsletter":
          return <NewsletterBand key={s.key} title={s.title} subtitle={s.subtitle} />;
        case "trust":
          return <ServicePromise key={s.key} />;
        case "faq": {
          // Questions come from the FAQ page (Admin → Content → FAQ): each "## Question" heading + its answer.
          const page = await getPage("faq");
          const items = (page?.content ?? "")
            .split(/^##\s+/m)
            .slice(1)
            .map((block) => {
              const [q, ...rest] = block.split("\n");
              return { question: q.trim(), answerHtml: renderMarkdown(rest.join("\n").trim()) };
            })
            .filter((f) => f.question && f.answerHtml)
            .slice(0, cfg.limit ?? 6);
          return <FaqSection key={s.key} title={s.title} subtitle={s.subtitle} items={items} whatsappUrl={settings.whatsappNumber ? whatsappLink(settings.whatsappNumber, "Hi! I have a question about ZULLORA.") : undefined} />;
        }
        default:
          return null;
      }
    }),
  );

  const posts = await getRecentPosts(3);

  return (
    <>
      <JsonLd data={organizationLd(settings)} />
      <JsonLd data={websiteLd(settings.brandName)} />
      <JsonLd data={{ ...webPageLd(settings.seo.defaultTitle, "/", settings.seo.defaultDescription), primaryImageOfPage: { "@type": "ImageObject", url: absoluteUrl(HOME_IMAGE), width: 1200, height: 1200 } }} />
      {!sections.some((s) => s.key === "hero") && <Hero hero={hero} />}
      {blocks}
      {posts.length > 0 && (
        <section className="container-luxe py-16 sm:py-20" aria-label="From the journal">
          <Reveal>
            <SectionHeading eyebrow="The Journal" title="Style notes & guides" action={{ href: "/blog", label: "Read the journal" }} />
          </Reveal>
          <div className="grid gap-5 lg:grid-cols-5">
            {posts[0] && (
              <Reveal className="h-full lg:col-span-3">
                <Link href={`/blog/${posts[0].slug}`} className="group relative block h-full min-h-[360px] overflow-hidden rounded-sm border border-gold/40 bg-sand lg:min-h-[520px]">
                  {posts[0].coverImage && <Image src={posts[0].coverImage} alt={posts[0].coverAlt ?? posts[0].title} fill sizes="(max-width: 1024px) 100vw, 60vw" className="object-cover transition-transform duration-1000 group-hover:scale-105" />}
                  <div className="absolute inset-0 bg-gradient-to-t from-charcoal/90 via-charcoal/30 to-transparent" aria-hidden />
                  <div className="absolute inset-x-0 bottom-0 p-6 text-ivory sm:p-9">
                    <p className="mb-3 inline-block bg-gold px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.25em] text-charcoal">{posts[0].category?.name ?? "Journal"}</p>
                    <h3 className="max-w-xl font-serif text-2xl leading-snug sm:text-4xl">{posts[0].title}</h3>
                    {posts[0].excerpt && <p className="mt-3 line-clamp-2 max-w-xl text-sm text-ivory/80 sm:text-[15px]">{posts[0].excerpt}</p>}
                    <span className="mt-5 inline-flex items-center gap-2 border-b border-ivory/60 pb-1 text-[11px] font-medium uppercase tracking-[0.22em] group-hover:border-gold group-hover:text-gold">
                      Read article <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                    </span>
                  </div>
                </Link>
              </Reveal>
            )}
            <div className="flex flex-col gap-5 lg:col-span-2">
              {posts.slice(1).map((p, i) => (
                <Reveal key={p.id} delay={(i + 1) * 0.1} className="flex flex-1">
                  <Link href={`/blog/${p.slug}`} className="group flex w-full overflow-hidden rounded-sm border border-line bg-gradient-to-br from-[#fbf7f0] to-[#efe4cf] transition-shadow hover:shadow-card">
                    <div className="relative w-2/5 min-w-[120px] overflow-hidden bg-sand">
                      {p.coverImage && <Image src={p.coverImage.replace(/.webp$/, "-thumb.webp")} alt={p.coverAlt ?? p.title} fill sizes="(max-width: 1024px) 40vw, 18vw" className="object-cover transition-transform duration-1000 group-hover:scale-110" />}
                    </div>
                    <div className="flex flex-1 flex-col justify-center p-5 sm:p-6">
                      <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-gold-dark">{p.category?.name}{p.publishedAt ? ` · ${formatDate(p.publishedAt)}` : ""}</p>
                      <h3 className="mt-2 font-serif text-lg leading-snug group-hover:text-gold-dark sm:text-xl">{p.title}</h3>
                      <span className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.16em]">
                        Read <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" aria-hidden />
                      </span>
                    </div>
                  </Link>
                </Reveal>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}

import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { ChevronLeft, ChevronRight, SearchX } from "lucide-react";
import { listProducts, getFacets, getMenuCategories } from "@/lib/services/catalog";
import { productQuerySchema, type ProductQuery } from "@/lib/validation";
import { ProductGrid } from "./product-card";
import { ActiveFilters, FilterSidebar, SortSelect } from "./filters";
import { Breadcrumbs, EmptyState, JsonLd } from "@/components/ui/primitives";
import { renderMarkdown } from "@/lib/markdown";
import { collectionLd } from "@/lib/seo";
import { cn } from "@/lib/utils";

export type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** Normalise Next.js searchParams into a validated product query. Invalid values are dropped. */
export function parseListingParams(sp: Record<string, string | string[] | undefined>): ProductQuery {
  const flat: Record<string, string> = {};
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string") flat[k] = v;
  const res = productQuerySchema.safeParse(flat);
  if (res.success) return res.data;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(flat)) {
    const one = productQuerySchema.safeParse({ [k]: v });
    if (one.success) Object.assign(out, one.data);
  }
  return out as ProductQuery;
}

/** Used only when a page has fewer than three product photos of its own. */
const HERO_FALLBACK = ["/images/hero-marble.webp"];

const FILTER_KEYS =["q", "brand", "size", "color", "minPrice", "maxPrice", "inStock", "sale", "sort"];
/** Filtered/sorted variations are noindex,follow; only the clean URL (and ?page=N) is indexable. */
export function isFilteredView(sp: Record<string, string | string[] | undefined>) {
  return FILTER_KEYS.some((k) => sp[k] !== undefined);
}

function pageHref(basePath: string, sp: Record<string, string | string[] | undefined>, page: number) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "page") params.set(k, v);
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `${basePath}?${qs}` : basePath;
}

export function Pagination({ basePath, sp, page, totalPages }: { basePath: string; sp: Record<string, string | string[] | undefined>; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const pages: (number | "…")[] = [];
  for (let i = 1; i <= totalPages; i++) {
    if (i === 1 || i === totalPages || Math.abs(i - page) <= 1) pages.push(i);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  const cls = "flex h-11 min-w-11 items-center justify-center border px-3 text-[14px]";
  return (
    <nav aria-label="Pagination" className="mt-16 flex items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={pageHref(basePath, sp, page - 1)} className={cn(cls, "border-line bg-white hover:border-charcoal")} aria-label="Previous page">
          <ChevronLeft className="h-4 w-4" />
        </Link>
      ) : null}
      {pages.map((p, i) =>
        p === "…" ? (
          <span key={`e${i}`} className="px-1 text-muted">…</span>
        ) : (
          <Link key={p} href={pageHref(basePath, sp, p)} aria-current={p === page ? "page" : undefined} className={cn(cls, p === page ? "border-charcoal bg-charcoal text-ivory" : "border-line bg-white hover:border-charcoal")}>
            {p}
          </Link>
        ),
      )}
      {page < totalPages ? (
        <Link href={pageHref(basePath, sp, page + 1)} className={cn(cls, "border-line bg-white hover:border-charcoal")} aria-label="Next page">
          <ChevronRight className="h-4 w-4" />
        </Link>
      ) : null}
    </nav>
  );
}

export async function ProductListing({
  basePath,
  sp,
  preset,
  title,
  eyebrow,
  description,
  content,
  breadcrumbs,
  hideBrandFilter,
  emptyText,
  titleNode,
  heroExtra,
  categoryNav = true,
  heroImage,
}: {
  basePath: string;
  sp: Record<string, string | string[] | undefined>;
  preset?: Partial<ProductQuery>;
  title: string;
  eyebrow?: string;
  description?: string | null;
  content?: string | null;
  breadcrumbs: { name: string; path: string }[];
  hideBrandFilter?: boolean;
  emptyText?: string;
  /** Rich title (e.g. a styled brand name); `title` stays the plain text used for SEO. */
  titleNode?: React.ReactNode;
  /** Extra hero content (sub-collection links, notices) shown under the description. */
  heroExtra?: React.ReactNode;
  categoryNav?: boolean;
  /** The category/brand's own picture, used when it has fewer than three product photos. */
  heroImage?: string | null;
}) {
  const query = { ...parseListingParams(sp), ...preset };
  const unfiltered = !isFilteredView(sp) && (query.page ?? 1) === 1;
  const [result, facets, menu, base] = await Promise.all([
    listProducts(query),
    getFacets({ ...preset, q: query.q }),
    categoryNav ? getMenuCategories() : Promise.resolve([]),
    // The hero shows this page's own pieces, so it stays the same while shoppers filter, sort or page.
    unfiltered ? null : listProducts({ ...preset }),
  ]);
  // Hero photos: this page's sharp product photos (≥ 800px wide), then its own category/brand image;
  // low-resolution product photos only if nothing else exists. Editorial photos fill only an empty lead slot.
  const photos = (min: number, max = Infinity) =>
    (base ?? result).items.filter((p) => p.image && (p.image.width ?? 0) >= min && (p.image.width ?? 0) < max).map((p) => p.image!.url);
  const own = [...new Set([...photos(800), heroImage, ...photos(0, 800)].filter((u): u is string => Boolean(u)))];
  const [lead, second, third] = own.length ? own : [HERO_FALLBACK[0]];
  const total = (base ?? result).total;

  return (
    <div className="container-luxe pb-24 pt-6">
      <Breadcrumbs items={breadcrumbs} />
      <>
          <header className="relative isolate mt-4 overflow-hidden border border-line bg-white">
            <div className="pointer-events-none absolute inset-y-0 left-0 -z-10 w-2/3 bg-gradient-to-r from-[#f6f0e6] via-[#faf6ef] to-white" aria-hidden />
            <div className="grid lg:grid-cols-[1fr_1.05fr]">
              <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:py-16 xl:px-16">
                {eyebrow && (
                  <p className="inline-flex w-fit items-center gap-3 border border-gold/50 bg-white/70 px-4 py-1.5 text-[10.5px] font-medium uppercase tracking-[0.34em] text-gold-dark">
                    <span className="h-1.5 w-1.5 rotate-45 bg-gold" aria-hidden />
                    {eyebrow}
                  </p>
                )}
                <h1 className="mt-6 text-[44px] leading-[1] text-charcoal sm:text-[60px] xl:text-[72px]">{titleNode ?? title}</h1>
                <span className="mt-6 block h-px w-24 bg-gradient-to-r from-gold to-transparent" aria-hidden />
                {description && <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{description}</p>}
                <dl className="mt-9 grid max-w-md grid-cols-3 divide-x divide-line border border-line bg-white/80 text-center">
                  <div className="px-3 py-4">
                    <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">{total === 1 ? "Piece" : "Pieces"}</dt>
                    <dd className="mt-1 font-serif text-[24px] leading-none text-charcoal tabular-nums">{total > 0 ? total : "Soon"}</dd>
                  </div>
                  <div className="px-3 py-4">
                    <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">Delivery</dt>
                    <dd className="mt-1 text-[13px] font-medium leading-tight text-charcoal">All Pakistan</dd>
                  </div>
                  <div className="px-3 py-4">
                    <dt className="text-[10px] font-medium uppercase tracking-[0.22em] text-muted">Payment</dt>
                    <dd className="mt-1 text-[13px] font-medium leading-tight text-charcoal">Cash on delivery</dd>
                  </div>
                </dl>
                {heroExtra && <div className="mt-8">{heroExtra}</div>}
              </div>
              {/* Photo mosaic: one tall lead photo and two stacked beside it. */}
              <div className="grid h-[320px] grid-cols-[1.25fr_1fr] gap-2 p-2 sm:h-[400px] lg:h-auto lg:min-h-[460px] lg:p-3" aria-hidden>
                <div className="relative overflow-hidden bg-sand">
                  <Image src={lead} alt="" fill priority sizes="(min-width: 1024px) 28vw, 50vw" className="object-cover object-top transition-transform duration-[1600ms] hover:scale-105" />
                  <span className="absolute bottom-3 left-3 bg-white/90 px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.24em] text-charcoal backdrop-blur">{total > 0 ? "Shop now" : "Coming soon"}</span>
                </div>
                <div className="grid grid-rows-2 gap-2">
                  {[second ?? lead, third ?? second ?? lead].map((src, i) => (
                    <div key={i} className="relative overflow-hidden bg-sand">
                      <Image src={src} alt="" fill loading="eager" sizes="(min-width: 1024px) 24vw, 40vw" className="object-cover object-top transition-transform duration-[1600ms] hover:scale-105" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </header>
          {menu.length > 0 && (
            <nav aria-label="Categories" className="-mx-4 mt-6 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
              <ul className="flex w-max gap-2.5 lg:w-full lg:flex-wrap lg:justify-center">
                {[
                  { name: "All", href: "/shop", image: null as string | null, icon: "All" as string | null },
                  { name: "New In", href: "/new-arrivals", image: null, icon: "New" },
                  ...menu.map((c) => ({ name: c.name, href: `/category/${c.slug}`, image: c.image, icon: null })),
                  { name: "Sale", href: "/sale", image: null, icon: "%" },
                ].map((c) => {
                  const on = c.href === basePath;
                  return (
                    <li key={c.href}>
                      <Link href={c.href} aria-current={on ? "page" : undefined} className={cn("group flex items-center gap-2.5 rounded-full border py-1.5 pl-1.5 pr-5 text-[13px] transition", on ? "border-charcoal bg-charcoal text-ivory" : "border-line bg-white text-charcoal hover:border-gold-dark hover:shadow-md")}>
                        <span className={cn("relative flex h-9 w-9 items-center justify-center overflow-hidden rounded-full text-[10px] font-semibold uppercase tracking-wider", on ? "bg-gold text-charcoal" : "bg-charcoal text-gold")}>
                          {c.image ? <Image src={c.image} alt="" fill sizes="36px" className="object-cover transition-transform duration-700 group-hover:scale-110" /> : c.icon}
                        </span>
                        <span className="whitespace-nowrap font-medium tracking-wide">{c.name}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </nav>
          )}
      </>
      <div className="mt-10 grid gap-10 lg:grid-cols-[240px_1fr] xl:gap-14">
        {/* The column wrapper stays outside Suspense so the grid keeps its place while filters load (no layout shift). */}
        <div className="hidden lg:block">
          <div className="sticky top-32 max-h-[calc(100vh-9rem)] overflow-y-auto pb-6 pr-1 [scrollbar-width:thin]">
          <Suspense>
            <FilterSidebar facets={facets} hideBrand={hideBrandFilter} variant="desktop" />
          </Suspense>
          </div>
        </div>
        <div>
          <div className="mb-7 flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line pb-4 lg:pt-0.5">
            <div className="flex items-center gap-3">
              <Suspense>
                <div className="lg:hidden">
                  <FilterSidebar facets={facets} hideBrand={hideBrandFilter} variant="mobile" resultCount={result.total} />
                </div>
              </Suspense>
              <p className="whitespace-nowrap text-[13px] text-muted" aria-live="polite">
                {result.total > result.items.length ? (
                  <>
                    Showing <span className="font-medium text-charcoal">{(result.page - 1) * result.pageSize + 1}–{(result.page - 1) * result.pageSize + result.items.length}</span> of {result.total}
                  </>
                ) : (
                  <>
                    <span className="font-medium text-charcoal">{result.total}</span> {result.total === 1 ? "product" : "products"}
                  </>
                )}
              </p>
            </div>
            <Suspense>
              <SortSelect />
            </Suspense>
          </div>
      <Suspense>
            <ActiveFilters facets={facets} />
          </Suspense>
          {result.items.length ? (
            <>
              <ProductGrid products={result.items} priorityCount={4} cols={3} headingLevel={2} />
              <Pagination basePath={basePath} sp={sp} page={result.page} totalPages={result.totalPages} />
            </>
          ) : (
            <EmptyState icon={<SearchX className="h-10 w-10" />} title="No pieces found" text={emptyText ?? "Try removing a filter or browse our full collection."} action={{ href: "/shop", label: "Shop all" }} />
          )}
        </div>
      </div>
      {content && !isFilteredView(sp) && (query.page ?? 1) === 1 && (
        <section className="prose-luxe mx-auto mt-24 max-w-3xl border-t border-line pt-14" dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }} />
      )}
      <JsonLd data={collectionLd(title, basePath, result.items.map((p) => ({ name: p.name, slug: p.slug })))} />
    </div>
  );
}

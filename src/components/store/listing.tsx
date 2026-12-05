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
  const [lead, second] = own.length ? own : [HERO_FALLBACK[0]];
  const total = (base ?? result).total;

  return (
    <div className="container-luxe pb-24 pt-6">
      <Breadcrumbs items={breadcrumbs} />
      <>
          <header className="relative isolate mt-4 grid items-center overflow-hidden bg-[#f3ece1] lg:min-h-[460px] lg:grid-cols-[1.1fr_1fr]">
            {/* Soft gold glow + oversized initial for depth. */}
            <div className="pointer-events-none absolute -right-24 -top-24 -z-10 h-[420px] w-[420px] rounded-full bg-gold/15 blur-3xl" aria-hidden />
            <span className="pointer-events-none absolute -bottom-16 left-4 -z-10 select-none font-serif text-[260px] leading-none text-charcoal/[0.04] sm:text-[340px]" aria-hidden>
              {title.charAt(0)}
            </span>
            <div className="px-6 pb-4 pt-12 sm:px-12 sm:pt-16 lg:py-16 xl:px-16">
              {eyebrow && (
                <p className="flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.34em] text-gold-dark">
                  <span className="h-px w-8 bg-gold" aria-hidden />
                  {eyebrow}
                </p>
              )}
              <h1 className="mt-4 text-[42px] leading-[1.02] text-charcoal sm:text-[58px] xl:text-[68px]">{titleNode ?? title}</h1>
              {description && <p className="mt-5 max-w-md text-[15px] leading-relaxed text-muted">{description}</p>}
              <div className="mt-7 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-medium uppercase tracking-[0.26em] text-muted">
                {total > 0 ? (
                  <span className="flex items-baseline gap-2">
                    <span className="text-[22px] font-semibold tracking-normal text-charcoal tabular-nums">{total}</span>
                    {total === 1 ? "Piece" : "Pieces"}
                  </span>
                ) : (
                  <span className="rounded-full border border-gold/60 bg-ivory px-3 py-1.5 text-gold-dark">Coming soon</span>
                )}
                <span className="hidden h-px w-8 bg-charcoal/20 sm:block" aria-hidden />
                <span>Pakistan delivery</span>
                <span className="hidden h-px w-8 bg-charcoal/20 sm:block" aria-hidden />
                <span>Cash on delivery</span>
              </div>
              {heroExtra && <div className="mt-8">{heroExtra}</div>}
            </div>
            <div className="relative flex items-center justify-center pb-12 pt-10 lg:py-14" aria-hidden>
              <div className="relative h-[300px] w-[220px] sm:h-[360px] sm:w-[260px] lg:h-[400px] lg:w-[290px]">
                <div className="absolute inset-0 -translate-y-4 translate-x-4 rounded-t-full border border-gold/70" />
                <div className="relative h-full w-full overflow-hidden rounded-t-full bg-charcoal/10 shadow-[0_30px_60px_-30px_rgba(0,0,0,0.45)]">
                  <Image src={lead} alt="" fill priority sizes="300px" className="object-cover object-top" />
                </div>
                {second && (
                  <div className="absolute -left-14 bottom-10 h-28 w-28 overflow-hidden rounded-full border-[5px] border-[#f3ece1] shadow-lg sm:-left-20 sm:h-36 sm:w-36">
                    <Image src={second} alt="" fill sizes="144px" className="object-cover object-top" />
                  </div>
                )}
                <span className="absolute -right-6 top-10 flex h-16 w-16 items-center justify-center rounded-full bg-charcoal text-center text-[9px] font-medium uppercase leading-tight tracking-[0.18em] text-gold sm:-right-10 sm:h-20 sm:w-20">
                  {total > 0 ? "Shop now" : "Soon"}
                </span>
              </div>
            </div>
          </header>
          {menu.length > 0 && (
            <nav aria-label="Categories" className="-mx-4 mt-8 overflow-x-auto px-4 pb-2 [scrollbar-width:none] sm:mx-0 sm:px-0 [&::-webkit-scrollbar]:hidden">
              <ul className="flex w-max gap-5 sm:gap-7 lg:w-full lg:justify-center">
                {[
                  { name: "All", href: "/shop", image: "/images/hero-marble.webp" as string | null, icon: null as string | null },
                  { name: "New In", href: "/new-arrivals", image: null, icon: "New" },
                  ...menu.map((c) => ({ name: c.name, href: `/category/${c.slug}`, image: c.image, icon: null })),
                  { name: "Sale", href: "/sale", image: null, icon: "%" },
                ].map((c) => {
                  const on = c.href === basePath;
                  return (
                    <li key={c.href}>
                      <Link href={c.href} aria-current={on ? "page" : undefined} className="group flex w-[76px] flex-col items-center gap-2.5 text-center sm:w-[88px]">
                        <span className={cn("relative flex h-[68px] w-[68px] items-center justify-center overflow-hidden rounded-full p-[3px] ring-1 transition sm:h-20 sm:w-20", on ? "ring-2 ring-gold" : "ring-line group-hover:ring-gold")}>
                          <span className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-full bg-charcoal">
                            {c.image ? (
                              <Image src={c.image} alt="" fill sizes="80px" className="object-cover transition-transform duration-700 group-hover:scale-110" />
                            ) : (
                              <span className="font-serif text-[17px] text-gold">{c.icon}</span>
                            )}
                          </span>
                        </span>
                        <span className={cn("text-[12px] leading-tight sm:text-[13px]", on ? "font-semibold text-charcoal" : "text-muted group-hover:text-charcoal")}>{c.name}</span>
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
          <div className="mb-7 flex items-center justify-between gap-4 border-b border-line pb-4 lg:pt-0.5">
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

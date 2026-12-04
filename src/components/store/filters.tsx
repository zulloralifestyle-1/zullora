"use client";

import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useTransition } from "react";
import { SlidersHorizontal, X, ChevronDown } from "lucide-react";
import dynamic from "next/dynamic";

const Drawer = dynamic(() => import("@/components/ui/drawer").then((m) => m.Drawer), { ssr: false });
import { SORT_OPTIONS } from "@/lib/constants";
import { preloadChrome } from "./preload-chrome";
import { cn } from "@/lib/utils";

/** Filter options for the page being viewed (see getFacets), each with its product count. */
export type Facets = {
  brands: { name: string; slug: string; count: number }[];
  sizes: { name: string; count: number }[];
  colors: { name: string; hex: string | null }[];
  maxPrice: number;
  minPrice: number;
  inStockCount: number;
  saleCount: number;
  total: number;
};

const FILTER_PARAMS = ["brand", "size", "color", "minPrice", "maxPrice", "inStock", "sale"];

function useFilterNav() {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const set = (updates: Record<string, string | null>) => {
    const next = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(updates)) {
      if (v === null || v === "") next.delete(k);
      else next.set(k, v);
    }
    next.delete("page");
    const qs = next.toString();
    start(() => router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false }));
  };
  const list = (key: string) => (params.get(key) ?? "").split(",").filter(Boolean);
  const toggleList = (key: string, value: string) => {
    const cur = list(key);
    const next = cur.includes(value) ? cur.filter((v) => v !== value) : [...cur, value];
    set({ [key]: next.join(",") || null });
  };
  /** Removes every filter but keeps the search term and sort order. */
  const clear = () => set(Object.fromEntries(FILTER_PARAMS.map((k) => [k, null])));
  const activeCount =
    list("brand").length + list("size").length + list("color").length + (params.get("inStock") ? 1 : 0) + (params.get("sale") ? 1 : 0) + (params.get("minPrice") || params.get("maxPrice") ? 1 : 0);
  return { params, set, list, toggleList, clear, activeCount, pending };
}

/** Four price bands (rounded to PKR 50) that cover this page's price range. */
function priceBands(min: number, max: number) {
  if (max - min < 40) return [];
  const step = Math.max(50, Math.ceil((max - min) / 4 / 50) * 50);
  const start = Math.floor(min / 50) * 50;
  const cuts = [1, 2, 3].map((i) => start + i * step).filter((c) => c > min && c < max);
  const bands: { min: number | null; max: number | null; label: string }[] = [];
  cuts.forEach((c, i) => bands.push({ min: i ? cuts[i - 1] : null, max: c, label: i ? `PKR ${cuts[i - 1]} – ${c}` : `Under PKR ${c}` }));
  if (cuts.length) bands.push({ min: cuts[cuts.length - 1], max: null, label: `PKR ${cuts[cuts.length - 1]} & above` });
  return bands;
}

function Section({ title, count = 0, children, defaultOpen = true }: { title: string; count?: number; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group border-b border-line">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-[13px] font-semibold uppercase tracking-[0.12em] text-charcoal [&::-webkit-details-marker]:hidden">
        <span className="flex items-center gap-2">
          {title}
          {count > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1.5 text-[10px] font-semibold tracking-normal text-ivory">{count}</span>}
        </span>
        <ChevronDown className="h-4 w-4 text-muted transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pb-5">{children}</div>
    </details>
  );
}

function CheckRow({ checked, onChange, label, count, swatch }: { checked: boolean; onChange: () => void; label: string; count?: number; swatch?: string | null }) {
  return (
    <label className="group/row flex cursor-pointer items-center gap-3 py-1.5 text-[14px] text-charcoal">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-[18px] w-[18px] shrink-0 cursor-pointer rounded-sm accent-charcoal" />
      {swatch !== undefined && <span className="h-4 w-4 shrink-0 rounded-full border border-line" style={{ background: swatch ?? "#ddd" }} aria-hidden />}
      <span className={cn("flex-1 group-hover/row:underline group-hover/row:underline-offset-4", checked && "font-medium")}>{label}</span>
      {count !== undefined && <span className="text-[12px] tabular-nums text-muted">{count}</span>}
    </label>
  );
}

function FilterPanel({ facets, hideBrand, showHeader }: { facets: Facets; hideBrand?: boolean; showHeader?: boolean }) {
  const { params, set, list, toggleList, clear, activeCount, pending } = useFilterNav();
  const [min, setMin] = useState(params.get("minPrice") ?? "");
  const [max, setMax] = useState(params.get("maxPrice") ?? "");
  const [allBrands, setAllBrands] = useState(false);
  const bands = priceBands(facets.minPrice, facets.maxPrice);
  const curMin = params.get("minPrice");
  const curMax = params.get("maxPrice");
  const brands = allBrands ? facets.brands : facets.brands.slice(0, 6);
  const showBrands = !hideBrand && facets.brands.length > 1;

  return (
    <div aria-busy={pending} className={cn("transition-opacity", pending && "opacity-60")}>
      {showHeader && (
        <div className="flex items-center justify-between border-b border-charcoal pb-3">
          <p className="text-[13px] font-semibold uppercase tracking-[0.18em] text-charcoal">Filters</p>
          {activeCount > 0 && (
            <button type="button" onClick={clear} className="text-[12px] text-muted underline underline-offset-4 hover:text-charcoal">
              Clear all ({activeCount})
            </button>
          )}
        </div>
      )}

      <Section title="Availability" count={(params.get("inStock") ? 1 : 0) + (params.get("sale") ? 1 : 0)}>
        <CheckRow checked={params.get("inStock") === "1"} onChange={() => set({ inStock: params.get("inStock") ? null : "1" })} label="In stock" count={facets.inStockCount} />
        {facets.saleCount > 0 && <CheckRow checked={params.get("sale") === "1"} onChange={() => set({ sale: params.get("sale") ? null : "1" })} label="On sale" count={facets.saleCount} />}
      </Section>

      {facets.sizes.length > 0 && (
        <Section title="Size" count={list("size").length}>
          <div className="grid grid-cols-5 gap-2">
            {facets.sizes.map((s) => {
              const on = list("size").includes(s.name);
              return (
                <button
                  key={s.name}
                  type="button"
                  aria-pressed={on}
                  title={`${s.count} ${s.count === 1 ? "piece" : "pieces"}`}
                  onClick={() => toggleList("size", s.name)}
                  className={cn("h-10 rounded-[3px] border px-1 text-[13px] font-medium transition", s.name.length > 3 && "col-span-2", on ? "border-charcoal bg-charcoal text-ivory" : "border-line bg-white text-charcoal hover:border-charcoal")}
                >
                  {s.name}
                </button>
              );
            })}
          </div>
        </Section>
      )}

      {showBrands && (
        <Section title="Brand" count={list("brand").length}>
          {brands.map((b) => (
            <CheckRow key={b.slug} checked={list("brand").includes(b.slug)} onChange={() => toggleList("brand", b.slug)} label={b.name} count={b.count} />
          ))}
          {facets.brands.length > 6 && (
            <button type="button" onClick={() => setAllBrands(!allBrands)} className="mt-2 text-[13px] font-medium underline underline-offset-4">
              {allBrands ? "Show fewer" : `Show all ${facets.brands.length}`}
            </button>
          )}
        </Section>
      )}

      {facets.colors.length > 0 && (
        <Section title="Colour" count={list("color").length}>
          {facets.colors.map((c) => (
            <CheckRow key={c.name} checked={list("color").includes(c.name)} onChange={() => toggleList("color", c.name)} label={c.name} swatch={c.hex} />
          ))}
        </Section>
      )}

      {facets.maxPrice > 0 && (
        <Section title="Price" count={curMin || curMax ? 1 : 0}>
          {bands.length > 0 && (
            <ul className="mb-4">
              {bands.map((b) => {
                const on = (curMin ?? null) === (b.min === null ? null : String(b.min)) && (curMax ?? null) === (b.max === null ? null : String(b.max));
                return (
                  <li key={b.label}>
                    <label className="group/row flex cursor-pointer items-center gap-3 py-1.5 text-[14px] text-charcoal">
                      <input
                        type="radio"
                        name="price-band"
                        checked={on}
                        onChange={() => {
                          setMin(b.min === null ? "" : String(b.min));
                          setMax(b.max === null ? "" : String(b.max));
                          set({ minPrice: b.min === null ? null : String(b.min), maxPrice: b.max === null ? null : String(b.max) });
                        }}
                        onClick={() => {
                          if (!on) return;
                          setMin("");
                          setMax("");
                          set({ minPrice: null, maxPrice: null });
                        }}
                        className="h-[18px] w-[18px] shrink-0 cursor-pointer accent-charcoal"
                      />
                      <span className={cn("group-hover/row:underline group-hover/row:underline-offset-4", on && "font-medium")}>{b.label}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
          <form
            className="flex items-center gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              set({ minPrice: min || null, maxPrice: max || null });
            }}
          >
            <input inputMode="numeric" pattern="[0-9]*" value={min} onChange={(e) => setMin(e.target.value.replace(/\D/g, ""))} placeholder="Min" aria-label="Minimum price in PKR" className="input w-0 flex-1 px-3 py-2 text-[13px]" />
            <span className="text-muted" aria-hidden>–</span>
            <input inputMode="numeric" pattern="[0-9]*" value={max} onChange={(e) => setMax(e.target.value.replace(/\D/g, ""))} placeholder="Max" aria-label="Maximum price in PKR" className="input w-0 flex-1 px-3 py-2 text-[13px]" />
            <button type="submit" className="h-[38px] shrink-0 border border-charcoal px-3 text-[12px] font-semibold uppercase tracking-[0.1em] transition hover:bg-charcoal hover:text-ivory">
              Apply
            </button>
          </form>
          <p className="mt-2 text-[12px] text-muted">
            Prices on this page: PKR {facets.minPrice} – {facets.maxPrice}
          </p>
        </Section>
      )}
    </div>
  );
}

export function SortSelect() {
  const { params, set, pending } = useFilterNav();
  return (
    <label className="flex items-center gap-2 text-[13px]">
      <span className="hidden text-muted sm:inline">Sort by</span>
      <span className="relative">
        <select
          value={params.get("sort") ?? "newest"}
          onChange={(e) => set({ sort: e.target.value === "newest" ? null : e.target.value })}
          className={cn("cursor-pointer appearance-none rounded-[3px] border border-line bg-white py-2 pl-3 pr-8 text-[13px] font-medium hover:border-charcoal focus:outline-none focus-visible:ring-2 focus-visible:ring-charcoal", pending && "opacity-60")}
          aria-label="Sort products"
        >
          {SORT_OPTIONS.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <ChevronDown className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
      </span>
    </label>
  );
}

export function ActiveFilters({ facets }: { facets: Facets }) {
  const { params, list, toggleList, set, clear } = useFilterNav();
  const chips: { label: string; remove: () => void }[] = [];
  for (const s of list("brand")) chips.push({ label: facets.brands.find((b) => b.slug === s)?.name ?? s, remove: () => toggleList("brand", s) });
  for (const s of list("size")) chips.push({ label: `Size ${s}`, remove: () => toggleList("size", s) });
  for (const s of list("color")) chips.push({ label: s, remove: () => toggleList("color", s) });
  if (params.get("inStock")) chips.push({ label: "In stock", remove: () => set({ inStock: null }) });
  if (params.get("sale")) chips.push({ label: "On sale", remove: () => set({ sale: null }) });
  const lo = params.get("minPrice");
  const hi = params.get("maxPrice");
  if (lo || hi) chips.push({ label: lo && hi ? `PKR ${lo} – ${hi}` : lo ? `PKR ${lo} & above` : `Under PKR ${hi}`, remove: () => set({ minPrice: null, maxPrice: null }) });
  if (!chips.length) return null;
  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button key={c.label} type="button" onClick={c.remove} className="inline-flex items-center gap-1.5 rounded-full border border-charcoal/15 bg-white px-3 py-1.5 text-[12px] font-medium text-charcoal transition hover:border-charcoal" aria-label={`Remove filter ${c.label}`}>
          {c.label} <X className="h-3.5 w-3.5 text-muted" aria-hidden />
        </button>
      ))}
      <button type="button" onClick={clear} className="ml-1 text-[12px] text-muted underline underline-offset-4 hover:text-charcoal">
        Clear all
      </button>
    </div>
  );
}

/** variant "desktop" = sidebar panel only; "mobile" = Filter button + drawer only (avoids rendering the panel twice). */
export function FilterSidebar({ facets, hideBrand, variant, resultCount }: { facets: Facets; hideBrand?: boolean; variant?: "desktop" | "mobile"; resultCount?: number }) {
  const [open, setOpen] = useState(false);
  const [used, setUsed] = useState(false);
  const { activeCount, clear } = useFilterNav();
  if (open && !used) setUsed(true);
  if (variant === "desktop")
    return (
      <aside aria-label="Product filters">
        <FilterPanel facets={facets} hideBrand={hideBrand} showHeader />
      </aside>
    );
  return (
    <>
      {!variant && (
        <aside className="hidden lg:block" aria-label="Product filters">
          <FilterPanel facets={facets} hideBrand={hideBrand} showHeader />
        </aside>
      )}
      <button type="button" onClick={() => setOpen(true)} onTouchStart={preloadChrome} onPointerEnter={preloadChrome} className="inline-flex items-center gap-2 rounded-[3px] border border-line bg-white px-3.5 py-2 text-[13px] font-medium hover:border-charcoal lg:hidden">
        <SlidersHorizontal className="h-4 w-4" aria-hidden /> Filter
        {activeCount > 0 && <span className="flex h-5 min-w-5 items-center justify-center rounded-full bg-charcoal px-1.5 text-[10px] font-semibold text-ivory">{activeCount}</span>}
      </button>
      {used && (
        <Drawer open={open} onClose={() => setOpen(false)} title="Filter" side="left">
          <div className="flex-1 overflow-y-auto px-6">
            <FilterPanel facets={facets} hideBrand={hideBrand} />
          </div>
          <div className="flex gap-3 border-t border-line p-4">
            {activeCount > 0 && (
              <button type="button" onClick={clear} className="btn-outline flex-1 px-3">
                Clear all
              </button>
            )}
            <button type="button" onClick={() => setOpen(false)} className="btn-primary flex-[2] px-3">
              {resultCount === undefined ? "Show results" : `Show ${resultCount} ${resultCount === 1 ? "result" : "results"}`}
            </button>
          </div>
        </Drawer>
      )}
    </>
  );
}

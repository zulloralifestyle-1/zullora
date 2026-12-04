"use client";

import Link from "next/link";
import { ComingSoonPanel } from "./coming-soon";
import { useState } from "react";
export { CategoryCircles } from "./category-circles";
import { ArrowRight } from "lucide-react";
import { ProductCard as ProductCardView } from "./product-card";
import type { ProductCard } from "@/lib/services/catalog";
import { cn } from "@/lib/utils";

const DELIVERY_LINE = "Delivery charges Rs. 250 across Pakistan (charges may vary according to your location) · Worldwide delivery available";

/** Category shortcuts on black: tall photo tiles with a gold number, name and "Shop now" over the image. */
/** Tabbed product showcase on a light champagne background: centred heading, segmented tabs, framed product cards. */
export function ProductTabs({ title, subtitle, tabs }: { title: string; subtitle?: string | null; tabs: { key: string; label: string; href: string; products: ProductCard[] }[] }) {
  const usable = tabs.filter((t) => t.products.length);
  const [active, setActive] = useState(usable[0]?.key);
  const tab = usable.find((t) => t.key === active) ?? usable[0];
  const items = tab ? tab.products.slice(0, 8) : [];
  return (
    <section className="relative isolate overflow-hidden bg-[linear-gradient(180deg,#fdfbf7_0%,#f6efe3_100%)] py-16 sm:py-24" aria-label={title}>
      <div className="pointer-events-none absolute -top-32 left-1/2 -z-10 h-[300px] w-[700px] -translate-x-1/2 rounded-full bg-gold/15 blur-[110px]" aria-hidden />
      <div className="container-luxe">
        {/* Heading */}
        <div className="mx-auto max-w-2xl text-center">
          <p className="flex items-center justify-center gap-3 text-[11px] font-medium uppercase tracking-[0.34em] text-gold-dark">
            <span aria-hidden className="h-px w-8 bg-gold" />
            Shop the collection
            <span aria-hidden className="h-px w-8 bg-gold" />
          </p>
          <h2 className="mt-4 text-[34px] leading-[1.1] sm:text-[48px]">{title}</h2>
          {subtitle && <p className="mt-3 text-[15px] text-muted">{subtitle}</p>}
        </div>

        {/* No products yet: keep the section, show a placeholder */}
        {!tab && <ComingSoonPanel label="new arrivals" href="/shop" className="mx-auto mt-12 max-w-3xl" />}

        {tab && (
          <>
        {/* Segmented tabs */}
        <div className="mt-9 flex justify-center">
          <div role="tablist" aria-label="Product groups" className="grid w-full max-w-md grid-cols-3 border border-gold/40 bg-white p-1 shadow-[0_8px_24px_-16px_rgba(125,95,39,0.45)] sm:w-auto sm:max-w-none sm:flex">
            {usable.map((t) => {
              const on = t.key === tab.key;
              return (
                <button key={t.key} role="tab" type="button" aria-selected={on} onClick={() => setActive(t.key)} className={cn("relative px-2 py-3 text-[10.5px] font-medium uppercase tracking-[0.14em] transition-colors sm:px-8 sm:text-[11.5px] sm:tracking-[0.22em]", on ? "text-gold" : "text-charcoal/65 hover:text-charcoal")}>
                  {on && <span className="anim-fade-in absolute inset-0 bg-charcoal" style={{ animationDuration: "0.25s" }} />}
                  <span className="relative">{t.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Framed product cards */}
          <ul key={tab.key} className={cn(tab.key !== usable[0]?.key && "anim-fade-up", "mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4")}>
            {items.map((p) => (
              <li key={p.id} className="border border-line bg-white p-2.5 transition-all duration-500 hover:-translate-y-1 hover:border-gold hover:shadow-[0_24px_44px_-24px_rgba(125,95,39,0.55)] sm:p-3">
                <ProductCardView product={p} sizes="(max-width: 1024px) 50vw, 23vw" />
              </li>
            ))}
          </ul>

        <div className="mt-12 flex flex-col items-center gap-3">
          <Link href={tab.href} className="btn-primary">
            View all {tab.label.toLowerCase()} <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
          <p className="text-center text-[12px] text-muted">{DELIVERY_LINE}</p>
        </div>
          </>
        )}
      </div>
    </section>
  );
}

const MARQUEE = ["Authentic Fragrances", "Luxury Cosmetics", "Gifts Worth Giving", "Timeless Watches", "Cash on Delivery", "Delivered Across Pakistan"];

/** Slow gold ticker under the hero — the brand promise on a loop. */
export function MarqueeBand() {
  const items = [...MARQUEE, ...MARQUEE];
  return (
    <div aria-hidden className="overflow-hidden border-y border-gold/25 bg-ink py-4 text-ivory">
      <div className="flex w-max animate-marquee items-center gap-10 whitespace-nowrap">
        {items.map((t, i) => (
          <span key={i} className="flex items-center gap-10 font-serif text-[18px] italic tracking-wide text-ivory/80">
            {t}
            <span className="h-1.5 w-1.5 rotate-45 bg-gold" />
          </span>
        ))}
      </div>
    </div>
  );
}

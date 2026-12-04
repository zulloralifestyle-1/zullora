"use client";

import Link from "next/link";
import { ComingSoonPanel } from "./coming-soon";
import { useEffect, useRef, useState } from "react";
export { CategoryCircles } from "./category-circles";
import Image from "next/image";
import { ArrowRight, Check, Heart, Plus } from "lucide-react";
import { useStore } from "@/components/providers/store";
import { formatAED, isComingSoonPrice } from "@/lib/money";
import type { ProductCard } from "@/lib/services/catalog";
import { cn } from "@/lib/utils";

// "+" button: hidden (and not clickable) by default; revealed by hovering/tapping the image area or keyboard focus.
const PLUS_HIDDEN = "pointer-events-none translate-y-3 scale-75 opacity-0";
const PLUS_SHOWN =
  "group-hover/img:pointer-events-auto group-hover/img:translate-y-0 group-hover/img:scale-100 group-hover/img:opacity-100 group-data-[open=true]/img:pointer-events-auto group-data-[open=true]/img:translate-y-0 group-data-[open=true]/img:scale-100 group-data-[open=true]/img:opacity-100 focus-visible:pointer-events-auto focus-visible:translate-y-0 focus-visible:scale-100 focus-visible:opacity-100";

const DELIVERY_LINE = "Rs. 250 delivery across Pakistan · Cash on Delivery";

/**
 * Storefront product card: square-ish photo (second photo shows on hover), Sale / Sold-out badge,
 * small category tag, name, price (regular price struck through on sale) and two buttons.
 */
export function ShowcaseCard({ product, index, light = false }: { product: ProductCard; index: number; light?: boolean }) {
  const { addToCart, wishlist, toggleWishlist } = useStore();
  const saved = wishlist.has(product.id);
  const [adding, setAdding] = useState(false);
  // Pointer-driven (not media-query driven) so it works on every device:
  //  - mouse/pen: entering the image area shows the 2nd photo + "+", leaving hides them
  //  - touch: first tap reveals them (no navigation), second tap opens the product
  const [hovered, setHovered] = useState(false);
  const [tapped, setTapped] = useState(false);
  const open = hovered || tapped;
  const imgRef = useRef<HTMLDivElement>(null);
  const lastType = useRef("mouse");
  useEffect(() => {
    if (!tapped) return;
    const away = (e: PointerEvent) => {
      if (!imgRef.current?.contains(e.target as Node)) setTapped(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [tapped]);
  const onImageClick = (e: React.MouseEvent) => {
    if (lastType.current === "touch" && !open) {
      e.preventDefault();
      setTapped(true);
    }
  };
  const [added, setAdded] = useState(false);
  const soon = isComingSoonPrice(product.price);
  const sold = !product.inStock;
  const add = async () => {
    if (!product.singleVariantId || adding) return;
    setAdding(true);
    const ok = await addToCart(product.singleVariantId, 1);
    setAdding(false);
    if (ok) {
      setAdded(true);
      setTimeout(() => setAdded(false), 1800);
    }
  };
  const sizes = "(max-width: 1024px) 50vw, 23vw";
  const second = product.hoverImage ?? product.image;
    return (
    <article style={{ animationDelay: `${index * 60}ms` }} className={cn("anim-fade-up group relative flex h-full flex-col border text-center transition-all duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-2", light ? "border-line bg-white shadow-[0_18px_40px_-30px_rgba(60,45,15,0.35)] hover:border-gold-dark/60 hover:shadow-[0_40px_70px_-34px_rgba(122,93,34,0.45)] focus-within:border-gold-dark/60" : "border-white/10 bg-gradient-to-b from-[#14110b] to-[#0a0806] shadow-[0_18px_40px_-28px_rgba(0,0,0,0.95)] hover:border-gold/60 hover:shadow-[0_40px_70px_-34px_rgba(194,162,90,0.45)] focus-within:border-gold/60")}>
      <div ref={imgRef} data-open={open} onPointerDown={(e) => { lastType.current = e.pointerType; }} onPointerEnter={(e) => { if (e.pointerType !== "touch") setHovered(true); }} onPointerLeave={() => setHovered(false)} className="group/img relative aspect-[4/5] overflow-hidden bg-charcoal-soft">
        <Link href={`/product/${product.slug}`} aria-label={product.name} onClick={onImageClick} className="absolute inset-0 block">
          {product.image ? (
            <>
              {/* Two stacked images of the SAME product: primary fades out, gallery image fades in */}
              <Image src={product.image.url} alt={product.image.alt ?? product.name} fill sizes={sizes} className="object-cover transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:scale-105 group-hover/img:opacity-0 group-data-[open=true]/img:scale-105 group-data-[open=true]/img:opacity-0" />
              {second && <Image src={second.url} alt="" aria-hidden fill sizes={sizes} className={cn("object-cover opacity-0 transition-[opacity,transform] duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/img:opacity-100 group-data-[open=true]/img:opacity-100", product.hoverImage ? "scale-110 group-hover/img:scale-100 group-data-[open=true]/img:scale-100" : "object-[30%_30%] group-hover/img:scale-125 group-data-[open=true]/img:scale-125")} />}
            </>
          ) : (
            <span className="flex h-full items-center justify-center font-serif text-ivory/40">ZULLORA</span>
          )}
        </Link>
        <span aria-hidden className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent opacity-0 transition-opacity duration-700 group-hover/img:opacity-100 group-data-[open=true]/img:opacity-100" />
        <span aria-hidden className="pointer-events-none absolute inset-3 border border-gold/0 transition-all duration-700 group-hover/img:inset-2.5 group-hover/img:border-gold/60 group-data-[open=true]/img:inset-2.5 group-data-[open=true]/img:border-gold/60" />
        {(sold || product.onSale || product.isNew) && (
          <span className={cn("pointer-events-none absolute left-4 top-4 px-2.5 py-1 text-[9.5px] font-semibold uppercase tracking-[0.2em]", sold ? "bg-ivory text-charcoal" : product.onSale ? "bg-gold text-ink" : "border border-gold/70 bg-ink/70 text-gold backdrop-blur")}>{sold ? "Sold out" : product.onSale ? "Sale" : "New"}</span>
        )}
        <button
          type="button"
          onClick={() => toggleWishlist(product.id, product.name)}
          aria-pressed={saved}
          aria-label={saved ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          className="absolute right-4 top-4 z-20 flex h-9 w-9 items-center justify-center rounded-full bg-ink/60 text-ivory shadow-md backdrop-blur transition-all duration-300 hover:scale-110 hover:bg-ivory hover:text-charcoal active:scale-90"
        >
          <Heart className={cn("h-4 w-4 transition-all duration-300", saved && "scale-110 fill-red-500 text-red-500")} aria-hidden />
        </button>
        {!sold && (
          /* Circular "+" bottom-right. Always visible on touch screens; on hover-capable devices it pops in when the image is hovered / focused. */
          product.singleVariantId ? (
            <button
              type="button"
              onClick={add}
              disabled={adding}
              aria-label={added ? `${product.name} added to cart` : `Add ${product.name} to cart`}
              title="Add to cart"
              className={cn(
                "absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full shadow-[0_8px_24px_-6px_rgba(0,0,0,0.7)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-90",
                PLUS_HIDDEN,
                PLUS_SHOWN,
                added ? "bg-gold text-ink" : "bg-ivory text-charcoal hover:rotate-90 hover:bg-gold",
              )}
            >
              {added ? <Check className="h-5 w-5" aria-hidden /> : <Plus className={cn("h-5 w-5", adding && "animate-spin")} aria-hidden />}
            </button>
          ) : (
            <Link
              href={`/product/${product.slug}`}
              aria-label={`Choose options for ${product.name}`}
              title="Select options"
              className={cn("absolute bottom-4 right-4 z-20 flex h-11 w-11 items-center justify-center rounded-full bg-ivory text-charcoal shadow-[0_8px_24px_-6px_rgba(0,0,0,0.7)] transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:rotate-90 hover:bg-gold", PLUS_HIDDEN, PLUS_SHOWN)}
            >
              <Plus className="h-5 w-5" aria-hidden />
            </Link>
          )
        )}
      </div>

      <div className="flex flex-1 flex-col items-center px-3 pb-6 pt-5 sm:px-4">
        {product.category && <p className={cn("text-[10px] font-medium uppercase tracking-[0.3em]", light ? "text-gold-dark" : "text-gold/80")}>{product.category}</p>}
        <h3 className={cn("mt-2 line-clamp-2 min-h-[2.6em] font-serif text-[17px] leading-snug transition-colors duration-300 sm:text-[19px]", light ? "text-charcoal group-hover:text-gold-dark" : "text-ivory group-hover:text-gold")}>
          <Link href={`/product/${product.slug}`}>{product.name}</Link>
        </h3>
        <span aria-hidden className={cn("my-2.5 block h-px w-8 transition-all duration-700 group-hover:w-16", light ? "bg-gold-dark/40 group-hover:bg-gold-dark" : "bg-gold/40 group-hover:bg-gold")} />
        <p className={cn("flex items-baseline justify-center gap-2.5 text-[15px] font-medium tracking-wide", light ? "text-charcoal" : "text-ivory")}>
          {soon ? "Coming soon" : formatAED(product.price)}
          {!soon && product.onSale && <span className={cn("text-[12px] font-normal line-through", light ? "text-charcoal/40" : "text-ivory/40")}>{formatAED(product.regularPrice)}</span>}
        </p>
      </div>
    </article>
  );
}

/** Dark product block: heading + "View all", text tabs, 2-up (phone) / 4-up (desktop) grid ending in a "Discover N more" tile. */
export function ProductTabs({ title, tabs }: { title: string; subtitle?: string | null; tabs: { key: string; label: string; href: string; products: ProductCard[] }[] }) {
  const usable = tabs.filter((t) => t.products.length);
  const [active, setActive] = useState(usable[0]?.key);
  const tab = usable.find((t) => t.key === active) ?? usable[0];
  const LIMIT = 7;
  const items = tab ? tab.products.slice(0, LIMIT) : [];
  const more = tab ? Math.max(0, tab.products.length - items.length) : 0;
  return (
    <section className="bg-ink py-16 text-ivory sm:py-24" aria-label={title}>
      <div className="container-luxe">
        <div className="text-center">
          <p className="inline-flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.4em] text-gold">
            <span aria-hidden className="h-px w-10 bg-gold/60" /> New season <span aria-hidden className="h-px w-10 bg-gold/60" />
          </p>
          <h2 className="mt-4 text-[34px] leading-[1.1] sm:text-[52px]">{title}</h2>
        </div>

        {tab && (
          <div className="mt-8 flex flex-col items-center gap-5">
            <div role="tablist" aria-label="Product groups" className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full border border-white/15 bg-white/[0.03] p-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
              {usable.map((t) => {
                const on = t.key === tab.key;
                return (
                  <button key={t.key} role="tab" type="button" aria-selected={on} onClick={() => setActive(t.key)} className={cn("whitespace-nowrap rounded-full px-3 py-2.5 text-[10px] font-medium uppercase tracking-[0.12em] sm:px-5 sm:text-[11px] sm:tracking-[0.2em] transition-all duration-500", on ? "bg-gold text-ink shadow-[0_8px_20px_-8px_rgba(194,162,90,0.8)]" : "text-ivory/60 hover:text-ivory")}>
                    {t.label}
                  </button>
                );
              })}
            </div>
            <Link href={tab.href} className="group inline-flex items-center gap-2 border-b border-gold/60 pb-1 text-[11px] font-medium uppercase tracking-[0.22em] text-gold transition-colors hover:border-ivory hover:text-ivory">
              View all <ArrowRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
            </Link>
          </div>
        )}

        {!tab && <ComingSoonPanel label="new arrivals" href="/shop" className="mx-auto mt-12 max-w-3xl" />}

        {tab && (
          <ul key={tab.key} className={cn(tab.key !== usable[0]?.key && "anim-fade-up", "mt-12 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4 lg:gap-6")}>
            {items.map((p, i) => (
              <li key={p.id}>
                <ShowcaseCard product={p} index={i} />
              </li>
            ))}
            <li>
              <Link href={tab.href} className="group flex aspect-[4/5] h-auto flex-col items-center justify-center gap-4 border border-gold/30 bg-[#0f0d09] text-center transition-all duration-500 hover:border-gold hover:bg-gold/10">
                <span className="font-serif text-[22px] text-ivory sm:text-[26px]">{more > 0 ? `Discover ${more} more` : "See the full collection"}</span>
                <span className="flex h-12 w-12 items-center justify-center rounded-full border border-gold text-gold transition-all duration-500 group-hover:bg-gold group-hover:text-ink">
                  <ArrowRight className="h-5 w-5 transition-transform duration-500 group-hover:translate-x-1" aria-hidden />
                </span>
              </Link>
            </li>
          </ul>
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

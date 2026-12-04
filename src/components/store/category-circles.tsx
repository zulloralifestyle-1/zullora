"use client";

import Link from "next/link";
import Image from "next/image";
import { useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "@/lib/utils";

type Item = { name: string; slug: string; image: string | null };

/**
 * Light "Discover" section. Desktop: a large numbered list on the left; hovering a row
 * cross-fades the matching photo in the frame on the right. Mobile: stacked image cards.
 */
export function CategoryCircles({ items }: { items: Item[] }) {
  const [active, setActive] = useState(0);
  const cur = items[active] ?? items[0];
  const railRef = useRef<HTMLUListElement>(null);
  const [railIdx, setRailIdx] = useState(0);
  const onRailScroll = () => {
    const el = railRef.current;
    if (!el || !el.children.length) return;
    const card = el.children[0] as HTMLElement;
    const step = card.offsetWidth + 16;
    setRailIdx(Math.min(items.length - 1, Math.max(0, Math.round(el.scrollLeft / step))));
  };

  return (
    <section aria-label="Shop by category" className="relative isolate overflow-hidden bg-ivory py-20 text-charcoal sm:py-28">
      <div className="pointer-events-none absolute -left-32 top-10 -z-10 h-[420px] w-[420px] animate-[float-slow_9s_ease-in-out_infinite] rounded-full bg-gold/15 blur-[110px]" aria-hidden />
      <div className="pointer-events-none absolute -right-24 bottom-0 -z-10 h-[360px] w-[360px] animate-[float-slow_11s_ease-in-out_infinite_reverse] rounded-full bg-gold/10 blur-[110px]" aria-hidden />

      <div className="container-luxe">
        <div className="mb-12 flex flex-col gap-4 sm:mb-16 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="inline-flex items-center gap-4 text-[11px] font-medium uppercase tracking-[0.4em] text-gold-dark">
              <span aria-hidden className="h-px w-10 bg-gold-dark/60" /> Discover
            </p>
            <h2 className="mt-5 text-[38px] leading-[1.05] sm:text-[58px]">
              Find your <span className="italic text-gold-dark">signature</span>
            </h2>
          </div>
          <Link href="/collections" className="group inline-flex items-center gap-2 self-start border-b border-charcoal pb-1 text-[11px] font-medium uppercase tracking-[0.26em] transition-colors hover:border-gold-dark hover:text-gold-dark md:self-auto">
            All collections <ArrowUpRight className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
          </Link>
        </div>

        {/* Desktop: hover list + preview */}
        <div className="hidden items-stretch gap-14 lg:grid lg:grid-cols-[1.1fr_0.9fr]">
          <ul className="divide-y divide-line border-y border-line" onMouseLeave={() => setActive(0)}>
            {items.map((c, i) => (
              <li key={c.slug}>
                <Link
                  href={`/category/${c.slug}`}
                  onMouseEnter={() => setActive(i)}
                  onFocus={() => setActive(i)}
                  className="group relative flex items-center justify-between gap-6 overflow-hidden py-7 pr-2"
                >
                  <span aria-hidden className={cn("absolute inset-y-0 left-0 w-full origin-left bg-sand transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]", active === i ? "scale-x-100" : "scale-x-0")} />
                  <span className="relative flex items-baseline gap-6">
                    <span className={cn("font-serif text-[16px] italic transition-colors duration-300", active === i ? "text-gold-dark" : "text-charcoal/35")}>0{i + 1}</span>
                    <span className={cn("font-serif text-[44px] leading-none transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] xl:text-[56px]", active === i ? "translate-x-3 text-charcoal" : "text-charcoal/55")}>{c.name}</span>
                  </span>
                  <span className={cn("relative flex h-12 w-12 items-center justify-center rounded-full border transition-all duration-500", active === i ? "rotate-0 border-charcoal bg-charcoal text-gold" : "-rotate-45 border-line text-charcoal/50")}>
                    <ArrowUpRight className="h-5 w-5" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>

          <div className="relative aspect-[4/5] w-full overflow-hidden rounded-t-[999px] border border-gold/40 bg-sand shadow-[0_40px_70px_-40px_rgba(60,45,15,0.5)]">
            {items.map((c, i) =>
              c.image ? (
                <Image
                  key={c.slug}
                  src={c.image}
                  alt=""
                  fill
                  sizes="40vw"
                  className={cn("object-cover transition-all duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)]", active === i ? "scale-100 opacity-100" : "scale-110 opacity-0")}
                />
              ) : null,
            )}
            <span className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" aria-hidden />
            <span key={cur?.slug} className="anim-fade-up absolute inset-x-0 bottom-8 text-center font-serif text-[22px] italic text-ivory" style={{ "--anim-from": "12px" } as React.CSSProperties}>
              {cur?.name}
            </span>
          </div>
        </div>

        {/* Mobile / tablet: swipeable arch cards */}
        <div className="-mx-5 lg:hidden sm:-mx-8">
          <ul
            ref={railRef}
            onScroll={onRailScroll}
            className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:gap-6 sm:px-8 [&::-webkit-scrollbar]:hidden"
          >
            {items.map((c, i) => (
              <li key={c.slug} className="w-[72%] shrink-0 snap-center sm:w-[44%]">
                <Link href={`/category/${c.slug}`} className="group relative block aspect-[3/4.3] overflow-hidden rounded-t-[999px] border border-gold/40 bg-sand shadow-[0_30px_50px_-30px_rgba(60,45,15,0.55)] transition-transform duration-500 active:scale-[0.98]">
                  {c.image && <Image src={c.image} alt="" fill sizes="(max-width: 640px) 72vw, 44vw" className="object-cover transition-transform duration-[1200ms] group-hover:scale-105" />}
                  <span className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" aria-hidden />
                  <span className="absolute inset-x-0 bottom-0 flex flex-col items-center px-4 pb-6 text-center text-ivory">
                    <span className="font-serif text-[15px] italic text-gold">0{i + 1}</span>
                    <span className="font-serif text-[30px] leading-tight">{c.name}</span>
                    <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-ivory/50 px-4 py-2 text-[10px] font-medium uppercase tracking-[0.24em] transition-colors group-hover:border-gold group-hover:bg-gold group-hover:text-ink">
                      Explore <ArrowUpRight className="h-3 w-3" aria-hidden />
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex items-center justify-center gap-2" aria-hidden>
            {items.map((c, i) => (
              <span key={c.slug} className={cn("h-1.5 rounded-full transition-all duration-500", railIdx === i ? "w-7 bg-gold-dark" : "w-1.5 bg-charcoal/20")} />
            ))}
          </div>
          <p className="mt-3 text-center text-[11px] uppercase tracking-[0.26em] text-charcoal/45">Swipe to explore</p>
        </div>
      </div>
    </section>
  );
}

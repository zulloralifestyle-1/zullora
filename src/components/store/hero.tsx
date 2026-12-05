"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { motion } from "@/lib/motion";
import { ArrowRight } from "lucide-react";

export type HeroData = {
  eyebrow: string | null;
  title: string;
  subtitle: string | null;
  imageUrl: string | null;
  mobileImageUrl: string | null;
  videoUrl: string | null;
  imageAlt: string | null;
  ctaLabel: string | null;
  ctaHref: string | null;
  cta2Label: string | null;
  cta2Href: string | null;
};

/** Seconds cut from the end of the hero video each loop. */
const TRIM_END = 2;

const CATEGORIES = [
  { label: "Perfumes", href: "/category/perfumes" },
  { label: "Cosmetics", href: "/category/cosmetics" },
  { label: "Gifts", href: "/category/gifts" },
  { label: "Watches", href: "/category/watches" },
];

/**
 * Editorial hero: the video fills the background (anchored right on desktop so the
 * model sits on the right), copy on the left with a gold rule, and a numbered
 * category bar along the bottom.
 * The poster (a frame of the video) is the priority-loaded LCP image; the video is
 * attached after first paint unless the visitor has data-saver or reduced motion on.
 */
export function Hero({ hero }: { hero: HeroData }) {
  const [showVideo, setShowVideo] = useState(false);
  const [videoReady, setVideoReady] = useState(false);

  useEffect(() => {
    if (!hero.videoUrl) return;
    const conn = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } }).connection;
    const slow = conn?.saveData || (conn?.effectiveType && /2g/.test(conn.effectiveType));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    // Phones/small tablets keep the lightweight poster: the video is several MB and would compete with the page for bandwidth.
    const small = !window.matchMedia("(min-width: 768px)").matches;
    if (slow || reduced || small) return;
    // Attach the video only when the browser is idle, after the poster (LCP) has painted.
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setShowVideo(true), { timeout: 2500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setShowVideo(true), 800);
    return () => window.clearTimeout(id);
  }, [hero.videoUrl]);

  // "Elegance, Crafted for Pakistan" → plain first clause, italic gold second clause.
  const comma = hero.title.indexOf(",");
  const lead = comma > 0 ? hero.title.slice(0, comma + 1) : hero.title;
  const accent = comma > 0 ? hero.title.slice(comma + 1).trim() : "";
  const leadWords = lead.split(" ");
  const accentWords = accent ? accent.split(" ") : [];
  const ease = [0.22, 1, 0.36, 1] as const;

  // Spaces sit outside the inline-block masks so browsers never collapse them.
  const word = (w: string, i: number, last: boolean, italic: boolean) => (
    <span key={`${italic ? "a" : "l"}${i}`}>
      <span className="inline-block overflow-hidden pb-[0.12em] pr-[0.04em] align-bottom">
        <motion.span className={italic ? "inline-block italic text-gold-dark" : "inline-block"} initial={{ y: "110%" }} animate={{ y: 0 }} transition={{ duration: 1.1, delay: 0.25 + (italic ? leadWords.length + i : i) * 0.08, ease }}>
          {w}
        </motion.span>
      </span>
      {last ? null : " "}
    </span>
  );

  return (
    <section aria-label="Featured collection" className="relative isolate flex min-h-[82svh] items-center overflow-hidden bg-ivory text-charcoal lg:min-h-[calc(100svh-150px)]">
      {/* Background video: fills the hero; its black studio backdrop melts into the page */}
      <div className="absolute inset-0 -z-20 overflow-hidden">
        <div className="absolute inset-y-0 right-0 w-full lg:w-full">
          {hero.imageUrl && <Image src={hero.imageUrl} alt={hero.imageAlt ?? ""} fill priority sizes="(max-width: 1024px) 100vw, 100vw" quality={75} className="object-cover object-center" />}
          {showVideo && hero.videoUrl && (
            <video
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-[1600ms] ${videoReady ? "opacity-100" : "opacity-0"}`}
              autoPlay
              muted
              playsInline
              preload="metadata"
              poster={hero.imageUrl ?? undefined}
              onCanPlay={() => setVideoReady(true)}
              onTimeUpdate={(e) => {
                // Trim the last TRIM_END seconds: jump back to the start before they play.
                const v = e.currentTarget;
                if (v.duration > TRIM_END + 1 && v.currentTime >= v.duration - TRIM_END) { v.currentTime = 0; void v.play(); }
              }}
              onEnded={(e) => { e.currentTarget.currentTime = 0; void e.currentTarget.play(); }}
              aria-hidden="true"
              tabIndex={-1}
            >
              <source src={hero.videoUrl} type={hero.videoUrl.endsWith(".webm") ? "video/webm" : "video/mp4"} />
            </video>
          )}
          <div className="absolute inset-y-0 left-0 hidden w-3/5 bg-gradient-to-r from-ivory via-ivory/70 to-transparent lg:block" aria-hidden />
        </div>
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-ivory/95 via-ivory/75 to-ivory/20 lg:from-ivory/85 lg:via-ivory/40 lg:to-transparent" aria-hidden />
      <div className="absolute inset-x-0 top-0 -z-10 h-24 bg-gradient-to-b from-ivory/60 to-transparent" aria-hidden />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-24 bg-gradient-to-t from-ivory to-transparent" aria-hidden />

      {/* Copy */}
      <div className="container-luxe relative py-32 lg:py-24">
        <div className="max-w-xl">
          {hero.eyebrow && (
            <motion.p initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, ease }} className="mb-5 inline-flex items-center gap-3 text-[10px] font-medium uppercase tracking-[0.28em] text-gold sm:mb-6 sm:gap-4 sm:text-[11px] sm:tracking-[0.4em]">
              <span aria-hidden className="h-px w-8 bg-gold/70 sm:w-10" />
              {hero.eyebrow}
            </motion.p>
          )}
          <h1 className="font-serif text-[40px] leading-[1.06] tracking-[-0.01em] sm:text-[58px] xl:text-[72px]">
            {leadWords.map((w, i) => word(w, i, i === leadWords.length - 1 && !accentWords.length, false))}
            {accentWords.length > 0 && <br className="hidden sm:block" />}
            {accentWords.length > 0 && " "}
            {accentWords.map((w, i) => word(w, i, i === accentWords.length - 1, true))}
          </h1>
          {hero.subtitle && (
            <motion.p initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.75, ease }} className="mt-6 max-w-md text-[15px] leading-relaxed text-charcoal/80 sm:text-[17px]">
              {hero.subtitle}
            </motion.p>
          )}
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9, delay: 0.95, ease }} className="mt-10 flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-8">
            {hero.ctaLabel && hero.ctaHref && (
              <Link href={hero.ctaHref} className="btn-gold group">
                {hero.ctaLabel} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden />
              </Link>
            )}
            {hero.cta2Label && hero.cta2Href && (
              <Link href={hero.cta2Href} className="group inline-flex items-center gap-2 text-[12px] font-medium uppercase tracking-[0.22em] text-charcoal">
                <span className="border-b border-charcoal/40 pb-1 transition-colors group-hover:border-gold-dark group-hover:text-gold-dark">{hero.cta2Label}</span>
              </Link>
            )}
          </motion.div>
        </div>
      </div>

      {/* Category links, centred along the bottom */}
      <motion.nav aria-label="Shop by category" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 1, delay: 1.3, ease }} className="absolute inset-x-0 bottom-9 hidden lg:block">
        <ul className="container-luxe flex items-center gap-10">
          {CATEGORIES.map((c) => (
            <li key={c.href}>
              <Link href={c.href} className="text-[11px] font-medium uppercase tracking-[0.3em] text-charcoal/70 transition-colors hover:text-gold-dark">{c.label}</Link>
            </li>
          ))}
        </ul>
      </motion.nav>
    </section>
  );
}

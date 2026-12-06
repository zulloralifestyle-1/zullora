import Link from "next/link";
import { ComingSoonPanel } from "./coming-soon";
import Image from "next/image";
import { ArrowRight, Banknote, MessageCircle, RotateCcw, Truck } from "lucide-react";
import { Reveal } from "@/components/ui/reveal";
import { ShowcaseCard } from "./home-extra";
import type { BrandCardData, ProductCard as Card } from "@/lib/services/catalog";
import { formatPKR } from "@/lib/money";
import { cn } from "@/lib/utils";
import { BrandName } from "@/components/store/brand-name";

/** Compact trust strip directly under the hero — answers "can I trust / how do I pay" instantly. */
export function TrustStrip({ freeThreshold, returnsDays, cod }: { freeThreshold: number; returnsDays: number; cod: boolean }) {
  const items = [
    { Icon: Truck, title: freeThreshold > 0 ? `Free delivery over ${formatPKR(freeThreshold).replace(".00", "")}` : "Pakistan & worldwide delivery", text: "Rs. 250 flat rate across Pakistan" },
    { Icon: Banknote, title: cod ? "Cash on Delivery" : "Secure payment", text: "Or pay by card" },
    { Icon: RotateCcw, title: `${returnsDays}-day returns`, text: "Simple & hassle-free" },
    { Icon: MessageCircle, title: "WhatsApp styling help", text: "Real people, quick replies" },
  ];
  return (
    <section aria-label="Why shop with us" className="border-b border-line bg-white">
      <ul className="container-luxe grid grid-cols-2 lg:grid-cols-4">
        {items.map(({ Icon, title, text }, i) => (
          <li key={title} className={cn("flex items-center gap-3 py-5 sm:justify-center sm:py-6", i % 2 === 1 && "pl-4 max-lg:border-l max-lg:border-line", i > 0 && "lg:border-l lg:border-line lg:pl-4", i > 1 && "max-lg:border-t max-lg:border-line")}>
            <Icon className="h-6 w-6 shrink-0 text-gold-dark" aria-hidden strokeWidth={1.4} />
            <span>
              <span className="block text-[12px] font-medium uppercase leading-tight tracking-[0.12em]">{title}</span>
              <span className="mt-0.5 block text-[12.5px] text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Light editorial spotlight: wide photo banner with an overlapping text panel, then a row of product cards. Panel alternates sides. */
export function CategorySpotlight({ title, subtitle, slug, image, video, products, reverse }: { title: string; subtitle?: string | null; slug: string; image: string | null; video?: string | null; products: Card[]; reverse?: boolean }) {
  return (
    <section className="relative isolate overflow-hidden bg-sand/60 py-16 text-charcoal sm:py-24" aria-label={title}>
      <div aria-hidden className={cn("pointer-events-none absolute -z-10 h-[420px] w-[420px] rounded-full bg-gold/15 blur-[120px]", reverse ? "-left-32 bottom-10" : "-right-32 bottom-10")} />
      <div className="container-luxe">
        <Reveal>
          <div className="relative">
            <Link href={`/category/${slug}`} aria-label={`Shop ${title}`} className="group relative block aspect-[4/3] overflow-hidden bg-sand sm:aspect-[16/8] lg:aspect-[21/8]">
              {image && <Image src={image} alt={`${title} collection`} fill sizes="(max-width: 1280px) 100vw, 1280px" className="object-cover transition-transform duration-[1600ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />}
              {video && (<video aria-hidden className="absolute inset-0 h-full w-full object-cover" src={video} poster={image ?? undefined} autoPlay muted loop playsInline preload="metadata" />)}
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-charcoal/25 to-transparent" />
            </Link>
            <div className={cn("relative z-10 -mt-14 mx-4 bg-white p-7 shadow-[0_30px_60px_-30px_rgba(60,45,15,0.45)] sm:mx-8 sm:-mt-20 sm:p-10 lg:absolute lg:bottom-10 lg:mx-0 lg:mt-0 lg:w-[440px]", reverse ? "lg:right-10" : "lg:left-10")}>
              <p className="inline-flex items-center gap-3 text-[11px] font-medium uppercase tracking-[0.38em] text-gold-dark">
                <span aria-hidden className="h-px w-8 bg-gold-dark/60" /> The Edit
              </p>
              <h2 className="mt-4 text-[32px] leading-[1.08] sm:text-[42px]">{title}</h2>
              {subtitle && <p className="mt-3 text-[15px] leading-relaxed text-charcoal/65">{subtitle}</p>}
              <Link href={`/category/${slug}`} className="group mt-6 inline-flex items-center gap-3 bg-charcoal px-7 py-3.5 text-[11px] font-medium uppercase tracking-[0.22em] text-ivory transition-all duration-500 hover:bg-gold-dark">
                Shop {title} <ArrowRight className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" aria-hidden />
              </Link>
            </div>
          </div>
        </Reveal>

        {products.length ? (
          <div className="mt-10 grid grid-cols-2 gap-3 sm:mt-14 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {products.slice(0, 4).map((p, i) => (
              <ShowcaseCard key={p.id} product={p} index={i} light />
            ))}
          </div>
        ) : (
          <ComingSoonPanel label={title} href={`/category/${slug}`} className="mt-10 bg-ivory" />
        )}
      </div>
    </section>
  );
}

/** Shop-by-budget tiles — a quick, intuitive way to browse. */
export function ShopByPrice({ title }: { title: string }) {
  const tiles = [
    { label: "Under", amount: 100, href: "/shop?maxPrice=100" },
    { label: "Under", amount: 200, href: "/shop?maxPrice=200" },
    { label: "Under", amount: 400, href: "/shop?maxPrice=400" },
    { label: "Luxe", amount: 400, href: "/shop?minPrice=400&sort=price_desc", plus: true },
  ];
  return (
    <section className="container-luxe py-14" aria-label={title}>
      <Reveal className="mb-8 text-center">
        <p className="eyebrow mb-3">Every budget</p>
        <h2 className="text-3xl sm:text-4xl">{title}</h2>
      </Reveal>
      <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
        {tiles.map((t, i) => (
          <Reveal key={t.href} delay={i * 0.06}>
            <Link
              href={t.href}
              className={cn(
                "group flex aspect-[5/3] flex-col items-center justify-center rounded-sm border text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-soft",
                i === 3 ? "border-charcoal bg-charcoal text-ivory" : "border-line bg-white",
              )}
            >
              <span className={cn("text-[11px] font-semibold uppercase tracking-[0.24em]", i === 3 ? "text-gold" : "text-muted")}>{t.label}</span>
              <span className="mt-1 font-serif text-3xl sm:text-4xl">
                PKR {t.amount}
                {t.plus ? "+" : ""}
              </span>
              <span className={cn("mt-2 inline-flex items-center gap-1 text-[12px] font-medium opacity-70 transition group-hover:gap-2 group-hover:opacity-100")}>
                Shop now <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </span>
            </Link>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

/** One brand: photo (uploaded brand image or a product photo), logo, or a lettered tile as fallback. */
export function BrandCard({ brand, sizes = "(max-width: 768px) 50vw, 25vw", priority = false }: { brand: BrandCardData; sizes?: string; priority?: boolean }) {
  return (
    <Link href={`/brands/${brand.slug}`} className="group block">
      <span className="relative block aspect-[4/5] overflow-hidden bg-charcoal">
        {brand.cover ? (
          <>
            <Image src={brand.cover} alt={`${brand.name} collection`} fill sizes={sizes} priority={priority} className="object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-ink/75 via-ink/5 to-transparent" aria-hidden />
          </>
        ) : brand.logo ? (
          <span className="absolute inset-0 flex items-center justify-center bg-white p-8">
            <Image src={brand.logo} alt={brand.name} width={220} height={110} className="max-h-24 w-auto object-contain" />
          </span>
        ) : (
          <span className="absolute inset-0 flex flex-col items-center justify-center gap-4" aria-hidden>
            <span className="font-serif text-[96px] leading-none text-gold/80 transition-transform duration-700 group-hover:scale-110">{brand.name.charAt(0)}</span>
            <span className="h-px w-10 bg-gold/50" />
          </span>
        )}
        {brand.cover && brand.logo && (
          <span className="absolute bottom-3 left-3 rounded-sm bg-white/95 px-3 py-2">
            <Image src={brand.logo} alt="" width={90} height={36} className="max-h-7 w-auto object-contain" />
          </span>
        )}
        {/* No logo uploaded: the brand name is written on the photo so every image shows its brand. */}
        {brand.cover && !brand.logo && (
          <span className="absolute inset-x-0 bottom-0 flex flex-col items-center px-3 pb-5 text-center text-ivory" aria-hidden>
            <span className="mb-2 h-px w-8 bg-gold" />
            <span className="font-serif text-[22px] leading-tight drop-shadow-[0_2px_8px_rgba(0,0,0,0.5)] sm:text-[28px]">
              <BrandName name={brand.name} noteClassName="text-[0.34em]" />
            </span>
          </span>
        )}
        <span className="absolute inset-x-0 bottom-0 h-0.5 origin-left scale-x-0 bg-gold transition-transform duration-500 group-hover:scale-x-100" aria-hidden />
      </span>
      <span className="mt-4 flex items-center justify-between gap-3">
        <span>
          {!(brand.cover && !brand.logo) && <span className="block font-serif text-[21px] leading-tight transition-colors group-hover:text-gold-dark"><BrandName name={brand.name} noteClassName="text-[0.35em]" /></span>}
          <span className={cn("block text-[11px] uppercase tracking-[0.2em] text-muted", !(brand.cover && !brand.logo) && "mt-1")}>{brand.count > 0 ? `${brand.count} ${brand.count === 1 ? "piece" : "pieces"}` : "Coming soon"}</span>
        </span>
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-line transition-colors group-hover:border-charcoal group-hover:bg-charcoal group-hover:text-ivory">
          <ArrowRight className="h-4 w-4" aria-hidden />
        </span>
      </span>
    </Link>
  );
}

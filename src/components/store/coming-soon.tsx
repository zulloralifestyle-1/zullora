"use client";

import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import { useStore } from "@/components/providers/store";
import { whatsappLink } from "@/lib/whatsapp";
import { WhatsAppIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";

/** Placeholder shown in a homepage product section until real products are added in Admin. */
export function ComingSoonPanel({ label, href, className }: { label: string; href: string; className?: string }) {
  const { settings } = useStore();
  return (
    <div className={cn("flex flex-col items-center justify-center border border-gold/40 bg-white/70 px-6 py-14 text-center", className)}>
      <Sparkles className="h-6 w-6 text-gold" aria-hidden />
      <p className="mt-4 font-serif text-[28px] leading-tight sm:text-[32px]">New pieces coming soon</p>
      <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-muted">
        We&rsquo;re adding our latest {label.toLowerCase()} now. Message us on WhatsApp to ask what&rsquo;s available today.
      </p>
      <div className="mt-7 flex flex-wrap items-center justify-center gap-4">
        <a href={whatsappLink(settings.whatsappNumber, `Hello ZULLORA, which ${label.toLowerCase()} do you have available?`)} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <WhatsAppIcon className="h-4 w-4" /> Ask on WhatsApp
        </a>
        <Link href={href} className="inline-flex items-center gap-1.5 border-b border-charcoal pb-0.5 text-[12px] font-medium uppercase tracking-[0.18em] transition-colors hover:border-gold hover:text-gold-dark">
          Browse <ArrowRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
      </div>
    </div>
  );
}

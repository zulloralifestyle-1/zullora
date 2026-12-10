import Link from "next/link";
import { cookies } from "next/headers";
import { CookieConsent } from "@/components/store/cookie-consent";
import { getSettings, publicSettings } from "@/lib/settings";
import { getCustomer } from "@/lib/auth/session";
import { getMenuCategories } from "@/lib/services/catalog";
import { getFooterPages } from "@/lib/services/content";
import { prisma } from "@/lib/db";
import { ToastProvider } from "@/components/providers/toast";
import { StoreProvider } from "@/components/providers/store";
import { Header } from "@/components/store/header";
import { Footer } from "@/components/store/footer";
import { FloatingActions } from "@/components/store/floating";
import { LazyCartDrawer } from "@/components/store/lazy-chrome";
import { BottomNav } from "@/components/store/bottom-nav";
import { NavTracker } from "@/components/ui/back-button";

export default async function StoreLayout({ children }: { children: React.ReactNode }) {
  const [settings, customer, categories, pages, brands, footerCategories] = await Promise.all([
    getSettings(),
    getCustomer(),
    getMenuCategories(),
    getFooterPages(),
    prisma.brand.findMany({ where: { isActive: true }, select: { name: true, slug: true }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    // Footer lists every main category, including ones hidden from the navigation bar.
    prisma.category.findMany({ where: { isActive: true, parentId: null }, select: { name: true, slug: true }, orderBy: { sortOrder: "asc" } }),
  ]);

  const saved = (await cookies()).get("mt_consent")?.value;
  const consent = saved === "all" || saved === "essential" ? saved : null;

  return (
    <ToastProvider>
      <StoreProvider settings={publicSettings(settings)} customer={customer ? { name: customer.name, email: customer.email } : null}>
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:bg-charcoal focus:px-4 focus:py-3 focus:text-ivory">
          Skip to content
        </a>
        {settings.announcementEnabled && settings.announcement && (
          <div className="bg-sand py-2 text-center text-[11px] leading-snug tracking-[0.02em] text-charcoal/80 lg:hidden">
            <div className="container-luxe">
              <Link href="/shipping-policy" className="hover:text-gold">
                {/* phones: first message only (e.g. the delivery note); desktop rotates all of them */}
                {settings.announcement.split(/\s+[·|•]\s+/)[0]}
              </Link>
            </div>
          </div>
        )}
        <NavTracker />
        <Header categories={categories} brands={brands} />
        <main id="main" className="min-h-[60vh]">
          {children}
        </main>
        <Footer settings={settings} categories={footerCategories} pages={pages} />
        <LazyCartDrawer />
        <FloatingActions />
        <BottomNav />
        <div className="h-16 lg:hidden" aria-hidden />
        <CookieConsent ga4Id={settings.analytics.ga4Id} gtmId={settings.analytics.gtmId} initialConsent={consent} />
      </StoreProvider>
    </ToastProvider>
  );
}

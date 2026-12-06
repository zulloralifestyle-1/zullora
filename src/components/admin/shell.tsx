"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import {
  BarChart3, Boxes, ChevronDown, ChevronsLeft, ChevronsRight, ExternalLink, FileText, FolderTree, Home, KeyRound, LayoutDashboard, LogOut, Mail, Menu,
  MessageSquareQuote, MoreHorizontal, Newspaper, Package, Settings, ShieldCheck, ShoppingCart, Tag, Tags, UserCog, Users, X,
} from "lucide-react";
import { api } from "@/lib/client-api";
import { cn } from "@/lib/utils";

type Item = { href: string; label: string; icon: typeof LayoutDashboard; perms: string[]; match?: string[] };

/** The nine main sections. An item shows when the user has ANY of its permissions. */
const MAIN: Item[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard, perms: ["dashboard.view"] },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart, perms: ["orders.read"] },
  { href: "/admin/products", label: "Products", icon: Package, perms: ["products.read"] },
  { href: "/admin/categories", label: "Categories", icon: FolderTree, perms: ["products.read"] },
  { href: "/admin/customers", label: "Customers", icon: Users, perms: ["customers.read"] },
  { href: "/admin/coupons", label: "Promo Codes", icon: Tag, perms: ["coupons.write"] },
  { href: "/admin/testimonials", label: "Reviews & Feedback", icon: MessageSquareQuote, perms: ["homepage.write", "reviews.write"], match: ["/admin/testimonials", "/admin/reviews"] },
  { href: "/admin/settings", label: "Settings", icon: Settings, perms: ["settings.write"] },
];

/** Every other existing admin page — kept, just tucked away to keep the menu short. */
const MORE: Item[] = [
  { href: "/admin/inventory", label: "Stock", icon: Boxes, perms: ["products.read"] },
  { href: "/admin/brands", label: "Brands", icon: Tags, perms: ["products.read"] },
  { href: "/admin/messages", label: "Messages", icon: Mail, perms: ["customers.read"] },
  { href: "/admin/homepage", label: "Homepage & banners", icon: Home, perms: ["homepage.write"] },
  { href: "/admin/pages", label: "Pages", icon: FileText, perms: ["content.write"] },
  { href: "/admin/blog", label: "Blog", icon: Newspaper, perms: ["content.write"] },
  { href: "/admin/reports", label: "Reports", icon: BarChart3, perms: ["reports.view"] },
  { href: "/admin/users", label: "Staff & roles", icon: UserCog, perms: ["users.manage"] },
  { href: "/admin/audit-log", label: "Activity log", icon: ShieldCheck, perms: ["audit.view"] },
];

const COLLAPSE_KEY = "mt-admin-sidebar-collapsed";
/** Remembers the desktop "collapsed" choice in localStorage (read without a hydration mismatch). */
const collapseListeners = new Set<() => void>();
const collapseStore = {
  subscribe(cb: () => void) {
    collapseListeners.add(cb);
    window.addEventListener("storage", cb);
    return () => {
      collapseListeners.delete(cb);
      window.removeEventListener("storage", cb);
    };
  },
  get: () => localStorage.getItem(COLLAPSE_KEY) === "1",
  set(v: boolean) {
    localStorage.setItem(COLLAPSE_KEY, v ? "1" : "0");
    collapseListeners.forEach((l) => l());
  },
};

export function AdminShell({ user, children }: { user: { name: string; email: string; role: string; permissions: string[] }; children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false); // mobile drawer
  const collapsed = useSyncExternalStore(collapseStore.subscribe, collapseStore.get, () => false); // desktop icons-only
  const allowed = (i: Item) => i.perms.some((p) => user.permissions.includes(p));
  const main = MAIN.filter(allowed).map((i) => (i.href === "/admin/testimonials" && !user.permissions.includes("homepage.write") ? { ...i, href: "/admin/reviews" } : i));
  const more = MORE.filter(allowed);
  const isActive = (i: Item) => (i.href === "/admin" ? pathname === "/admin" : (i.match ?? [i.href]).some((m) => pathname.startsWith(m)));
  const [moreOpen, setMoreOpen] = useState(() => more.some(isActive));

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);
  const toggleCollapsed = () => collapseStore.set(!collapsed);
  const signOut = async () => {
    await api("/api/admin/auth/logout", { method: "POST" }).catch(() => {});
    router.replace("/admin/login");
    router.refresh();
  };

  const link = (i: Item, compact: boolean) => {
    const active = isActive(i);
    const Icon = i.icon;
    return (
      <li key={i.href}>
        <Link
          href={i.href}
          onClick={() => setOpen(false)}
          aria-current={active ? "page" : undefined}
          title={compact ? i.label : undefined}
          className={cn(
            "group flex items-center gap-3 rounded-lg px-3 py-2 text-[14px] font-medium transition",
            compact && "justify-center px-0",
            active ? "bg-primary-soft text-primary" : "text-[#3d4359] hover:bg-sand hover:text-navy",
          )}
        >
          <Icon className={cn("h-[18px] w-[18px] shrink-0", active ? "text-primary" : "text-[#7b8094] group-hover:text-navy")} aria-hidden />
          {!compact && <span className="truncate">{i.label}</span>}
          {compact && <span className="sr-only">{i.label}</span>}
        </Link>
      </li>
    );
  };

  const sidebar = (compact: boolean, mobile = false) => (
    <div className="flex h-full flex-col border-r border-line bg-white">
      <div className={cn("flex h-16 shrink-0 items-center border-b border-line", compact ? "justify-center px-2" : "justify-between px-5")}>
        <Link href="/admin" className="flex items-center gap-2.5" aria-label="Zullora admin — dashboard">
          {compact ? (
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-navy text-[13px] font-bold text-white">Z</span>
          ) : (
            <span className="leading-none">
              <Image src="/brand/zullora-logo-cutout.webp" alt="ZULLORA" width={1260} height={590} className="h-auto w-[104px] rounded" priority />
              <span className="mt-1 block text-[10px] font-semibold uppercase tracking-[0.22em] text-primary">Admin</span>
            </span>
          )}
        </Link>
        {mobile && (
          <button type="button" className="rounded-lg p-2 text-muted hover:bg-sand" onClick={() => setOpen(false)} aria-label="Close menu">
            <X className="h-5 w-5" />
          </button>
        )}
      </div>
      <nav aria-label="Admin" className="flex-1 overflow-y-auto px-3 py-4">
        <ul className="space-y-0.5">{main.map((i) => link(i, compact))}</ul>
        {more.length > 0 && (
          <div className="mt-4 border-t border-line pt-3">
            {compact ? (
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                title={moreOpen ? "Hide more pages" : "More pages"}
                className={cn("flex w-full justify-center rounded-lg py-2 transition hover:bg-sand", moreOpen ? "text-primary" : "text-[#7b8094] hover:text-navy")}
              >
                <MoreHorizontal className="h-[18px] w-[18px]" aria-hidden />
                <span className="sr-only">More pages</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMoreOpen((v) => !v)}
                aria-expanded={moreOpen}
                className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-muted hover:text-navy"
              >
                More <ChevronDown className={cn("h-4 w-4 transition-transform", moreOpen && "rotate-180")} aria-hidden />
              </button>
            )}
            {moreOpen && <ul className="mt-1 space-y-0.5">{more.map((i) => link(i, compact))}</ul>}
          </div>
        )}
      </nav>
      <div className={cn("shrink-0 border-t border-line p-3", compact && "px-2")}>
        <div className={cn("flex items-center gap-2", compact && "flex-col")}>
          {!compact && (
            <>
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary-soft text-[13px] font-semibold text-primary" aria-hidden>
                {user.name.charAt(0).toUpperCase()}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-[13px] font-medium">{user.name}</span>
                <span className="block truncate text-[12px] text-muted">{user.role}</span>
              </span>
            </>
          )}
          <div className={cn("flex shrink-0 gap-0.5", compact && "flex-col")}>
            <a href="/" target="_blank" rel="noopener" title="View store" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-sand hover:text-navy">
              <ExternalLink className="h-4 w-4" aria-hidden /><span className="sr-only">View store</span>
            </a>
            <Link href="/admin/change-password" title="Change password" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-sand hover:text-navy">
              <KeyRound className="h-4 w-4" aria-hidden /><span className="sr-only">Change password</span>
            </Link>
            <button type="button" onClick={signOut} title="Sign out" className="flex h-8 w-8 items-center justify-center rounded-lg text-muted transition hover:bg-sand hover:text-navy hover:!text-danger">
              <LogOut className="h-4 w-4" aria-hidden /><span className="sr-only">Sign out</span>
            </button>
          </div>
        </div>
        {!mobile && (
          <button
            type="button"
            onClick={toggleCollapsed}
            className={cn("mt-2 hidden w-full items-center gap-2 rounded-lg px-2 py-1.5 text-[12.5px] text-muted hover:bg-sand hover:text-navy lg:flex", compact && "justify-center")}
            aria-label={compact ? "Expand sidebar" : "Collapse sidebar"}
          >
            {compact ? <ChevronsRight className="h-4 w-4" aria-hidden /> : <><ChevronsLeft className="h-4 w-4" aria-hidden /> Collapse</>}
          </button>
        )}
      </div>
    </div>
  );

  return (
    <div className={cn("min-h-screen lg:grid", collapsed ? "lg:grid-cols-[72px_1fr]" : "lg:grid-cols-[248px_1fr]")}>
      <aside className="sticky top-0 hidden h-screen lg:block">{sidebar(collapsed)}</aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Admin menu">
          <div className="absolute inset-0 bg-navy/40" onClick={() => setOpen(false)} aria-hidden />
          <div className="absolute inset-y-0 left-0 w-[280px] max-w-[85vw] shadow-xl">{sidebar(false, true)}</div>
        </div>
      )}
      <div className="min-w-0">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/95 px-4 backdrop-blur lg:hidden">
          <button type="button" onClick={() => setOpen(true)} className="-ml-1 rounded-lg p-2 hover:bg-sand" aria-label="Open menu" aria-expanded={open}>
            <Menu className="h-5 w-5" />
          </button>
          <Image src="/brand/zullora-logo-cutout.webp" alt="ZULLORA admin" width={1260} height={590} className="h-auto w-[84px] rounded" />
          <a href="/" target="_blank" rel="noopener" className="ml-auto flex items-center gap-1 rounded-lg px-2 py-1.5 text-[12.5px] text-muted hover:bg-sand">
            <ExternalLink className="h-4 w-4" aria-hidden /> Store
          </a>
        </header>
        <main className="mx-auto max-w-[1360px] px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}

import Link from "next/link";
import { ChevronLeft, ChevronRight, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { ADMIN_ORDER_STATUS_LABELS, PAYMENT_STATUS_LABELS, type OrderStatusValue } from "@/lib/constants";

/* Admin design system — simple, consistent building blocks shared by every admin page.
   Colours come from the .admin-ui scope (navy text, purple primary, light-grey surfaces). */

export function PageHeader({ title, description, actions, back }: { title: string; description?: string; actions?: React.ReactNode; back?: { href: string; label: string } }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0 flex-1">
        {back && (
          <Link href={back.href} className="mb-2 inline-flex items-center gap-1 text-[13px] font-medium text-muted hover:text-primary">
            <ChevronLeft className="h-4 w-4" aria-hidden /> {back.label}
          </Link>
        )}
        <h1 className="text-[22px] font-semibold leading-tight tracking-[-0.01em] text-navy sm:text-[24px]">{title}</h1>
        {description && <p className="mt-1 text-[14px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap gap-2 sm:justify-end">{actions}</div>}
    </div>
  );
}

export function Card({ title, children, className, actions, description, id }: { title?: string; children: React.ReactNode; className?: string; actions?: React.ReactNode; description?: string; id?: string }) {
  return (
    <section id={id} className={cn("scroll-mt-24 rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(5,10,36,0.04)]", className)} aria-label={title}>
      {title && (
        <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3.5">
          <div className="min-w-0">
            <h2 className="text-[15px] font-semibold text-navy">{title}</h2>
            {description && <p className="mt-0.5 text-[12.5px] text-muted">{description}</p>}
          </div>
          {actions}
        </div>
      )}
      <div className="p-5">{children}</div>
    </section>
  );
}

export function StatTile({ label, value, hint, tone }: { label: string; value: string | number; hint?: string; tone?: "warning" | "danger" | "success" }) {
  return (
    <div className="rounded-xl border border-line bg-white p-5 shadow-[0_1px_2px_rgba(5,10,36,0.04)]">
      <p className="text-[13px] font-medium text-muted">{label}</p>
      <p className={cn("mt-1.5 text-[26px] font-semibold tabular-nums leading-tight text-navy", tone === "warning" && "text-warning", tone === "danger" && "text-danger", tone === "success" && "text-success")}>{value}</p>
      {hint && <p className="mt-1 text-[12px] text-muted">{hint}</p>}
    </div>
  );
}

const STATUS_TONE: Record<string, string> = {
  PENDING: "bg-[#fff4e0] text-[#8a5a00]",
  CONFIRMED: "bg-[#ece4ff] text-[#5a1ec4]",
  PROCESSING: "bg-[#e6efff] text-[#1d4f91]",
  PACKED: "bg-[#e6efff] text-[#1d4f91]",
  SHIPPED: "bg-[#e3f4fb] text-[#0b5c7a]",
  OUT_FOR_DELIVERY: "bg-[#e3f4fb] text-[#0b5c7a]",
  DELIVERED: "bg-[#e5f5ec] text-[#1d6b3a]",
  CANCELLED: "bg-[#fdeaea] text-[#a32020]",
  REFUNDED: "bg-[#f0f1f5] text-[#4a4f63]",
  PAID: "bg-[#e5f5ec] text-[#1d6b3a]",
  UNPAID: "bg-[#fff4e0] text-[#8a5a00]",
  FAILED: "bg-[#fdeaea] text-[#a32020]",
  ACTIVE: "bg-[#e5f5ec] text-[#1d6b3a]",
  INACTIVE: "bg-[#f0f1f5] text-[#4a4f63]",
  DRAFT: "bg-[#fff4e0] text-[#8a5a00]",
  APPROVED: "bg-[#e5f5ec] text-[#1d6b3a]",
  REJECTED: "bg-[#fdeaea] text-[#a32020]",
  PUBLISHED: "bg-[#e5f5ec] text-[#1d6b3a]",
  BOOKED: "bg-[#ece4ff] text-[#5a1ec4]",
  REQUESTING: "bg-[#fff4e0] text-[#8a5a00]",
  UNCERTAIN: "bg-[#fff4e0] text-[#8a5a00]",
};

/** Wording shared by every admin page. */
const EXTRA_LABELS: Record<string, string> = { ACTIVE: "Live", INACTIVE: "Hidden" };

export function StatusBadge({ status, label: override }: { status: string; label?: string }) {
  const label = override ?? ADMIN_ORDER_STATUS_LABELS[status as OrderStatusValue] ?? PAYMENT_STATUS_LABELS[status] ?? EXTRA_LABELS[status] ?? status.charAt(0) + status.slice(1).toLowerCase().replace(/_/g, " ");
  return <span className={cn("inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11.5px] font-medium", STATUS_TONE[status] ?? "bg-sand text-charcoal")}>{label}</span>;
}

/** Scrolls horizontally on small screens so tables stay usable; the first column stays readable. */
export function Table({ headers, children, empty, emptyText, desktopOnly, compact }: { headers: (string | { label: string; className?: string })[]; children: React.ReactNode; empty?: boolean; emptyText?: string; desktopOnly?: boolean; compact?: boolean }) {
  return (
    <div className={cn("overflow-x-auto rounded-xl border border-line bg-white shadow-[0_1px_2px_rgba(5,10,36,0.04)]", desktopOnly && "hidden md:block")}>
      <table className={cn("w-full text-left text-[13.5px] [&_tbody_tr:hover]:bg-sand/60 [&_tbody_tr]:transition-colors", compact ? "min-w-0" : "min-w-[680px]")}>
        <thead className="border-b border-line bg-sand text-[12px] font-medium text-muted">
          <tr>
            {headers.map((h, i) => {
              const label = typeof h === "string" ? h : h.label;
              return (
                <th key={i} scope="col" className={cn("whitespace-nowrap px-4 py-3 font-medium", typeof h !== "string" && h.className)}>
                  {label}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">{children}</tbody>
      </table>
      {empty && <p className="px-4 py-12 text-center text-[14px] text-muted">{emptyText ?? "Nothing here yet."}</p>}
    </div>
  );
}

/** Phone layout for list pages: one card per row (shown below 768px, where the matching <Table desktopOnly> is hidden). */
export function MobileCards({ children, empty, emptyText }: { children: React.ReactNode; empty?: boolean; emptyText?: string }) {
  return (
    <div className="space-y-3 md:hidden">
      {children}
      {empty && <p className="rounded-xl border border-line bg-white px-4 py-10 text-center text-[14px] text-muted">{emptyText ?? "Nothing here yet."}</p>}
    </div>
  );
}

export function MobileCard({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("rounded-xl border border-line bg-white p-4 shadow-[0_1px_2px_rgba(5,10,36,0.04)]", className)}>{children}</div>;
}

/** Pill filter tabs (status filters). Wrap on wider screens, scroll sideways on phones. */
export function PillTabs({ items, label }: { items: { href: string; label: string; count?: number; active: boolean }[]; label: string }) {
  return (
    <nav className="-mx-4 mb-4 flex gap-1.5 overflow-x-auto px-4 pb-1 text-[13px] [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 [&::-webkit-scrollbar]:hidden" aria-label={label}>
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={cn("shrink-0 whitespace-nowrap rounded-full border px-3.5 py-1.5 font-medium transition", t.active ? "border-primary bg-primary text-white" : "border-line bg-white text-navy hover:border-primary hover:text-primary")}
        >
          {t.label}
          {t.count !== undefined && <span className={cn("ml-1 tabular-nums", t.active ? "text-white/80" : "text-muted")}>{t.count}</span>}
        </Link>
      ))}
    </nav>
  );
}

/** Underlined section tabs (e.g. Reviews & Feedback). */
export function Tabs({ items }: { items: { href: string; label: string; active: boolean; count?: number }[] }) {
  return (
    <nav className="-mt-2 mb-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-line [scrollbar-width:none] [&::-webkit-scrollbar]:hidden" aria-label="Sections">
      {items.map((t) => (
        <Link
          key={t.href}
          href={t.href}
          aria-current={t.active ? "page" : undefined}
          className={cn("-mb-px whitespace-nowrap border-b-2 px-3 py-2.5 text-[14px] font-medium transition", t.active ? "border-primary text-primary" : "border-transparent text-muted hover:text-navy")}
        >
          {t.label}
          {t.count ? <span className="ml-1.5 rounded-full bg-primary-soft px-1.5 py-0.5 text-[11px] text-primary">{t.count}</span> : null}
        </Link>
      ))}
    </nav>
  );
}

export function AdminPagination({ basePath, params, page, totalPages }: { basePath: string; params: Record<string, string | undefined>; page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const href = (p: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) if (v && k !== "page") sp.set(k, v);
    if (p > 1) sp.set("page", String(p));
    const qs = sp.toString();
    return qs ? `${basePath}?${qs}` : basePath;
  };
  return (
    <nav className="mt-5 flex items-center justify-between text-[13px]" aria-label="Pagination">
      <span className="text-muted">
        Page {page} of {totalPages}
      </span>
      <div className="flex gap-2">
        {page > 1 && (
          <Link href={href(page - 1)} className={adminBtnOutline}>
            <ChevronLeft className="h-4 w-4" aria-hidden /> Previous
          </Link>
        )}
        {page < totalPages && (
          <Link href={href(page + 1)} className={adminBtnOutline}>
            Next <ChevronRight className="h-4 w-4" aria-hidden />
          </Link>
        )}
      </div>
    </nav>
  );
}

export function NoAccess() {
  return (
    <div className="flex flex-col items-center py-24 text-center">
      <ShieldAlert className="h-10 w-10 text-primary" aria-hidden />
      <h1 className="mt-4 text-xl font-semibold">No access</h1>
      <p className="mt-2 text-muted">Your role does not include permission for this section. Ask a Super Admin if you need access.</p>
    </div>
  );
}

export const adminBtn =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-primary px-4 py-2.5 text-[13.5px] font-medium text-white shadow-sm transition hover:bg-primary-dark disabled:cursor-not-allowed disabled:opacity-50";
export const adminBtnOutline =
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg border border-line bg-white px-4 py-2.5 text-[13.5px] font-medium text-navy transition hover:border-primary hover:text-primary disabled:cursor-not-allowed disabled:opacity-50";
export const adminInput =
  "w-full rounded-lg border border-line bg-white px-3 py-2.5 text-[14px] text-navy placeholder:text-muted/70 transition focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15";

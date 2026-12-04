import Link from "next/link";
import path from "node:path";
import { AlertTriangle, ArrowRight, ExternalLink, Plus } from "lucide-react";
import { pageAdmin } from "@/lib/admin-page";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { prisma } from "@/lib/db";
import { formatAED } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { ORDER_STATUSES, ADMIN_ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, type OrderStatusValue } from "@/lib/constants";
import { emailConfigured } from "@/lib/email/mailer";
import { stripeConfigured } from "@/lib/payments/stripe";
import { getSettings } from "@/lib/settings";
import { adminBtn, adminBtnOutline, Card, MobileCard, MobileCards, NoAccess, PageHeader, StatTile, StatusBadge, Table } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

/** Bar colour per status in the overview (matches the status badges). */
const BAR: Partial<Record<OrderStatusValue, string>> = {
  PENDING: "bg-[#f0b44c]",
  CONFIRMED: "bg-primary",
  PROCESSING: "bg-[#3b82f6]",
  PACKED: "bg-[#3b82f6]",
  SHIPPED: "bg-[#0ea5c6]",
  OUT_FOR_DELIVERY: "bg-[#0ea5c6]",
  DELIVERED: "bg-[#22a05a]",
  CANCELLED: "bg-[#d64545]",
  REFUNDED: "bg-[#9aa0b4]",
};

/** Everything here is read live from the database — no sample or estimated numbers. */
export default async function Dashboard() {
  const admin = await pageAdmin(PERMISSIONS.DASHBOARD_VIEW);
  if (!admin) return <NoAccess />;
  const can = (p: string) => admin.permissions.includes(p);
  const [byStatus, totalProducts, liveProducts, recent, activity, settings, demoCount, pendingFeedback, pendingReviews, unread] = await Promise.all([
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
    prisma.product.count(),
    prisma.product.count({ where: { status: "ACTIVE" } }),
    prisma.order.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, orderNumber: true, fullName: true, total: true, status: true, paymentMethod: true, createdAt: true } }),
    prisma.orderStatusHistory.findMany({ orderBy: { createdAt: "desc" }, take: 8, select: { id: true, status: true, note: true, createdAt: true, order: { select: { id: true, orderNumber: true, fullName: true } } } }),
    getSettings(),
    prisma.product.count({ where: { isDemo: true, status: "ACTIVE" } }),
    prisma.testimonial.count({ where: { status: "PENDING" } }),
    prisma.review.count({ where: { status: "PENDING" } }),
    prisma.contactMessage.count({ where: { isRead: false } }),
  ]);
  const count = (s: OrderStatusValue) => byStatus.find((b) => b.status === s)?._count._all ?? 0;
  const totalOrders = byStatus.reduce((n, b) => n + b._count._all, 0);
  const maxCount = Math.max(1, ...ORDER_STATUSES.map(count));

  const setup: string[] = [];
  if (process.env.NODE_ENV === "production" && !path.isAbsolute(process.env.UPLOAD_DIR || ""))
    setup.push("UPLOAD_DIR is not an absolute folder outside the app — uploaded product photos may disappear on the next deploy (see HOSTINGER_DEPLOYMENT.md).");
  if (!emailConfigured()) setup.push("Email (SMTP) is not configured — account verification and password-reset emails will only be logged.");
  if (!stripeConfigured()) setup.push("Stripe is not configured — online card payment is hidden at checkout.");
  if (demoCount > 0) setup.push(`${demoCount} demonstration products are live — replace them with real products before launch.`);
  if (!settings.analytics.ga4Id && !settings.analytics.gtmId) setup.push("Google Analytics / Tag Manager ID is not set (Settings → Analytics).");
  const attention = [
    pendingFeedback + pendingReviews > 0 && can(PERMISSIONS.HOMEPAGE_WRITE) && { href: "/admin/testimonials?tab=pending", text: `${pendingFeedback + pendingReviews} review${pendingFeedback + pendingReviews === 1 ? "" : "s"} waiting for approval` },
    unread > 0 && can(PERMISSIONS.CUSTOMERS_READ) && { href: "/admin/messages", text: `${unread} unread message${unread === 1 ? "" : "s"}` },
  ].filter(Boolean) as { href: string; text: string }[];

  return (
    <div>
      <PageHeader
        title={`Welcome back, ${admin.name.split(" ")[0]}`}
        description="Here is what is happening in your store."
        actions={
          <>
            <a href="/" target="_blank" rel="noopener" className={adminBtnOutline}><ExternalLink className="h-4 w-4" aria-hidden /> View store</a>
            {can(PERMISSIONS.PRODUCTS_WRITE) && <Link href="/admin/products/new" className={adminBtn}><Plus className="h-4 w-4" aria-hidden /> Add product</Link>}
          </>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Link href="/admin/orders" className="rounded-xl transition hover:ring-2 hover:ring-primary/20"><StatTile label="Total orders" value={totalOrders} hint="All time" /></Link>
        <Link href="/admin/orders?status=PENDING" className="rounded-xl transition hover:ring-2 hover:ring-primary/20"><StatTile label="Pending orders" value={count("PENDING")} hint="Waiting for confirmation" tone={count("PENDING") ? "warning" : undefined} /></Link>
        <Link href="/admin/orders?status=CONFIRMED" className="rounded-xl transition hover:ring-2 hover:ring-primary/20"><StatTile label="Confirmed orders" value={count("CONFIRMED")} hint="Ready to prepare & ship" /></Link>
        <Link href="/admin/products" className="rounded-xl transition hover:ring-2 hover:ring-primary/20"><StatTile label="Total products" value={totalProducts} hint={`${liveProducts} live on the store`} /></Link>
      </div>

      {(attention.length > 0 || (setup.length > 0 && can(PERMISSIONS.SETTINGS_WRITE))) && (
        <div className="mt-5 space-y-3">
          {attention.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {attention.map((a) => (
                <Link key={a.href} href={a.href} className="inline-flex items-center gap-1.5 rounded-full border border-primary/20 bg-primary-soft px-3 py-1.5 text-[13px] font-medium text-primary hover:border-primary">
                  {a.text} <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </Link>
              ))}
            </div>
          )}
          {setup.length > 0 && can(PERMISSIONS.SETTINGS_WRITE) && (
            <details className="rounded-xl border border-[#f1d9a6] bg-[#fffaf0] px-4 py-3 text-[13px]">
              <summary className="flex cursor-pointer list-none items-center gap-2 font-medium text-warning [&::-webkit-details-marker]:hidden">
                <AlertTriangle className="h-4 w-4" aria-hidden /> Launch checklist · {setup.length} item{setup.length === 1 ? "" : "s"} to finish
              </summary>
              <ul className="mt-2 list-disc space-y-1 pl-6 text-[#5a4a1e]">{setup.map((t) => <li key={t}>{t}</li>)}</ul>
            </details>
          )}
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <Card className="min-w-0" title="Recent orders" actions={<Link href="/admin/orders" className="text-[13px] font-medium text-primary hover:underline">View all</Link>}>
          <div className="-m-5 hidden md:block [&>div]:rounded-none [&>div]:border-0 [&>div]:shadow-none">
            <Table compact headers={["Order", "Customer", "Total", "Status", { label: "", className: "w-10" }]} empty={!recent.length} emptyText="No orders yet.">
              {recent.map((o) => (
                <tr key={o.id}>
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-navy hover:text-primary">{o.orderNumber}</Link>
                    <p className="whitespace-nowrap text-[12px] text-muted">{formatDateTime(o.createdAt)}</p>
                  </td>
                  <td className="px-4 py-3">{o.fullName}<p className="text-[12px] text-muted">{PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</p></td>
                  <td className="whitespace-nowrap px-4 py-3 tabular-nums">{formatAED(o.total)}</td>
                  <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
                  <td className="px-4 py-3"><Link href={`/admin/orders/${o.id}`} aria-label={`View order ${o.orderNumber}`} className="text-muted hover:text-primary"><ArrowRight className="h-4 w-4" /></Link></td>
                </tr>
              ))}
            </Table>
          </div>
          <div className="md:hidden">
            <MobileCards empty={!recent.length} emptyText="No orders yet.">
              {recent.map((o) => (
                <Link key={o.id} href={`/admin/orders/${o.id}`} className="block">
                  <MobileCard className="shadow-none">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium text-navy">{o.orderNumber}</p>
                        <p className="truncate text-[13px] text-muted">{o.fullName}</p>
                      </div>
                      <StatusBadge status={o.status} />
                    </div>
                    <div className="mt-2 flex items-center justify-between text-[13px]">
                      <span className="text-muted">{formatDateTime(o.createdAt)}</span>
                      <span className="font-medium tabular-nums">{formatAED(o.total)}</span>
                    </div>
                  </MobileCard>
                </Link>
              ))}
            </MobileCards>
          </div>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card title="Order status overview">
            {totalOrders === 0 ? (
              <p className="text-[13px] text-muted">No orders yet.</p>
            ) : (
              <ul className="space-y-2.5">
                {ORDER_STATUSES.map((s) => (
                  <li key={s}>
                    <Link href={`/admin/orders?status=${s}`} className="group block">
                      <div className="flex items-center justify-between text-[13px]">
                        <span className="text-navy group-hover:text-primary">{ADMIN_ORDER_STATUS_LABELS[s]}</span>
                        <span className="tabular-nums text-muted">{count(s)}</span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-sand">
                        <div className={`h-full rounded-full ${BAR[s] ?? "bg-primary"}`} style={{ width: `${(count(s) / maxCount) * 100}%` }} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Recent activity">
            {activity.length === 0 ? (
              <p className="text-[13px] text-muted">No activity yet.</p>
            ) : (
              <ol className="space-y-3.5">
                {activity.map((a) => (
                  <li key={a.id} className="flex gap-3 text-[13px]">
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary" aria-hidden />
                    <div className="min-w-0">
                      <p>
                        <Link href={`/admin/orders/${a.order.id}`} className="font-medium text-navy hover:text-primary">{a.order.orderNumber}</Link>
                        <span className="text-muted"> — </span>
                        {a.status === "PENDING" ? "New order placed" : `Marked ${ADMIN_ORDER_STATUS_LABELS[a.status as OrderStatusValue]?.toLowerCase() ?? a.status}`}
                      </p>
                      {a.note && <p className="truncate text-[12px] text-muted">{a.note}</p>}
                      <p className="text-[12px] text-muted">{a.order.fullName} · {formatDateTime(a.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}

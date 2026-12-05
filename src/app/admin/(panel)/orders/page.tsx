import Link from "next/link";
import type { Prisma } from "@/generated/prisma/client";
import { ArrowRight, Download, Search, SlidersHorizontal } from "lucide-react";
import { pageAdmin, type SP } from "@/lib/admin-page";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { prisma } from "@/lib/db";
import { adminOrderWhere } from "@/lib/services/admin-orders";
import { formatPKR } from "@/lib/money";
import { formatDateTime } from "@/lib/utils";
import { EMIRATES, ORDER_STATUSES, ADMIN_ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS } from "@/lib/constants";
import { AdminPagination, adminBtn, adminBtnOutline, adminInput, MobileCard, MobileCards, NoAccess, PageHeader, PillTabs, StatusBadge, Table } from "@/components/admin/ui";

export const metadata = { title: "Orders" };

const SORTS: Record<string, { label: string; orderBy: Prisma.OrderOrderByWithRelationInput }> = {
  newest: { label: "Newest first", orderBy: { createdAt: "desc" } },
  oldest: { label: "Oldest first", orderBy: { createdAt: "asc" } },
  total_desc: { label: "Highest total", orderBy: { total: "desc" } },
  total_asc: { label: "Lowest total", orderBy: { total: "asc" } },
};
const MORE_KEYS = ["payment", "paymentStatus", "emirate", "from", "to"] as const;

export default async function OrdersPage({ searchParams }: { searchParams: SP }) {
  const admin = await pageAdmin(PERMISSIONS.ORDERS_READ);
  if (!admin) return <NoAccess />;
  const sp = await searchParams;
  const sort = typeof sp.sort === "string" && sp.sort in SORTS ? sp.sort : "newest";
  const qs = new URLSearchParams(Object.entries(sp).filter(([k, v]) => v && k !== "sort") as [string, string][]);
  const where = adminOrderWhere(qs);
  const page = Math.max(1, Number(sp.page) || 1);
  const [total, orders, counts] = await Promise.all([
    prisma.order.count({ where }),
    prisma.order.findMany({ where, orderBy: [SORTS[sort].orderBy, { id: "desc" }], skip: (page - 1) * 25, take: 25 }),
    prisma.order.groupBy({ by: ["status"], _count: { _all: true } }),
  ]);
  const count = (s: string) => counts.find((c) => c.status === s)?._count._all ?? 0;
  const all = counts.reduce((n, c) => n + c._count._all, 0);
  qs.delete("page");
  const moreActive = MORE_KEYS.filter((k) => sp[k]).length;
  const filtered = Boolean(sp.q) || moreActive > 0;
  const tabHref = (status?: string) => {
    const p = new URLSearchParams(qs);
    p.delete("status");
    if (status) p.set("status", status);
    if (sort !== "newest") p.set("sort", sort);
    const s = p.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };
  const empty = filtered || sp.status ? "No orders match these filters." : "No orders yet.";

  return (
    <div>
      <PageHeader
        title="Orders"
        description={`${total} ${total === 1 ? "order" : "orders"}${sp.status || filtered ? " match your filters" : ""}`}
        actions={<a href={`/api/admin/orders/export?${qs}`} className={adminBtnOutline}><Download className="h-4 w-4" aria-hidden /> Export CSV</a>}
      />

      <PillTabs
        label="Filter by status"
        items={[{ href: tabHref(), label: "All", count: all, active: !sp.status }, ...ORDER_STATUSES.map((s) => ({ href: tabHref(s), label: ADMIN_ORDER_STATUS_LABELS[s], count: count(s), active: sp.status === s }))]}
      />

      <form className="mb-5 rounded-xl border border-line bg-white p-3 shadow-[0_1px_2px_rgba(5,10,36,0.04)]" role="search">
        {sp.status && <input type="hidden" name="status" value={sp.status} />}
        <div className="flex flex-col gap-2 sm:flex-row">
          <label className="relative min-w-0 flex-1">
            <span className="sr-only">Search orders</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden />
            <input name="q" defaultValue={sp.q} placeholder="Search order #, name, email or phone" className={`${adminInput} pl-9`} />
          </label>
          <div className="flex gap-2">
            <select name="sort" defaultValue={sort} className={`${adminInput} min-w-0 flex-1 sm:w-44 sm:flex-none`} aria-label="Sort orders">
              {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
            </select>
            <button className={adminBtn}>Apply</button>
          </div>
        </div>
        <details className="group mt-2" open={moreActive > 0}>
          <summary className="inline-flex cursor-pointer list-none items-center gap-1.5 rounded-lg px-1 py-1 text-[13px] font-medium text-primary hover:underline [&::-webkit-details-marker]:hidden">
            <SlidersHorizontal className="h-4 w-4" aria-hidden /> More filters{moreActive ? ` (${moreActive})` : ""}
          </summary>
          <div className="mt-2 grid gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <select name="payment" defaultValue={sp.payment ?? ""} className={adminInput} aria-label="Payment method">
              <option value="">All payment methods</option>
              {Object.entries(PAYMENT_METHOD_LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
            </select>
            <select name="paymentStatus" defaultValue={sp.paymentStatus ?? ""} className={adminInput} aria-label="Payment status">
              <option value="">Any payment status</option>
              {["UNPAID", "PENDING", "PAID", "FAILED", "REFUNDED", "CANCELLED"].map((s) => <option key={s} value={s}>{s.charAt(0) + s.slice(1).toLowerCase()}</option>)}
            </select>
            <select name="emirate" defaultValue={sp.emirate ?? ""} className={adminInput} aria-label="Emirate">
              <option value="">All provinces</option>
              {EMIRATES.map((e) => <option key={e.value} value={e.value}>{e.label}</option>)}
            </select>
            <label className="block">
              <span className="mb-1 block text-[12px] text-muted">From date</span>
              <input type="date" name="from" defaultValue={sp.from} className={adminInput} />
            </label>
            <label className="block">
              <span className="mb-1 block text-[12px] text-muted">To date</span>
              <input type="date" name="to" defaultValue={sp.to} className={adminInput} />
            </label>
          </div>
        </details>
        {filtered && (
          <p className="mt-2 text-[12.5px]">
            <Link href={sp.status ? `/admin/orders?status=${sp.status}` : "/admin/orders"} className="font-medium text-primary hover:underline">Clear filters</Link>
          </p>
        )}
      </form>

      <Table desktopOnly headers={["Order", "Customer", { label: "Total", className: "text-right" }, "Payment", "Date", "Status", { label: "", className: "w-20" }]} empty={!orders.length} emptyText={empty}>
        {orders.map((o) => (
          <tr key={o.id}>
            <td className="whitespace-nowrap px-4 py-3">
              <Link href={`/admin/orders/${o.id}`} className="font-medium text-navy hover:text-primary">{o.orderNumber}</Link>
            </td>
            <td className="px-4 py-3">
              <span className="block max-w-[200px] truncate">{o.fullName}</span>
              <span className="text-[12px] text-muted">{o.phone}</span>
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-right font-medium tabular-nums">{formatPKR(o.total)}</td>
            <td className="px-4 py-3">
              <span className="block whitespace-nowrap text-[13px]">{PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</span>
              <StatusBadge status={o.paymentStatus} />
            </td>
            <td className="whitespace-nowrap px-4 py-3 text-[13px] text-muted">{formatDateTime(o.createdAt)}</td>
            <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
            <td className="px-4 py-3 text-right">
              <Link href={`/admin/orders/${o.id}`} className="inline-flex items-center gap-1 text-[13px] font-medium text-primary hover:underline">
                View <ArrowRight className="h-3.5 w-3.5" aria-hidden />
              </Link>
            </td>
          </tr>
        ))}
      </Table>

      <MobileCards empty={!orders.length} emptyText={empty}>
        {orders.map((o) => (
          <MobileCard key={o.id}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-semibold text-navy">{o.orderNumber}</p>
                <p className="truncate text-[13px]">{o.fullName}</p>
                <p className="text-[12px] text-muted">{formatDateTime(o.createdAt)}</p>
              </div>
              <StatusBadge status={o.status} />
            </div>
            <div className="mt-3 flex items-center justify-between gap-2 border-t border-line pt-3 text-[13px]">
              <span className="min-w-0">
                <span className="block truncate text-muted">{PAYMENT_METHOD_LABELS[o.paymentMethod] ?? o.paymentMethod}</span>
                <StatusBadge status={o.paymentStatus} />
              </span>
              <span className="text-[16px] font-semibold tabular-nums">{formatPKR(o.total)}</span>
            </div>
            <Link href={`/admin/orders/${o.id}`} className={`${adminBtnOutline} mt-3 w-full`}>
              View order <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </MobileCard>
        ))}
      </MobileCards>
      <AdminPagination basePath="/admin/orders" params={sp} page={page} totalPages={Math.ceil(total / 25)} />
    </div>
  );
}

import { notFound } from "next/navigation";
import { pageAdmin } from "@/lib/admin-page";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { prisma } from "@/lib/db";
import { Card, NoAccess, PageHeader } from "@/components/admin/ui";
import { ResourceForm, type FieldDef } from "@/components/admin/forms";

export const metadata = { title: "Coupon" };

const fields: FieldDef[] = [
  { name: "code", label: "Promo code", type: "text", required: true, half: true, help: "Letters, numbers, - and _. Customers type this at checkout (capital letters are optional for them)." },
  { name: "type", label: "Type", type: "select", half: true, options: [{ value: "PERCENTAGE", label: "Percentage off" }, { value: "FIXED", label: "Fixed amount off (PKR)" }, { value: "FREE_SHIPPING", label: "Free delivery" }] },
  { name: "value", label: "Value (% or PKR)", type: "number", half: true },
  { name: "maxDiscount", label: "Max discount (PKR, % coupons)", type: "number", half: true },
  { name: "minSubtotal", label: "Minimum order (PKR)", type: "number", half: true },
  { name: "usageLimit", label: "Total usage limit", type: "number", half: true },
  { name: "perCustomerLimit", label: "Uses per customer", type: "number", half: true },
  { name: "description", label: "Internal description", type: "text", half: true },
  { name: "startsAt", label: "Valid from (leave empty to start now)", type: "datetime", half: true },
  { name: "endsAt", label: "Valid until (leave empty for no end date)", type: "datetime", half: true },
  { name: "isActive", label: "Active", type: "checkbox" },
];

const dt = (d: Date | null | undefined) => (d ? new Date(d.getTime() + 5 * 3600_000).toISOString().slice(0, 16) : "");

export default async function CouponEdit({ params }: { params: Promise<{ id: string }> }) {
  const admin = await pageAdmin(PERMISSIONS.COUPONS_WRITE);
  if (!admin) return <NoAccess />;
  const { id } = await params;
  const isNew = id === "new";
  const c = isNew ? null : await prisma.coupon.findUnique({ where: { id } });
  if (!isNew && !c) notFound();
  return (
    <div>
      <PageHeader title={c ? `Promo code ${c.code}` : "New promo code"} description="Choose the discount and how long it is valid. Times are Pakistan time (PKT, UTC+5)." back={{ href: "/admin/coupons", label: "Promo Codes" }} />
      <Card>
        <ResourceForm
          fields={fields}
          endpoint={isNew ? "/api/admin/coupons" : `/api/admin/coupons/${id}`}
          method={isNew ? "POST" : "PATCH"}
          redirectTo="/admin/coupons"
          deleteEndpoint={isNew ? undefined : `/api/admin/coupons/${id}`}
          initial={{
            code: c?.code ?? "",
            type: c?.type ?? "PERCENTAGE",
            value: c ? (c.type === "FIXED" ? c.value / 100 : c.value) : 10,
            maxDiscount: c?.maxDiscount != null ? c.maxDiscount / 100 : "",
            minSubtotal: c?.minSubtotal != null ? c.minSubtotal / 100 : "",
            usageLimit: c?.usageLimit ?? "",
            perCustomerLimit: c?.perCustomerLimit ?? "",
            description: c?.description ?? "",
            startsAt: dt(c?.startsAt),
            endsAt: dt(c?.endsAt),
            isActive: c?.isActive ?? true,
          }}
        />
      </Card>
    </div>
  );
}

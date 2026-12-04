import { z } from "zod";
import { handler, ok, parseJson, requireAdmin } from "@/lib/api";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { audit } from "@/lib/audit";
import { setInternationalShippingFee } from "@/lib/services/orders";

/** POST /api/admin/orders/:id/shipping-fee { fee } — confirm the international delivery fee (PKR) for an order. */
export const POST = handler<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const admin = await requireAdmin(PERMISSIONS.ORDERS_WRITE);
  const { id } = await params;
  const { fee } = await parseJson(req, z.object({ fee: z.coerce.number().min(0, "Cannot be negative").max(10000, "Fee looks too high") }));
  const o = await setInternationalShippingFee(id, Math.round(fee * 100), { id: admin.id, name: admin.name });
  await audit(admin.id, "order.intl_shipping_fee", "order", id, { fee: o.shippingFee, total: o.total });
  return ok({ shippingFee: o.shippingFee, total: o.total });
});

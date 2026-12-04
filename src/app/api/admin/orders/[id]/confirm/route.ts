import { handler, limit, ok, requireAdmin } from "@/lib/api";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { audit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { updateOrderStatus } from "@/lib/services/orders";

/** POST /api/admin/orders/:id/confirm — confirm a pending order. */
export const POST = handler<{ params: Promise<{ id: string }> }>(async (req, { params }) => {
  const admin = await requireAdmin(PERMISSIONS.ORDERS_WRITE);
  limit(req, "order-confirm", 30, 60_000);
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, select: { status: true } });
  const alreadyConfirmed = !!order && order.status !== "PENDING";
  if (!alreadyConfirmed) await updateOrderStatus(id, { status: "CONFIRMED", note: "Order confirmed", notifyCustomer: false }, { id: admin.id, name: admin.name });
  await audit(admin.id, "order.confirm", "order", id, { alreadyConfirmed });
  return ok({ alreadyConfirmed });
});

import { z } from "zod";
import { ApiError, handler, limit, ok, parseJson } from "@/lib/api";
import { prisma } from "@/lib/db";
import { zEmail, zPkPhone } from "@/lib/validation";

const digits = (v: string) => v.replace(/\D/g, "").replace(/^(?:00)?92/, "").replace(/^0/, "");

/**
 * POST /api/orders/track { orderNumber, contact } — guest order tracking.
 * Requires BOTH the order number and the email OR phone number used at checkout. Returns a link containing
 * the order's access token. Rate-limited to prevent enumeration.
 */
export const POST = handler(async (req) => {
  limit(req, "track", 10, 15 * 60_000);
  const body = await parseJson(
    req,
    z.object({ orderNumber: z.string().trim().toUpperCase().min(5).max(30), contact: z.string().trim().max(191).optional(), email: z.string().trim().max(191).optional() }),
  );
  const contact = (body.contact || body.email || "").trim();
  const asEmail = zEmail.safeParse(contact);
  const asPhone = zPkPhone.safeParse(contact);
  if (!asEmail.success && !asPhone.success) throw new ApiError(422, "VALIDATION_ERROR", "Enter the email or Pakistan phone number used at checkout", { contact: "Enter a valid email or Pakistan phone number" });
  const order = await prisma.order.findUnique({ where: { orderNumber: body.orderNumber }, select: { orderNumber: true, email: true, phone: true, accessToken: true } });
  const match =
    order &&
    ((asEmail.success && order.email !== "" && order.email.toLowerCase() === asEmail.data) || (asPhone.success && digits(order.phone) === digits(asPhone.data)));
  if (!order || !match) throw new ApiError(404, "NOT_FOUND", "We couldn't find an order with these details. Please check your order number and email or phone number.");
  return ok({ url: `/order/${order.orderNumber}?t=${order.accessToken}` });
});

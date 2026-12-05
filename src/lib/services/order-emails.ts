import "server-only";
import { after } from "next/server";
import { prisma } from "@/lib/db";
import { getSettings } from "@/lib/settings";
import { sendEmail, type SendResult } from "@/lib/email/mailer";
import { adminNewOrderEmail, orderConfirmationEmail, orderStatusEmail, paymentConfirmedEmail, type OrderEmailData } from "@/lib/email/templates";
import type { OrderStatusValue } from "@/lib/constants";

/**
 * Order e-mails. Everything here is best effort: a mail problem is logged (EmailLog) and never thrown to the caller,
 * and the SMTP work runs after the response has been sent so checkout / the admin panel never wait for the mail server.
 */

/** One place that turns an order row into the data every order template needs. */
export async function loadOrderEmailData(orderId: string): Promise<OrderEmailData | null> {
  const o = await prisma.order.findUnique({
    where: { id: orderId },
    include: { items: { orderBy: { id: "asc" } }, shipment: true },
  });
  if (!o) return null;
  return {
    id: o.id,
    orderNumber: o.orderNumber,
    accessToken: o.accessToken,
    fullName: o.fullName,
    email: o.email ?? "",
    phone: o.phone,
    emirate: o.emirate,
    country: o.country,
    region: o.region,
    postalCode: o.postalCode,
    city: o.city,
    area: o.area,
    street: o.street,
    building: o.building,
    apartment: o.apartment,
    paymentMethod: o.paymentMethod,
    paymentStatus: o.paymentStatus,
    status: o.status,
    subtotal: o.subtotal,
    discountTotal: o.discountTotal,
    shippingFee: o.shippingFee,
    shippingPending: o.shippingPending,
    codFee: o.codFee,
    vatAmount: o.vatAmount,
    vatInclusive: o.vatInclusive,
    total: o.total,
    createdAt: o.createdAt,
    items: o.items.map((i) => ({ productName: i.productName, size: i.size, color: i.color, quantity: i.quantity, unitPrice: i.unitPrice, lineTotal: i.lineTotal, image: i.image, sku: i.sku })),
    shipment: o.shipment ? { courier: o.shipment.courier, trackingNumber: o.shipment.trackingNumber, trackingUrl: o.shipment.trackingUrl } : null,
  };
}

/**
 * Runs mail work without blocking the request. Inside a request it uses Next's `after()`, which keeps the work alive
 * after the response on a long-running `next start` server. Outside a request (scripts, webhooks that already
 * responded) it simply runs detached. In tests it is awaited so results can be asserted. Never throws.
 */
export async function inBackground(task: () => Promise<unknown>) {
  const safe = async () => {
    try {
      await task();
    } catch (e) {
      console.error("[order-email] failed", e instanceof Error ? e.message : e);
    }
  };
  if (process.env.NODE_ENV === "test") return safe();
  try {
    after(safe);
  } catch {
    void safe();
  }
}

async function adminRecipient() {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || (await getSettings()).contactEmail;
}

async function sendAdminAlert(o: OrderEmailData): Promise<SendResult> {
  const to = await adminRecipient();
  return sendEmail(adminNewOrderEmail(to, o), { orderId: o.id, dedupeKey: `order:${o.id}:admin-new` });
}

/** COD / international (pay-later) order just committed: customer "order received" + admin alert. */
export function notifyOrderPlaced(orderId: string) {
  return inBackground(async () => {
    const o = await loadOrderEmailData(orderId);
    if (!o) return;
    if (o.email) await sendEmail(orderConfirmationEmail(o), { orderId, dedupeKey: `order:${orderId}:placed` });
    await sendAdminAlert(o);
  });
}

/** Online payment verified: customer "payment received" + admin alert (the unpaid order was not announced earlier). */
export function notifyOrderPaid(orderId: string) {
  return inBackground(async () => {
    const o = await loadOrderEmailData(orderId);
    if (!o) return;
    if (o.email) await sendEmail(paymentConfirmedEmail(o), { orderId, dedupeKey: `order:${orderId}:paid` });
    await sendAdminAlert(o);
  });
}

/** The order really moved to `to`: tell the customer once per status. */
export function notifyStatusChange(orderId: string, to: OrderStatusValue, note?: string | null) {
  return inBackground(async () => {
    const o = await loadOrderEmailData(orderId);
    if (!o?.email) return;
    await sendEmail(orderStatusEmail(o, to, note), { orderId, dedupeKey: `order:${orderId}:status:${to}` });
  });
}

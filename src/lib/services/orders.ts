import "server-only";
import { randomBytes } from "node:crypto";
import { prisma } from "@/lib/db";
import { ApiError } from "@/lib/api";
import { randomToken } from "@/lib/auth/crypto";
import { buildQuote } from "./commerce";
import { getSettings } from "@/lib/settings";
import { notifyOrderPaid, notifyOrderPlaced, notifyStatusChange } from "./order-emails";
import { isHomeCountry, type OrderStatusValue } from "@/lib/constants";
import type { z } from "zod";
import type { checkoutSchema } from "@/lib/validation";
import type { Prisma } from "@/generated/prisma/client";

type CheckoutInput = z.infer<typeof checkoutSchema>;

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export function generateOrderNumber(date = new Date()) {
  const d = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Karachi", year: "2-digit", month: "2-digit", day: "2-digit" })
    .format(date)
    .replace(/-/g, "");
  const bytes = randomBytes(5);
  const suffix = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `MT-${d}-${suffix}`;
}

/** Valid order status transitions (enforced server-side). */
export const TRANSITIONS: Record<OrderStatusValue, OrderStatusValue[]> = {
  PENDING: ["CONFIRMED", "PROCESSING", "CANCELLED"],
  CONFIRMED: ["PROCESSING", "PACKED", "SHIPPED", "CANCELLED"],
  PROCESSING: ["PACKED", "SHIPPED", "CANCELLED"],
  PACKED: ["SHIPPED", "CANCELLED"],
  SHIPPED: ["OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED"],
  OUT_FOR_DELIVERY: ["DELIVERED", "CANCELLED"],
  DELIVERED: ["REFUNDED"],
  CANCELLED: ["REFUNDED"],
  REFUNDED: [],
};

export function canTransition(from: OrderStatusValue, to: OrderStatusValue) {
  return TRANSITIONS[from].includes(to);
}

class StockError extends ApiError {}

/**
 * Creates an order atomically:
 *   validate lines → price on server → reserve stock (conditional decrement) →
 *   create order + items + payment + history → record coupon usage.
 * Any failure rolls back the whole transaction.
 */
export async function createOrder(params: {
  input: CheckoutInput;
  items: { variantId: string; quantity: number }[];
  userId: string | null;
  ip: string | null;
}) {
  const { input, items, userId } = params;
  if (!items.length) throw new ApiError(400, "EMPTY_CART", "Your bag is empty");
  const settings = await getSettings();
  if (input.paymentMethod === "COD" && !settings.codEnabled) throw new ApiError(400, "COD_DISABLED", "Cash on Delivery is currently unavailable");

  // Identifies the customer for per-customer coupon limits: email, or phone for guests who skip email.
  const customerKey = input.email || `tel:${input.phone}`;

  const order = await prisma.$transaction(
    async (tx) => {
      const quote = await buildQuote({
        items,
        couponCode: input.couponCode,
        emirate: input.emirate,
        country: input.country,
        paymentMethod: input.paymentMethod,
        email: customerKey,
        userId,
        db: tx,
      });
      if (quote.hasProblems) {
        const p = quote.lines.find((l) => !l.available)!;
        throw new StockError(409, "CART_PROBLEM", `${p.productName}: ${p.problem}`);
      }
      if (quote.coupon?.error) throw new ApiError(422, "COUPON_INVALID", quote.coupon.error, { couponCode: quote.coupon.error });
      if (input.paymentMethod === "COD" && settings.codMaxOrder > 0 && quote.totals.total > settings.codMaxOrder)
        throw new ApiError(422, "COD_LIMIT", "This order exceeds the Cash on Delivery limit. Please pay online.");

      // Reserve stock with conditional decrements (no overselling under concurrency).
      for (const line of quote.lines) {
        const res = await tx.productVariant.updateMany({
          where: { id: line.variantId, stock: { gte: line.quantity }, isActive: true },
          data: { stock: { decrement: line.quantity } },
        });
        if (res.count !== 1) throw new StockError(409, "INSUFFICIENT_STOCK", `${line.productName} just sold out or has limited stock`);
      }

      const coupon = quote.coupon && !quote.coupon.error && quote.totals.couponApplied ? await tx.coupon.findUnique({ where: { code: quote.coupon.code } }) : null;
      if (coupon) {
        const upd = await tx.coupon.updateMany({
          where: { id: coupon.id, ...(coupon.usageLimit != null ? { usedCount: { lt: coupon.usageLimit } } : {}) },
          data: { usedCount: { increment: 1 } },
        });
        if (upd.count !== 1) throw new ApiError(422, "COUPON_INVALID", "This coupon has reached its usage limit");
      }

      let orderNumber = generateOrderNumber();
      for (let i = 0; i < 5 && (await tx.order.findUnique({ where: { orderNumber }, select: { id: true } })); i++) orderNumber = generateOrderNumber();

      const created = await tx.order.create({
        data: {
          orderNumber,
          accessToken: randomToken(24),
          userId,
          email: input.email,
          fullName: input.fullName,
          phone: input.phone,
          country: input.country,
          emirate: input.emirate,
          region: input.region,
          postalCode: input.postalCode,
          city: input.city,
          area: input.area,
          street: input.street,
          building: input.building,
          apartment: input.apartment,
          landmark: input.landmark,
          deliveryInstructions: input.deliveryInstructions,
          paymentMethod: input.paymentMethod,
          paymentStatus: input.paymentMethod === "STRIPE" ? "PENDING" : "UNPAID",
          subtotal: quote.totals.subtotal,
          discountTotal: quote.totals.discount,
          shippingFee: quote.totals.shippingFee,
          shippingPending: quote.shippingPending,
          codFee: quote.totals.codFee,
          vatRateBps: Math.round(quote.vatRatePercent * 100),
          vatInclusive: quote.vatInclusive,
          vatAmount: quote.totals.vatAmount,
          total: quote.totals.total,
          couponId: coupon?.id ?? null,
          couponCode: coupon?.code ?? null,
          customerIp: params.ip,
          items: {
            create: quote.lines.map((l) => ({
              productId: l.productId,
              variantId: l.variantId,
              productName: l.productName,
              sku: l.sku,
              size: l.size,
              color: l.color,
              image: l.image,
              brandName: l.brandName,
              unitPrice: l.unitPrice,
              quantity: l.quantity,
              lineTotal: l.lineTotal,
            })),
          },
          payments: {
            create: {
              provider: input.paymentMethod,
              amount: quote.totals.total,
              status: input.paymentMethod === "STRIPE" ? "PENDING" : "UNPAID",
            },
          },
          history: {
            create: {
              status: "PENDING",
              note:
                input.paymentMethod === "COD"
                  ? "Order placed (Cash on Delivery)"
                  : input.paymentMethod === "INVOICE"
                    ? "International order placed — delivery fee to be confirmed, payment after confirmation"
                    : "Order placed — awaiting online payment",
            },
          },
        },
      });

      for (const line of quote.lines) {
        const v = await tx.productVariant.findUnique({ where: { id: line.variantId }, select: { stock: true } });
        await tx.inventoryTransaction.create({
          data: { variantId: line.variantId, change: -line.quantity, stockAfter: v?.stock ?? 0, reason: "ORDER", orderId: created.id, note: orderNumber },
        });
        await tx.product.update({ where: { id: line.productId }, data: { salesCount: { increment: line.quantity } } });
      }

      if (coupon) {
        await tx.couponUsage.create({
          data: { couponId: coupon.id, orderId: created.id, userId, email: customerKey, discount: quote.totals.discount },
        });
      }

      if (userId && input.saveAddress && input.emirate) {
        const count = await tx.userAddress.count({ where: { userId } });
        if (count < 10) {
          await tx.userAddress.create({
            data: {
              userId,
              fullName: input.fullName,
              phone: input.phone,
              emirate: input.emirate,
              city: input.city,
              area: input.area,
              street: input.street,
              building: input.building,
              apartment: input.apartment,
              landmark: input.landmark,
              isDefault: count === 0,
            },
          });
        }
      }
      return created;
    },
    { timeout: 20_000, maxWait: 10_000 },
  );

  // The order is committed. Cash on Delivery and international (pay-later) orders are announced now; a card order is
  // announced only once its payment is verified (markOrderPaid), so unpaid/abandoned attempts never email anyone.
  if (input.paymentMethod !== "STRIPE") await notifyOrderPlaced(order.id);
  return order;
}

/** Restores reserved stock for an order exactly once (guarded by stockRestored flag). */
async function restoreStock(tx: Prisma.TransactionClient, orderId: string, reason: "CANCELLATION" | "REFUND_RESTOCK", userId: string | null) {
  const flip = await tx.order.updateMany({ where: { id: orderId, stockRestored: false }, data: { stockRestored: true } });
  if (flip.count !== 1) return false;
  const items = await tx.orderItem.findMany({ where: { orderId } });
  for (const it of items) {
    if (!it.variantId) continue;
    const v = await tx.productVariant.update({ where: { id: it.variantId }, data: { stock: { increment: it.quantity } } }).catch(() => null);
    if (!v) continue;
    await tx.inventoryTransaction.create({
      data: { variantId: it.variantId, change: it.quantity, stockAfter: v.stock, reason, orderId, userId },
    });
    if (it.productId) await tx.product.updateMany({ where: { id: it.productId, salesCount: { gte: it.quantity } }, data: { salesCount: { decrement: it.quantity } } });
  }
  return true;
}

async function releaseCoupon(tx: Prisma.TransactionClient, orderId: string) {
  const usage = await tx.couponUsage.findUnique({ where: { orderId } });
  if (!usage) return;
  await tx.couponUsage.delete({ where: { id: usage.id } });
  await tx.coupon.updateMany({ where: { id: usage.couponId, usedCount: { gt: 0 } }, data: { usedCount: { decrement: 1 } } });
}

export type StatusUpdate = {
  status: OrderStatusValue;
  note?: string | null;
  notifyCustomer?: boolean;
  restock?: boolean;
  shipment?: { courier?: string | null; trackingNumber?: string | null; trackingUrl?: string | null; estimatedDelivery?: string | null };
  /** The status the admin was looking at. If the order has moved on since, the update is refused with 409 instead of being applied to a different state. */
  expectedStatus?: OrderStatusValue;
  /** The shipment details the admin's form was loaded with. Only fields the admin actually edited are written, and an edit is refused (409) if someone else changed that field meanwhile. */
  shipmentBase?: { courier?: string | null; trackingNumber?: string | null; trackingUrl?: string | null; estimatedDelivery?: string | null };
};

/**
 * The status checks that need only the order row itself. Used by the admin route BEFORE it does anything irreversible
 * (such as a Stripe refund), so a stale page or an impossible transition is refused first. The authoritative check is still the
 * one inside updateOrderStatusDetailed's locked transaction — this early check cannot close the small gap before it.
 */
/**
 * Payment rules for a status change. A refund target needs a payment that is really refundable:
 *  - PAID: yes.
 *  - Stripe order whose signed `charge.refunded` webhook already reported a FULL refund (paymentStatus REFUNDED): yes — the money
 *    is back and only the order status is left to complete (this is the recovery path after a webhook or a crash).
 *  - Stripe order reported only PARTIALLY_REFUNDED: never treated as a completed refund. Allowed ONLY when a refund that this
 *    request verified live with Stripe brings the total refunded up to the order total (`verifiedRefund.coversFull`).
 *  - Anything else (unpaid, pending, cancelled payment …): refused.
 */
export type RefundProof = { coversFull: boolean };
function checkPaymentForStatus(order: { status: string; paymentMethod: string; paymentStatus: string }, upd: { status: OrderStatusValue }, proof?: RefundProof) {
  const from = order.status;
  const stripe = order.paymentMethod === "STRIPE";
  const stripeRefundState = stripe && (order.paymentStatus === "REFUNDED" || order.paymentStatus === "PARTIALLY_REFUNDED");
  if (stripe && order.paymentStatus !== "PAID" && upd.status !== "CANCELLED" && from !== upd.status && !(upd.status === "REFUNDED" && stripeRefundState))
    throw new ApiError(409, "PAYMENT_NOT_CONFIRMED", "Online payment has not been confirmed for this order yet");
  if (upd.status !== "REFUNDED" || order.paymentStatus === "PAID") return;
  if (stripe && order.paymentStatus === "REFUNDED") return;
  if (stripe && order.paymentStatus === "PARTIALLY_REFUNDED") {
    if (proof?.coversFull) return;
    throw new ApiError(409, "PARTIAL_REFUND_ONLY", "Stripe reports only a PARTIAL refund for this order, so it cannot be marked Refunded yet. Refund the remaining amount first (the app can do this for you with the online refund option), then try again.");
  }
  if (!stripe && order.paymentStatus === "PARTIALLY_REFUNDED") return;
  throw new ApiError(409, "NOT_PAID", "Only paid orders can be refunded. Cancel unpaid orders instead.");
}

export function preflightStatusUpdate(
  order: { status: string; paymentMethod: string; paymentStatus: string },
  upd: { status: OrderStatusValue; expectedStatus?: OrderStatusValue; shipment?: unknown },
  opts: { verifiedRefund?: RefundProof; refundWillBeVerified?: boolean } = {},
) {
  const from = order.status as OrderStatusValue;
  if (upd.expectedStatus && upd.expectedStatus !== from)
    throw new ApiError(409, "STATUS_CHANGED", `This order is now "${from}" — it was changed by someone else since you opened it. Refresh the page and check before updating.`);
  if (!(from === upd.status && upd.shipment) && !canTransition(from, upd.status))
    throw new ApiError(409, "INVALID_TRANSITION", `Cannot change status from ${from} to ${upd.status}`);
  // When an online refund is about to be requested, the partial-refund completion is decided after the live check, inside the transaction.
  checkPaymentForStatus(order, upd, opts.verifiedRefund ?? (opts.refundWillBeVerified ? { coversFull: true } : undefined));
}

/** Takes the row lock on one order (inside a transaction): later reads in that transaction see the latest committed state. */
async function lockOrderRow(tx: Prisma.TransactionClient, orderId: string) {
  await tx.$queryRaw`SELECT \`id\` FROM \`Order\` WHERE \`id\` = ${orderId} FOR UPDATE`;
}

/** What Stripe reported for a refund request (only the fields we use). */
export type StripeRefundOutcome = {
  id: string;
  status: string | null | undefined;
  failureReason?: string | null;
  /** Amount Stripe reports for this refund, in minor units (fils for PKR) — the same unit the order totals use. */
  amount?: number | null;
  currency?: string | null;
  paymentIntent?: string | null;
};

/**
 * Records the real outcome of a Stripe refund exactly once per refund id and outcome: an audit entry (action
 * "order.stripe_refund" only when the refund SUCCEEDED, "…_pending" / "…_failed" otherwise — a pending or failed refund is never
 * counted as a completed one) plus a plain order note. It runs under the order's row lock, so two simultaneous requests that got
 * the same Stripe refund back (same idempotency key) cannot both write an entry. Existing audit rows are never modified.
 */
export async function recordStripeRefundOutcome(orderId: string, actor: { id: string; name?: string | null }, refund: StripeRefundOutcome, ip: string | null = null) {
  const status = refund.status ?? "unknown";
  const action = status === "succeeded" ? "order.stripe_refund" : status === "pending" || status === "requires_action" ? "order.stripe_refund_pending" : "order.stripe_refund_failed";
  return prisma.$transaction(async (tx) => {
    await lockOrderRow(tx, orderId);
    const exists = await tx.adminAuditLog.findFirst({ where: { action, entityId: orderId, details: { path: "$.refundId", equals: refund.id } }, select: { id: true } });
    if (exists) return false;
    await tx.adminAuditLog.create({
      data: { userId: actor.id, action, entity: "order", entityId: orderId, ip, details: { refundId: refund.id, stripeStatus: status, amount: refund.amount ?? null, currency: refund.currency ?? null, paymentIntent: refund.paymentIntent ?? null, ...(refund.failureReason ? { failureReason: refund.failureReason } : {}) } },
    });
    const text = status === "succeeded" ? "succeeded" : status === "pending" || status === "requires_action" ? "is PENDING (not completed yet)" : `did NOT succeed (${status}${refund.failureReason ? `: ${refund.failureReason}` : ""})`;
    await tx.orderNote.create({ data: { orderId, userId: actor.id, authorName: actor.name ?? "Admin", note: `Stripe refund ${refund.id} ${text}.`.slice(0, 1000) } });
    return true;
  });
}

export type ShipmentChanges = Partial<Record<"courier" | "trackingNumber" | "trackingUrl" | "estimatedDelivery", { from: string | null; to: string | null }>>;
const SHIPMENT_FIELDS = ["courier", "trackingNumber", "trackingUrl", "estimatedDelivery"] as const;
const norm = (v: string | null | undefined) => (v ?? "").trim();

export async function updateOrderStatus(orderId: string, upd: StatusUpdate, actor: { id: string | null; name?: string }) {
  return (await updateOrderStatusDetailed(orderId, upd, actor)).order;
}

/**
 * Same as updateOrderStatus, but also reports what really happened inside the transaction: `from` is the status the order
 * had when it was changed (not a value read earlier by the caller), and `shipmentChanges` lists only the shipment details
 * that actually differ (blank and missing count as the same), so callers can audit real changes and nothing else.
 */
export async function updateOrderStatusDetailed(orderId: string, upd: StatusUpdate, actor: { id: string | null; name?: string }, opts: { verifiedRefund?: RefundProof } = {}) {
  const result = await prisma.$transaction(async (tx) => {
    // Serialise all updates of one order: the row lock is taken BEFORE anything is read, so everything below sees the
    // latest committed state and a second admin's update waits for the first to finish instead of racing it.
    await tx.$queryRaw`SELECT \`id\` FROM \`Order\` WHERE \`id\` = ${orderId} FOR UPDATE`;
    const order = await tx.order.findUnique({ where: { id: orderId } });
    if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found");
    const from = order.status as OrderStatusValue;
    if (upd.expectedStatus && upd.expectedStatus !== from)
      throw new ApiError(409, "STATUS_CHANGED", `This order is now "${from}" — it was changed by someone else since you opened it. Refresh the page and check before updating.`);
    if (from === upd.status && upd.shipment) {
      // shipment details update only
    } else if (!canTransition(from, upd.status)) {
      throw new ApiError(409, "INVALID_TRANSITION", `Cannot change status from ${from} to ${upd.status}`);
    }
    checkPaymentForStatus(order, upd, opts.verifiedRefund);

    const statusChanged = from !== upd.status;
    const shipmentChanges: ShipmentChanges = {};
    const shipmentWrites: Partial<Record<(typeof SHIPMENT_FIELDS)[number], string | null>> = {};
    if (upd.shipment) {
      const existing = await tx.shipment.findUnique({ where: { orderId: order.id } });
      const base = upd.shipmentBase;
      for (const k of SHIPMENT_FIELDS) {
        const next = upd.shipment[k];
        if (next === undefined) continue;
        const current = norm(existing?.[k]);
        if (base) {
          if (norm(next) === norm(base[k])) continue; // the admin did not touch this field: keep whatever is saved now, never overwrite it with a stale copy
          if (norm(next) !== current && norm(base[k]) !== current)
            throw new ApiError(409, "SHIPMENT_CHANGED", `The shipment details were changed by someone else (${k}). Refresh the page and re-enter your change.`);
        }
        shipmentWrites[k] = next;
        if (norm(next) !== current) shipmentChanges[k] = { from: existing?.[k] ?? null, to: norm(next) || null };
      }
    }
    const data: Prisma.OrderUpdateManyMutationInput = { status: upd.status };
    if (upd.status === "CANCELLED") {
      data.cancelledAt = new Date();
      await restoreStock(tx, order.id, "CANCELLATION", actor.id);
      await releaseCoupon(tx, order.id);
      if (order.paymentStatus === "PENDING" || order.paymentStatus === "UNPAID") {
        data.paymentStatus = "CANCELLED";
        await tx.payment.updateMany({ where: { orderId: order.id, status: { in: ["PENDING", "UNPAID"] } }, data: { status: "CANCELLED" } });
      }
    }
    if (upd.status === "REFUNDED") {
      data.paymentStatus = "REFUNDED";
      if (upd.restock ?? from !== "DELIVERED") await restoreStock(tx, order.id, "REFUND_RESTOCK", actor.id);
      // A webhook may already have marked the payment REFUNDED (nothing to do) or PARTIALLY_REFUNDED (completed now that the full refund is proven).
      await tx.payment.updateMany({ where: { orderId: order.id, status: { in: ["PAID", "PARTIALLY_REFUNDED"] } }, data: { status: "REFUNDED", refundedAmount: order.total } });
    }
    if (upd.status === "DELIVERED") {
      if (statusChanged) data.deliveredAt = new Date();
      if (order.paymentMethod === "COD" && order.paymentStatus !== "PAID") {
        data.paymentStatus = "PAID"; // cash collected by courier on delivery
        await tx.payment.updateMany({ where: { orderId: order.id, provider: "COD" }, data: { status: "PAID", rawStatus: "cash_collected" } });
      }
    }
    if (upd.shipment || upd.status === "SHIPPED" || upd.status === "DELIVERED") {
      const s = shipmentWrites;
      await tx.shipment.upsert({
        where: { orderId: order.id },
        create: {
          orderId: order.id,
          courier: s.courier ?? null,
          trackingNumber: s.trackingNumber ?? null,
          trackingUrl: s.trackingUrl ?? null,
          estimatedDelivery: s.estimatedDelivery ?? null,
          shippedAt: ["SHIPPED", "OUT_FOR_DELIVERY", "DELIVERED"].includes(upd.status) ? new Date() : null,
          deliveredAt: upd.status === "DELIVERED" ? new Date() : null,
        },
        update: {
          ...(s.courier !== undefined ? { courier: s.courier } : {}),
          ...(s.trackingNumber !== undefined ? { trackingNumber: s.trackingNumber } : {}),
          ...(s.trackingUrl !== undefined ? { trackingUrl: s.trackingUrl } : {}),
          ...(s.estimatedDelivery !== undefined ? { estimatedDelivery: s.estimatedDelivery } : {}),
          ...(upd.status === "SHIPPED" && statusChanged ? { shippedAt: new Date() } : {}),
          ...(upd.status === "DELIVERED" && statusChanged ? { deliveredAt: new Date() } : {}),
        },
      });
    }
    // Conditional on the status we validated against: if anything changed it in between, nothing is written.
    const flip = await tx.order.updateMany({ where: { id: order.id, status: from }, data });
    if (flip.count !== 1) throw new ApiError(409, "CONFLICT", "This order was changed at the same moment by another request. Refresh the page and check its current status.");
    const updated = await tx.order.findUniqueOrThrow({ where: { id: order.id } });
    if (from !== upd.status || upd.note) {
      await tx.orderStatusHistory.create({ data: { orderId: order.id, status: upd.status, note: upd.note ?? null, userId: actor.id } });
    }
    return { order: updated, from, shipmentChanges };
  }).catch((e: unknown) => {
    // Two admins saving the same order at the same instant: the database rejects the loser. Report it as a normal conflict.
    if ((e as { code?: string } | null)?.code === "P2034")
      throw new ApiError(409, "CONFLICT", "This order was changed at the same moment by another request. Refresh the page and check its current status.");
    throw e;
  });

  // Transaction committed: tell the customer once per real status change. Never throws and never waits on SMTP.
  if (upd.notifyCustomer !== false && result.from !== upd.status) await notifyStatusChange(orderId, upd.status, upd.note);
  return { ...result, notificationFailed: false };
}

/**
 * Marks an online payment as PAID after verified confirmation (signed webhook or
 * server-side session retrieval). Idempotent. Verifies amount and currency.
 */
export async function markOrderPaid(params: { orderId: string; providerRef: string; amount: number; currency: string; rawStatus?: string }) {
  const changed = await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({ where: { id: params.orderId } });
    if (!order) throw new Error(`Order ${params.orderId} not found`);
    if (order.paymentStatus === "PAID") return false;
    if (params.currency.toLowerCase() !== "pkr" || params.amount !== order.total) {
      await tx.orderNote.create({
        data: { orderId: order.id, authorName: "System", note: `Payment amount/currency mismatch: received ${params.amount} ${params.currency}, expected ${order.total} PKR. NOT marked as paid.` },
      });
      return false;
    }
    if (order.status === "CANCELLED") {
      // Paid after cancellation (e.g. session completed after expiry handling) — flag for manual refund.
      await tx.order.update({ where: { id: order.id }, data: { paymentStatus: "PAID" } });
      await tx.orderNote.create({ data: { orderId: order.id, authorName: "System", note: "Payment received for a cancelled order — please refund or reinstate manually." } });
      await tx.payment.updateMany({ where: { orderId: order.id, provider: "STRIPE" }, data: { status: "PAID", providerRef: params.providerRef, rawStatus: params.rawStatus } });
      return false;
    }
    await tx.order.update({
      where: { id: order.id },
      data: { paymentStatus: "PAID", status: order.status === "PENDING" ? "CONFIRMED" : order.status },
    });
    const existing = await tx.payment.findFirst({ where: { orderId: order.id, provider: "STRIPE" } });
    if (existing) {
      await tx.payment.update({ where: { id: existing.id }, data: { status: "PAID", providerRef: params.providerRef, rawStatus: params.rawStatus ?? "paid" } });
    } else {
      await tx.payment.create({ data: { orderId: order.id, provider: "STRIPE", providerRef: params.providerRef, amount: params.amount, status: "PAID", rawStatus: params.rawStatus } });
    }
    await tx.orderStatusHistory.create({ data: { orderId: order.id, status: order.status === "PENDING" ? "CONFIRMED" : order.status, note: "Online payment confirmed" } });
    return true;
  });
  // Verified online payment: "payment received" to the customer and the new-order alert to the store.
  if (changed) await notifyOrderPaid(params.orderId);
  return changed;
}

/** Payment failed/expired for an unpaid online order → cancel and release stock. */
export async function markOnlinePaymentFailed(orderId: string, reason: string) {
  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order || order.paymentStatus === "PAID" || order.status !== "PENDING") return false;
  await prisma.payment.updateMany({ where: { orderId, provider: "STRIPE", status: "PENDING" }, data: { status: "FAILED", failureReason: reason.slice(0, 255) } });
  await updateOrderStatus(orderId, { status: "CANCELLED", note: `Online payment not completed (${reason})`, notifyCustomer: false }, { id: null });
  await prisma.order.update({ where: { id: orderId }, data: { paymentStatus: "FAILED" } });
  return true;
}

/**
 * International orders: the store confirms the delivery fee after the order is placed.
 * Sets the fee, recalculates VAT and the total exactly like checkout pricing, and updates the pending payment.
 * Can be corrected until the order is paid.
 */
export async function setInternationalShippingFee(orderId: string, feeFils: number, actor: { id: string | null; name?: string }) {
  if (!Number.isInteger(feeFils) || feeFils < 0 || feeFils > 10_000_00) throw new ApiError(422, "VALIDATION_ERROR", "Enter a valid delivery fee", { fee: "Enter a valid delivery fee" });
  return prisma.$transaction(async (tx) => {
    const o = await tx.order.findUnique({ where: { id: orderId } });
    if (!o) throw new ApiError(404, "NOT_FOUND", "Order not found");
    if (isHomeCountry(o.country)) throw new ApiError(409, "NOT_INTERNATIONAL", "This is a Pakistan order — its delivery fee is set automatically.");
    if (["CANCELLED", "REFUNDED"].includes(o.status)) throw new ApiError(409, "CLOSED", "This order is closed");
    if (o.paymentStatus === "PAID") throw new ApiError(409, "ALREADY_PAID", "This order is already paid — the delivery fee can no longer be changed.");
    const base = o.subtotal - o.discountTotal + feeFils + o.codFee;
    const rate = o.vatRateBps / 10000;
    const vatAmount = o.vatInclusive ? Math.round(base - base / (1 + rate)) : Math.round(base * rate);
    const total = o.vatInclusive ? base : base + vatAmount;
    const updated = await tx.order.update({ where: { id: orderId }, data: { shippingFee: feeFils, shippingPending: false, vatAmount, total } });
    await tx.payment.updateMany({ where: { orderId, provider: o.paymentMethod, status: { in: ["UNPAID", "PENDING"] } }, data: { amount: total } });
    await tx.orderNote.create({
      data: { orderId, userId: actor.id, authorName: actor.name ?? "Staff", note: `International delivery fee set to PKR ${(feeFils / 100).toFixed(2)} — new total PKR ${(total / 100).toFixed(2)}.` },
    });
    return updated;
  });
}

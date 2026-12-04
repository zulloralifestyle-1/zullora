import { z } from "zod";
import { ApiError, handler, ok, parseJson, requireAdmin } from "@/lib/api";
import { prisma } from "@/lib/db";
import { PERMISSIONS } from "@/lib/auth/permissions";
import { orderStatusUpdateSchema } from "@/lib/validation";
import { preflightStatusUpdate, recordStripeRefundOutcome, updateOrderStatusDetailed } from "@/lib/services/orders";
import { requestMeta } from "@/lib/auth/session";
import { refundPaymentIntent, retrieveRefund, stripe, stripeConfigured } from "@/lib/payments/stripe";
import { isIdempotencyInProgress } from "@/lib/payments/stripe-errors";
import { audit } from "@/lib/audit";

type Ctx = { params: Promise<{ id: string }> };

export const GET = handler<Ctx>(async (_req, { params }) => {
  await requireAdmin(PERMISSIONS.ORDERS_READ);
  const { id } = await params;
  const order = await prisma.order.findUnique({
    where: { id },
    include: { items: true, shipment: true, payments: { include: { events: { select: { type: true, createdAt: true } } } }, history: { orderBy: { createdAt: "asc" } }, notes: { orderBy: { createdAt: "desc" } }, user: { select: { id: true, name: true, email: true } } },
  });
  if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found");
  return ok(order);
});

/**
 * PATCH /api/admin/orders/:id { status, note?, notifyCustomer?, restock?, refundOnline?, shipment? }
 * Status transitions are validated server-side. REFUNDED requires orders.refund permission;
 * for Stripe orders with refundOnline=true a real refund is created through Stripe first.
 */
export const PATCH = handler<Ctx>(async (req, { params }) => {
  const { id } = await params;
  const body = await parseJson(req, orderStatusUpdateSchema.extend({ restock: z.boolean().optional(), refundOnline: z.boolean().optional() }));
  const admin = await requireAdmin(body.status === "REFUNDED" ? [PERMISSIONS.ORDERS_WRITE, PERMISSIONS.ORDERS_REFUND] : PERMISSIONS.ORDERS_WRITE);
  const order = await prisma.order.findUnique({ where: { id }, include: { payments: true } });
  if (!order) throw new ApiError(404, "NOT_FOUND", "Order not found");

  // Refuse a stale page or an impossible change BEFORE anything irreversible (a card refund) happens.
  const online = body.status === "REFUNDED" && order.paymentMethod === "STRIPE" && !!body.refundOnline;
  preflightStatusUpdate(order, body, { refundWillBeVerified: online });

  let refunded = false;
  let proof: { coversFull: boolean } | undefined;
  let refundId: string | null = null;
  let recordingWarning: string | null = null; // set when the refund outcome could not be saved
  if (body.status === "REFUNDED" && order.paymentMethod === "STRIPE" && body.refundOnline) {
    if (!stripeConfigured()) throw new ApiError(400, "STRIPE_NOT_CONFIGURED", "Stripe is not configured — refund manually in your Stripe dashboard, then mark as refunded without online refund.");
    // A webhook may already have moved the payment to REFUNDED / PARTIALLY_REFUNDED, so those payments are looked up too.
    const paid = order.payments.find((p) => p.provider === "STRIPE" && ["PAID", "PARTIALLY_REFUNDED", "REFUNDED"].includes(p.status) && p.providerRef);
    if (!paid) throw new ApiError(409, "NO_PAYMENT", "No verified Stripe payment found for this order");
    const session = await stripe().checkout.sessions.retrieve(paid.providerRef!);
    const pi = typeof session.payment_intent === "string" ? session.payment_intent : session.payment_intent?.id;
    if (!pi) throw new ApiError(409, "NO_PAYMENT_INTENT", "Could not locate the Stripe payment");
    // One refund per order and payment: a repeated or simultaneous request gets the same Stripe refund back instead of a second one.
    // Stripe remembers the result of a request for 24 hours — including a failure — so retrying within that time repeats the same answer.
    const STRIPE_HELP = "Stripe keeps the answer to a create request for 24 hours, so trying again here may repeat an old answer. Check the refund in the Stripe Dashboard. If the money still has to go back, refund the payment there, then mark this order Refunded here with \"Refund the card automatically via Stripe\" unticked.";
    let created;
    try {
      created = await refundPaymentIntent(pi, undefined, `order-refund:${order.id}:${pi}`);
    } catch (e) {
      if (isIdempotencyInProgress(e))
        throw new ApiError(409, "REFUND_IN_PROGRESS", "Stripe is still processing an earlier refund request for this order, so this one was not sent. No second refund was made and the order was NOT changed. Wait a minute, refresh this page, and try again; if it keeps happening, check the payment in the Stripe Dashboard.");
      throw new ApiError(502, "REFUND_ERROR", `Stripe could not create the refund (${(e instanceof Error ? e.message : "unknown error").slice(0, 200)}). The order was NOT marked Refunded and no refund was made by this request. ${STRIPE_HELP}`);
    }
    // The create call may have returned a SAVED first answer (e.g. "pending") — ask Stripe for the refund's live status and trust only that.
    let refund;
    try {
      refund = await retrieveRefund(created.id);
    } catch (e) {
      throw new ApiError(502, "REFUND_STATUS_UNKNOWN", `Stripe has refund ${created.id} for this order, but its current status could not be read (${(e instanceof Error ? e.message : "unknown error").slice(0, 200)}). The order was NOT marked Refunded and no second refund was made. Check refund ${created.id} in the Stripe Dashboard: if it shows as succeeded, mark this order Refunded here with "Refund the card automatically via Stripe" unticked; otherwise try again in a few minutes.`);
    }
    // The refund Stripe returned must really be OUR refund of THIS order's payment, in PKR, before anything is recorded or trusted.
    const refundPi = typeof refund.payment_intent === "string" ? refund.payment_intent : refund.payment_intent?.id;
    if (refund.id !== created.id || refundPi !== pi || (refund.currency ?? "").toLowerCase() !== "pkr")
      throw new ApiError(409, "REFUND_MISMATCH", `The refund Stripe returned (${String(refund.id).slice(0, 40)}) does not match this order's payment, so it was ignored. The order was NOT marked Refunded and nothing was recorded. Check the payment in the Stripe Dashboard before doing anything else.`);
    refundId = refund.id;
    const meta = await requestMeta().catch(() => ({ ip: null as string | null }));
    try {
      await recordStripeRefundOutcome(id, { id: admin.id, name: admin.name }, { id: refund.id, status: refund.status, failureReason: refund.failure_reason ?? null, amount: refund.amount, currency: refund.currency, paymentIntent: pi }, meta.ip);
    } catch (e) {
      console.error("[refund] could not record the refund outcome", e instanceof Error ? e.message : e);
      recordingWarning = `The refund result could not be saved in the order's audit log and notes (Stripe refund ${refund.id}). The refund itself was not repeated. Try the same action again to save it — that will not refund the card twice.`;
    }
    const withWarning = (m: string) => (recordingWarning ? `${m} ${recordingWarning}` : m);
    if (refund.status === "pending" || refund.status === "requires_action")
      throw new ApiError(409, "REFUND_PENDING", withWarning(`Stripe accepted refund ${refund.id}, but it is still pending and not completed. The order was NOT marked Refunded. Check the refund in the Stripe Dashboard; once it shows as succeeded, mark this order Refunded again here — a new refund will not be created. (Repeating the request re-reads the live status from Stripe.)`));
    if (refund.status !== "succeeded")
      throw new ApiError(409, "REFUND_FAILED", withWarning(`Stripe did not complete refund ${refund.id} (status: ${refund.status ?? "unknown"}${refund.failure_reason ? `, reason: ${refund.failure_reason}` : ""}). The order was NOT marked Refunded. ${STRIPE_HELP}`));
    if (recordingWarning)
      throw new ApiError(500, "REFUND_RECORDING_FAILED", `Stripe reports refund ${refund.id} SUCCEEDED, so the card was refunded — but saving that in the order's audit log failed, so the order was NOT yet marked Refunded. ${recordingWarning}`);
    // Amount check: how much of the order this refund (plus any earlier refund Stripe reported) covers. Never assume "succeeded" means "full".
    const amount = refund.amount ?? 0;
    const prior = order.paymentStatus === "PARTIALLY_REFUNDED" ? paid.refundedAmount : 0;
    const covers = order.paymentStatus === "REFUNDED" ? amount > 0 && amount <= order.total : order.paymentStatus === "PARTIALLY_REFUNDED" ? amount > 0 && amount + prior >= order.total : amount === order.total;
    if (!covers)
      throw new ApiError(409, "REFUND_AMOUNT_MISMATCH", `Stripe refund ${refund.id} succeeded for ${amount} fils, which does not cover this order's total of ${order.total} fils, so the order was NOT marked Refunded. The refund has been recorded. Check the payment in the Stripe Dashboard; refund any remaining amount there, then mark the order Refunded with "Refund the card automatically via Stripe" unticked.`);
    proof = { coversFull: true };
    refunded = true;
  }

  let result;
  try {
    result = await updateOrderStatusDetailed(id, body, { id: admin.id, name: admin.name }, { verifiedRefund: proof });
  } catch (e) {
    // The only way to get here after a refund is a race that happened after the early checks. Say so plainly; marking the order
    // refunded again later is safe because the refund itself cannot be repeated.
    if (refunded && e instanceof ApiError)
      throw new ApiError(e.status, e.code, `The card refund was issued, but the order could not be updated: ${e.message} Check the order; repeating the request is safe (the card will not be refunded twice).`, e.fields);
    throw e;
  }
  // Audit only what really happened, using the status the order had inside the transaction (not a value read earlier).
  // A Stripe order marked Refunded without the online refund is a manual confirmation: the app has not checked it with Stripe.
  const manualRefund = body.status === "REFUNDED" && order.paymentMethod === "STRIPE" && !body.refundOnline;
  if (result.from !== body.status)
    await audit(admin.id, "order.status", "order", id, { from: result.from, to: body.status, note: body.note, ...(manualRefund ? { refundOnline: false, manualRefund: true, refundVerifiedByApp: false } : {}), ...(refundId ? { stripeRefundId: refundId } : {}) });
  if (Object.keys(result.shipmentChanges).length) await audit(admin.id, "order.shipment_update", "order", id, { status: body.status, changes: result.shipmentChanges });
  return ok(result.notificationFailed ? { ...result.order, notificationWarning: "The order was updated, but the customer email could not be prepared. Check the Email Logs." } : result.order);
});

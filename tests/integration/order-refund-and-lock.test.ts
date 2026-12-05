import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { jsonRequest, resetCookies } from "../helpers/request-context";
import { prisma } from "@/lib/db";
import { _resetEmailTransport } from "@/lib/email/mailer";
import { createOrder } from "@/lib/services/orders";
import { baseSeed, checkoutInput, makeProduct, makeUser } from "../helpers/fixtures";
import { resetRateLimit } from "@/lib/rate-limit";
import * as adminLoginRoute from "@/app/api/admin/auth/login/route";
import * as adminOrderRoute from "@/app/api/admin/orders/[id]/route";

// Everything external is mocked: no real Stripe refund, no real email, no Century request.
const { refund, retrieve, liveRefund, sendMail, state } = vi.hoisted(() => ({ refund: vi.fn(), retrieve: vi.fn(), liveRefund: vi.fn(), sendMail: vi.fn(), state: { last: null as Record<string, unknown> | null, total: 15000 } }));
vi.mock("@/lib/payments/stripe", () => ({
  stripeConfigured: () => true,
  stripe: () => ({ checkout: { sessions: { retrieve } } }),
  refundPaymentIntent: async (...a: unknown[]) => {
    const r = await refund(...a);
    state.last = r;
    return r;
  },
  retrieveRefund: (id: string) => liveRefund(id), // refunds.retrieve: the LIVE refund, separate from the (possibly cached) create answer
}));
vi.mock("nodemailer", () => ({ default: { createTransport: () => ({ sendMail }) } }));

const ctx = { params: Promise.resolve({}) } as never;
const idCtx = (id: string) => ({ params: Promise.resolve({ id }) }) as never;
const smtp = (on: boolean) => {
  process.env.SMTP_HOST = on ? "smtp.example.test" : "";
  process.env.SMTP_USER = on ? "store@example.test" : "";
  process.env.SMTP_PASSWORD = on ? "test-password" : "";
  _resetEmailTransport();
};
const PI = "pi_test_123";

async function login() {
  resetCookies();
  resetRateLimit("admin-login:unknown");
  const a = await makeUser("super_admin", "Password123x");
  expect((await adminLoginRoute.POST(jsonRequest("/api/admin/auth/login", "POST", { email: a.email, password: "Password123x" }), ctx)).status).toBe(200);
}
async function order(status: string, over: { stripePaid?: boolean } = {}) {
  const p = await makeProduct({ price: 15000, stock: 10 });
  const o = await createOrder({ input: checkoutInput({ email: `rf-${Date.now()}-${Math.random().toString(36).slice(2, 6)}@example.test` }), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
  await prisma.order.update({ where: { id: o.id }, data: { status: status as never, ...(over.stripePaid ? { paymentMethod: "STRIPE", paymentStatus: "PAID" } : {}) } });
  state.total = o.total;
  if (over.stripePaid) await prisma.payment.create({ data: { orderId: o.id, provider: "STRIPE", providerRef: `cs_test_${Math.random().toString(36).slice(2, 10)}`, amount: o.total, status: "PAID" } });
  return { o, variantId: p.variants[0].id };
}
const patch = (id: string, body: Record<string, unknown>) => adminOrderRoute.PATCH(jsonRequest(`/api/admin/orders/${id}`, "PATCH", { notifyCustomer: false, ...body }), idCtx(id));
const errInfo = async (r: Response) => {
  const j = (await r.json()) as { error: { code: string; message: string } };
  return { status: r.status, code: j.error.code, message: j.error.message };
};
const errCode = async (r: Response) => ((await r.json()) as { error: { code: string } }).error.code;
const statusOf = async (id: string) => (await prisma.order.findUniqueOrThrow({ where: { id } })).status;
const audits = (id: string, action: string) => prisma.adminAuditLog.findMany({ where: { entityId: id, action }, orderBy: { createdAt: "asc" } });

beforeAll(async () => {
  await baseSeed();
});
beforeEach(async () => {
  refund.mockReset();
  refund.mockResolvedValue({ id: "re_test", status: "succeeded", failure_reason: null });
  retrieve.mockReset();
  retrieve.mockResolvedValue({ payment_intent: PI });
  state.last = null;
  liveRefund.mockReset();
  // default: Stripe's live refund agrees with what create returned
  liveRefund.mockImplementation(async (id: string) => ({ amount: state.total, currency: "pkr", payment_intent: PI, ...state.last, id }));
  sendMail.mockReset();
  sendMail.mockResolvedValue({ messageId: "ok" });
  smtp(true);
  await login();
});
afterEach(() => {
  smtp(false);
  vi.restoreAllMocks();
});

describe("Stripe refund safety (the Stripe call is a mock; no real refund is ever made)", () => {
  it("a stale page is refused BEFORE any refund is attempted", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    const r = await patch(o.id, { status: "REFUNDED", refundOnline: true, expectedStatus: "SHIPPED" });
    expect(r.status).toBe(409);
    expect(await errCode(r)).toBe("STATUS_CHANGED");
    expect(refund).not.toHaveBeenCalled();
    expect(retrieve).not.toHaveBeenCalled();
    expect(await statusOf(o.id)).toBe("DELIVERED");
    expect(await audits(o.id, "order.stripe_refund")).toHaveLength(0);
  });

  it("an impossible transition or an unconfirmed online payment is refused BEFORE any refund is attempted", async () => {
    const a = await order("PACKED", { stripePaid: true });
    const r1 = await patch(a.o.id, { status: "REFUNDED", refundOnline: true });
    expect([r1.status, await errCode(r1)]).toEqual([409, "INVALID_TRANSITION"]);
    const b = await order("DELIVERED", { stripePaid: true });
    await prisma.order.update({ where: { id: b.o.id }, data: { paymentStatus: "UNPAID" } });
    const r2 = await patch(b.o.id, { status: "REFUNDED", refundOnline: true });
    expect([r2.status, await errCode(r2)]).toEqual([409, "PAYMENT_NOT_CONFIRMED"]);
    expect(refund).not.toHaveBeenCalled();
    expect(await statusOf(a.o.id)).toBe("PACKED");
    expect(await statusOf(b.o.id)).toBe("DELIVERED");
  });

  it("a valid refund asks Stripe once, with an idempotency key, then marks the order refunded", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    expect((await patch(o.id, { status: "REFUNDED", refundOnline: true, expectedStatus: "DELIVERED", restock: false })).status).toBe(200);
    expect(refund).toHaveBeenCalledTimes(1);
    expect(refund).toHaveBeenCalledWith(PI, undefined, `order-refund:${o.id}:${PI}`);
    expect(await statusOf(o.id)).toBe("REFUNDED");
    const ra = await audits(o.id, "order.stripe_refund");
    expect(ra).toHaveLength(1);
    expect(ra[0].details).toMatchObject({ refundId: "re_test", stripeStatus: "succeeded" }); // the real Stripe refund id
    expect((await audits(o.id, "order.status"))[0].details).toMatchObject({ from: "DELIVERED", to: "REFUNDED" });
  });

  it("two simultaneous refund requests (forced to overlap at the Stripe call) share one idempotency key and the order is refunded once", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    // Both requests are held at the Stripe call until both have arrived, so the early checks cannot have separated them.
    let arrived = 0;
    let release!: () => void;
    const gate = new Promise<void>((res) => (release = res));
    refund.mockImplementation(async () => {
      if (++arrived >= 2) release();
      await Promise.race([gate, new Promise((res) => setTimeout(res, 3000))]);
      return { id: "re_test", status: "succeeded", failure_reason: null };
    });
    const rs = await Promise.all([patch(o.id, { status: "REFUNDED", refundOnline: true, restock: false }), patch(o.id, { status: "REFUNDED", refundOnline: true, restock: false })]);
    expect(arrived).toBe(2); // genuinely overlapped
    const keys = new Set(refund.mock.calls.map((c) => c[2]));
    expect(keys).toEqual(new Set([`order-refund:${o.id}:${PI}`])); // Stripe would return the same refund for both
    expect(rs.map((r) => r.status).sort()).toEqual([200, 409]);
    const loser = rs.find((r) => r.status === 409)!;
    const body = (await loser.json()) as { error: { code: string; message: string } };
    expect(body.error.message).toMatch(/card refund was issued/i);
    expect(await statusOf(o.id)).toBe("REFUNDED");
    expect(await audits(o.id, "order.status")).toHaveLength(1); // one real status change
    expect(await audits(o.id, "order.stripe_refund")).toHaveLength(1); // one real refund = one audit entry, even though two requests got it
    expect(await prisma.orderNote.count({ where: { orderId: o.id, note: { contains: "re_test" } } })).toBe(1);
    expect(await prisma.payment.count({ where: { orderId: o.id, status: "REFUNDED" } })).toBe(1);
  });
});

describe("row lock: two genuinely overlapping transactions", () => {
  it("an update waits for a transaction holding the order lock, then acts on the latest committed state", async () => {
    const { o, variantId } = await order("PACKED");
    const stockBefore = (await prisma.productVariant.findUniqueOrThrow({ where: { id: variantId } })).stock;
    let locked!: () => void;
    const lockTaken = new Promise<void>((res) => (locked = res));
    let release!: () => void;
    const hold = new Promise<void>((res) => (release = res));
    let releasedAt = 0;

    // Transaction A: takes the row lock, moves the order to SHIPPED, and holds the lock until told to commit.
    const txA = prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT \`id\` FROM \`Order\` WHERE \`id\` = ${o.id} FOR UPDATE`;
      locked();
      await hold;
      await tx.order.update({ where: { id: o.id }, data: { status: "SHIPPED" } });
      releasedAt = Date.now();
    });
    await lockTaken;

    // Transaction B: an admin request to cancel the order (it saw PACKED). It must queue behind A.
    let bDoneAt = 0;
    const txB = patch(o.id, { status: "CANCELLED" }).then((r) => {
      bDoneAt = Date.now();
      return r;
    });
    const stillWaiting = await Promise.race([txB.then(() => false), new Promise<boolean>((res) => setTimeout(() => res(true), 900))]);
    expect(stillWaiting).toBe(true); // B cannot complete while A holds the lock

    // While A holds the lock, nothing of B has been written (reads outside the transaction still see the old committed state).
    expect(await statusOf(o.id)).toBe("PACKED");
    expect(await prisma.orderStatusHistory.count({ where: { orderId: o.id, status: "CANCELLED" } })).toBe(0);
    expect(await audits(o.id, "order.status")).toHaveLength(0);
    expect((await prisma.productVariant.findUniqueOrThrow({ where: { id: variantId } })).stock).toBe(stockBefore);

    release();
    await txA;
    const rb = await txB;
    expect(rb.status).toBe(200);
    expect(bDoneAt).toBeGreaterThanOrEqual(releasedAt); // B finished only after A released the lock

    // B saw A's committed SHIPPED, so the recorded transition is SHIPPED -> CANCELLED, never PACKED -> CANCELLED.
    const a = await audits(o.id, "order.status");
    expect(a).toHaveLength(1);
    expect(a[0].details).toMatchObject({ from: "SHIPPED", to: "CANCELLED" });
    expect(await statusOf(o.id)).toBe("CANCELLED");
    expect(await prisma.orderStatusHistory.count({ where: { orderId: o.id, status: "CANCELLED" } })).toBe(1);
    expect(await prisma.shipment.count({ where: { orderId: o.id } })).toBe(0); // no shipment row was produced by the cancel
    expect((await prisma.productVariant.findUniqueOrThrow({ where: { id: variantId } })).stock).toBe(stockBefore + 1); // stock restored exactly once
  });
});

describe("Stripe refund results (all mocked; nothing real is refunded)", () => {
  const stripeAudits = (id: string) => prisma.adminAuditLog.findMany({ where: { entityId: id, action: { startsWith: "order.stripe_refund" } }, orderBy: { createdAt: "asc" } });
  const refundBody = { status: "REFUNDED", refundOnline: true, restock: false };
  const unchanged = async (id: string) => {
    expect(await statusOf(id)).toBe("DELIVERED");
    const o = await prisma.order.findUniqueOrThrow({ where: { id } });
    expect(o.paymentStatus).toBe("PAID");
    expect(await prisma.payment.count({ where: { orderId: id, status: "PAID" } })).toBe(1);
    expect(await prisma.payment.count({ where: { orderId: id, status: "REFUNDED" } })).toBe(0);
  };

  it("succeeded: the order is marked Refunded and the refund id is audited once", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    refund.mockResolvedValue({ id: "re_ok_1", status: "succeeded", failure_reason: null });
    liveRefund.mockResolvedValue({ id: "re_ok_1", status: "succeeded", failure_reason: null, amount: o.total, currency: "pkr", payment_intent: PI });
    expect((await patch(o.id, refundBody)).status).toBe(200);
    expect(await statusOf(o.id)).toBe("REFUNDED");
    const a = await stripeAudits(o.id);
    expect(a.map((x) => x.action)).toEqual(["order.stripe_refund"]);
    expect(a[0].details).toMatchObject({ refundId: "re_ok_1", stripeStatus: "succeeded", amount: o.total, currency: "pkr", paymentIntent: PI });
  });

  it("pending: NOT marked Refunded, reported as pending, audited as pending (never as a completed refund); the same request later completes it", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    refund.mockResolvedValue({ id: "re_pend_1", status: "pending", failure_reason: null });
    const e = await errInfo(await patch(o.id, refundBody));
    expect([e.status, e.code]).toEqual([409, "REFUND_PENDING"]);
    expect(e.message).toMatch(/pending and not completed/i);
    expect(e.message).not.toMatch(/same idempotency key|repeats the same/i);
    await unchanged(o.id);
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_pending"]);
    expect((await patch(o.id, refundBody)).status).toBe(409); // asking again while still pending adds no second entry
    expect(await stripeAudits(o.id)).toHaveLength(1);
    // Stripe replays the cached ORIGINAL (pending) answer for the same key, but the live refund has now succeeded
    liveRefund.mockResolvedValue({ id: "re_pend_1", status: "succeeded", failure_reason: null, amount: o.total, currency: "pkr", payment_intent: PI });
    expect((await patch(o.id, refundBody)).status).toBe(200);
    expect(await statusOf(o.id)).toBe("REFUNDED");
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_pending", "order.stripe_refund"]);
    expect(new Set(refund.mock.calls.map((c) => c[2]))).toEqual(new Set([`order-refund:${o.id}:${PI}`]));
  });

  it("failed or canceled: NOT marked Refunded, nothing counted as a refund, and the admin is told how to recover", async () => {
    for (const status of ["failed", "canceled"]) {
      const { o } = await order("DELIVERED", { stripePaid: true });
      refund.mockResolvedValue({ id: `re_${status}`, status, failure_reason: "expired_or_canceled_card" });
      const e = await errInfo(await patch(o.id, refundBody));
      expect([e.status, e.code]).toEqual([409, "REFUND_FAILED"]);
      const msg = e.message;
      expect(msg).toMatch(/NOT marked Refunded/);
      expect(msg).toMatch(/24 hours/);
      expect(msg).toMatch(/Stripe Dashboard/);
      expect(msg).toMatch(/unticked/);
      await unchanged(o.id);
      expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_failed"]); // no "order.stripe_refund"
    }
  });

  it("a refund with no readable status is never treated as completed", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    refund.mockResolvedValue({ id: "re_unknown" });
    expect((await patch(o.id, refundBody)).status).toBe(409);
    await unchanged(o.id);
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_failed"]);
  });

  it("Stripe error (e.g. card declined): clear 502, nothing changed, no audit entry for a refund", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    refund.mockRejectedValue(new Error("This refund cannot be processed"));
    const e = await errInfo(await patch(o.id, refundBody));
    expect([e.status, e.code]).toEqual([502, "REFUND_ERROR"]);
    expect(e.message).toMatch(/24 hours/);
    await unchanged(o.id);
    expect(await stripeAudits(o.id)).toHaveLength(0);
  });

  it("cached failure: Stripe returns the same failed refund for the same key; retrying repeats the answer and adds no second audit entry", async () => {
    const { o } = await order("DELIVERED", { stripePaid: true });
    const cache = new Map<string, unknown>();
    refund.mockImplementation(async (_pi: string, _amt: unknown, key: string) => {
      if (!cache.has(key)) cache.set(key, { id: "re_cached", status: "failed", failure_reason: "insufficient_funds" });
      return cache.get(key);
    });
    for (let i = 0; i < 2; i++) {
      const r = await patch(o.id, refundBody);
      expect([r.status, await errCode(r)]).toEqual([409, "REFUND_FAILED"]);
    }
    expect(cache.size).toBe(1); // both requests used one key
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_failed"]);
    await unchanged(o.id);
    // recovery as instructed: mark Refunded WITHOUT the online refund (the admin refunded in the Stripe Dashboard)
    refund.mockClear();
    expect((await patch(o.id, { status: "REFUNDED", refundOnline: false, restock: false })).status).toBe(200);
    expect(refund).not.toHaveBeenCalled();
    expect(await statusOf(o.id)).toBe("REFUNDED");
  });
});

describe("a failed conditional CANCELLED update rolls everything back", () => {
  it("stock, coupon, payment, shipment, history and audit are all unchanged", async () => {
    const { o, variantId } = await order("PACKED");
    // give the order a coupon usage and a pending payment, so every side effect of cancelling has something to change
    const coupon = await prisma.coupon.create({ data: { code: `RB${Date.now()}${Math.floor(Math.random() * 1000)}`, type: "FIXED", value: 500, usedCount: 1 } });
    await prisma.couponUsage.create({ data: { couponId: coupon.id, orderId: o.id, email: o.email, discount: 500 } });
    await prisma.payment.updateMany({ where: { orderId: o.id }, data: { status: "PENDING" } });
    if (!(await prisma.payment.count({ where: { orderId: o.id } }))) await prisma.payment.create({ data: { orderId: o.id, provider: "COD", amount: o.total, status: "PENDING" } });

    const snap = async () => ({
      stock: (await prisma.productVariant.findUniqueOrThrow({ where: { id: variantId } })).stock,
      order: await prisma.order.findUniqueOrThrow({ where: { id: o.id } }),
      usage: await prisma.couponUsage.count({ where: { orderId: o.id } }),
      usedCount: (await prisma.coupon.findUniqueOrThrow({ where: { id: coupon.id } })).usedCount,
      payments: await prisma.payment.findMany({ where: { orderId: o.id }, orderBy: { id: "asc" } }),
      shipments: await prisma.shipment.count({ where: { orderId: o.id } }),
      history: await prisma.orderStatusHistory.count({ where: { orderId: o.id } }),
      inventory: await prisma.inventoryTransaction.count({ where: { variantId } }),
      audits: await prisma.adminAuditLog.count({ where: { entityId: o.id } }),
      notes: await prisma.orderNote.count({ where: { orderId: o.id } }),
    });
    const before = await snap();
    sendMail.mockClear(); // the order set-up above legitimately emailed; only the failed cancel below must stay silent

    // Make ONLY the final status-conditional update report "nothing matched", after all the cancel side effects have run.
    let stockRestoreRan = 0;
    const real = prisma.$transaction.bind(prisma);
    const spy = vi.spyOn(prisma, "$transaction").mockImplementation(((fn: (tx: unknown) => unknown, opts?: unknown) =>
      (real as (f: unknown, o?: unknown) => unknown)(
        (tx: Record<string, unknown>) =>
          fn(
            new Proxy(tx, {
              get: (t, k) => {
                if (k === "order")
                  return new Proxy(t.order as object, { get: (ot, ok) => (ok === "updateMany" ? async (args: { where: Record<string, unknown> }) => ("status" in args.where ? { count: 0 } : (ot as { updateMany: (a: unknown) => unknown }).updateMany(args)) : (ot as Record<string, unknown>)[ok as string]) });
                if (k === "productVariant")
                  return new Proxy(t.productVariant as object, { get: (pt, pk) => (pk === "update" ? (a: unknown) => (stockRestoreRan++, (pt as { update: (x: unknown) => unknown }).update(a)) : (pt as Record<string, unknown>)[pk as string]) });
                return t[k as string];
              },
            }),
          ),
        opts,
      )) as never);
    try {
      const r = await patch(o.id, { status: "CANCELLED", note: "customer asked", shipment: { courier: "Aramex", trackingNumber: "ARX1", trackingUrl: "", estimatedDelivery: "" } });
      expect([r.status, await errCode(r)]).toEqual([409, "CONFLICT"]);
    } finally {
      spy.mockRestore();
    }
    expect(stockRestoreRan).toBeGreaterThan(0); // the cancel side effects really ran inside the transaction before it was rejected

    const after = await snap();
    expect(after).toEqual(before);
    expect(after.order.status).toBe("PACKED");
    expect(after.order.stockRestored).toBe(false);
    expect(after.order.cancelledAt).toBeNull();
    expect(after.usedCount).toBe(1);
    expect(after.usage).toBe(1);
    expect(after.shipments).toBe(0);
    expect(sendMail).not.toHaveBeenCalled();
  });
});

describe("Stripe refund integrity (mocked; nothing real is refunded)", () => {
  const stripeAudits = (id: string) => prisma.adminAuditLog.findMany({ where: { entityId: id, action: { startsWith: "order.stripe_refund" } }, orderBy: { createdAt: "asc" } });
  const notes = (id: string) => prisma.orderNote.findMany({ where: { orderId: id, note: { startsWith: "Stripe refund" } } });
  const refundBody = { status: "REFUNDED", refundOnline: true, restock: false };
  const make = () => order("DELIVERED", { stripePaid: true });

  it("replay returns the cached pending answer but the live refund succeeded: Refunded only after live verification", async () => {
    const { o } = await make();
    refund.mockResolvedValue({ id: "re_r1", status: "pending", failure_reason: null }); // cached first answer, forever
    liveRefund.mockResolvedValue({ id: "re_r1", status: "succeeded", failure_reason: null, amount: o.total, currency: "pkr", payment_intent: PI });
    expect((await patch(o.id, refundBody)).status).toBe(200);
    expect(liveRefund).toHaveBeenCalledWith("re_r1"); // the ACTUAL refund id, not a guess
    expect(await statusOf(o.id)).toBe("REFUNDED");
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund"]);
  });

  it("live status still pending: not Refunded", async () => {
    const { o } = await make();
    refund.mockResolvedValue({ id: "re_r2", status: "succeeded", failure_reason: null }); // create says succeeded...
    liveRefund.mockResolvedValue({ id: "re_r2", status: "pending", failure_reason: null, amount: o.total, currency: "pkr", payment_intent: PI }); // ...live says pending
    const e = await errInfo(await patch(o.id, refundBody));
    expect([e.status, e.code]).toEqual([409, "REFUND_PENDING"]);
    expect(await statusOf(o.id)).toBe("DELIVERED");
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_pending"]);
  });

  it("live retrieval fails: order unchanged, accurate error, no audit claiming an outcome", async () => {
    const { o } = await make();
    liveRefund.mockRejectedValue(new Error("network down"));
    const e = await errInfo(await patch(o.id, refundBody));
    expect([e.status, e.code]).toEqual([502, "REFUND_STATUS_UNKNOWN"]);
    expect(e.message).toMatch(/could not be read/i);
    expect(e.message).toMatch(/no second refund/i);
    expect(await statusOf(o.id)).toBe("DELIVERED");
    expect(await stripeAudits(o.id)).toHaveLength(0);
  });

  it("idempotency key in use: clear transient conflict, nothing changed, no refund claimed", async () => {
    const { o } = await make();
    refund.mockRejectedValue(Object.assign(new Error("Keys for idempotent requests can only be used for one request at a time"), { type: "StripeIdempotencyError", code: "idempotency_key_in_use", statusCode: 409 }));
    const e = await errInfo(await patch(o.id, refundBody));
    expect([e.status, e.code]).toEqual([409, "REFUND_IN_PROGRESS"]);
    expect(e.message).toMatch(/still processing/i);
    expect(e.message).toMatch(/try again/i);
    expect(e.message).not.toMatch(/could not create the refund/i);
    expect(await statusOf(o.id)).toBe("DELIVERED");
    expect(await stripeAudits(o.id)).toHaveLength(0);
  });

  it("recording fails after Stripe success: explicit warning, refund not reported as failed, then safe recovery without a second refund", async () => {
    const { o } = await make();
    refund.mockResolvedValue({ id: "re_rec1", status: "succeeded", failure_reason: null });
    liveRefund.mockResolvedValue({ id: "re_rec1", status: "succeeded", failure_reason: null, amount: o.total, currency: "pkr", payment_intent: PI });
    const orig = prisma.$transaction.bind(prisma);
    let failNext = true;
    const spy = vi.spyOn(prisma, "$transaction").mockImplementation(((fn: unknown, ...rest: unknown[]) => {
      if (failNext && typeof fn === "function" && fn.toString().includes("adminAuditLog.findFirst")) {
        failNext = false;
        return Promise.reject(new Error("db down"));
      }
      return (orig as (...a: unknown[]) => unknown)(fn, ...rest);
    }) as never);
    const e = await errInfo(await patch(o.id, refundBody));
    spy.mockRestore();
    expect([e.status, e.code]).toEqual([500, "REFUND_RECORDING_FAILED"]);
    expect(e.message).toMatch(/SUCCEEDED/);
    expect(e.message).toMatch(/saving that .* failed/i);
    expect(e.message).toMatch(/not refund the card twice|will not refund/i);
    expect(e.message).not.toMatch(/refund failed|did not complete/i);
    expect(await statusOf(o.id)).toBe("DELIVERED"); // not marked yet, so the same action can finish the job
    expect(await stripeAudits(o.id)).toHaveLength(0);
    // recovery: same request again replays the same refund, re-reads it, records it ONCE and completes the order
    expect((await patch(o.id, refundBody)).status).toBe(200);
    expect(await statusOf(o.id)).toBe("REFUNDED");
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund"]);
    expect(await notes(o.id)).toHaveLength(1);
    expect(new Set(refund.mock.calls.map((c) => c[2]))).toEqual(new Set([`order-refund:${o.id}:${PI}`])); // one key = one Stripe refund
  });

  it("recording failure for a pending refund discloses both the Stripe outcome and the recording failure", async () => {
    const { o } = await make();
    refund.mockResolvedValue({ id: "re_rec2", status: "pending", failure_reason: null });
    const orig = prisma.$transaction.bind(prisma);
    const spy = vi.spyOn(prisma, "$transaction").mockImplementation(((fn: unknown, ...rest: unknown[]) => {
      if (typeof fn === "function" && fn.toString().includes("adminAuditLog.findFirst")) return Promise.reject(new Error("db down"));
      return (orig as (...a: unknown[]) => unknown)(fn, ...rest);
    }) as never);
    const e = await errInfo(await patch(o.id, refundBody));
    spy.mockRestore();
    expect([e.status, e.code]).toEqual([409, "REFUND_PENDING"]);
    expect(e.message).toMatch(/still pending/i);
    expect(e.message).toMatch(/could not be saved/i);
    expect(await statusOf(o.id)).toBe("DELIVERED");
  });

  it("records the amount Stripe reports (minor units) and the payment intent; an amount that does not cover the order is not a full refund", async () => {
    const { o } = await make();
    refund.mockResolvedValue({ id: "re_amt", status: "succeeded", failure_reason: null });
    liveRefund.mockResolvedValue({ id: "re_amt", status: "succeeded", failure_reason: null, amount: 7777, currency: "pkr", payment_intent: PI });
    const e = await errInfo(await patch(o.id, refundBody));
    expect([e.status, e.code]).toEqual([409, "REFUND_AMOUNT_MISMATCH"]);
    expect(await statusOf(o.id)).toBe("DELIVERED");
    const [a] = await stripeAudits(o.id);
    expect(a.details).toMatchObject({ refundId: "re_amt", amount: 7777, currency: "pkr", paymentIntent: PI }); // the real refund is still recorded truthfully
    expect((a.details as { amount: number }).amount).not.toBe(o.total);
  });

  it("manual refund: explicit marker in the status audit, no Stripe refund call", async () => {
    const { o } = await make();
    expect((await patch(o.id, { status: "REFUNDED", refundOnline: false, restock: false })).status).toBe(200);
    expect(refund).not.toHaveBeenCalled();
    expect(liveRefund).not.toHaveBeenCalled();
    const [a] = await audits(o.id, "order.status");
    expect(a.details).toMatchObject({ to: "REFUNDED", refundOnline: false, manualRefund: true, refundVerifiedByApp: false });
    expect(await stripeAudits(o.id)).toHaveLength(0);
  });

  it("repeating the same outcome never duplicates audit entries or notes; pending and succeeded stay separate", async () => {
    const { o } = await make();
    refund.mockResolvedValue({ id: "re_dup", status: "pending", failure_reason: null });
    for (let i = 0; i < 3; i++) expect((await patch(o.id, refundBody)).status).toBe(409);
    expect(await stripeAudits(o.id)).toHaveLength(1);
    expect(await notes(o.id)).toHaveLength(1);
    liveRefund.mockResolvedValue({ id: "re_dup", status: "succeeded", failure_reason: null, amount: o.total, currency: "pkr", payment_intent: PI });
    expect((await patch(o.id, refundBody)).status).toBe(200);
    expect((await stripeAudits(o.id)).map((x) => x.action)).toEqual(["order.stripe_refund_pending", "order.stripe_refund"]);
    expect(await notes(o.id)).toHaveLength(2);
  });
});

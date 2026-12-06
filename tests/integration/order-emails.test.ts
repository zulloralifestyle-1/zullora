import "../helpers/request-context";
import { beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { createOrder, markOrderPaid, updateOrderStatus } from "@/lib/services/orders";
import { _resetEmailTransport, retryFailedEmails } from "@/lib/email/mailer";
import { baseSeed, checkoutInput, makeProduct } from "../helpers/fixtures";

// A controllable stand-in for the SMTP server: every sendMail call is recorded, and can be made to fail.
const smtp = vi.hoisted(() => ({ sent: [] as { to: string; subject: string }[], fail: null as null | (Error & { responseCode?: number }) }));
vi.mock("nodemailer", () => ({
  default: {
    createTransport: () => ({
      sendMail: async (m: { to: string; subject: string }) => {
        if (smtp.fail) throw smtp.fail;
        smtp.sent.push({ to: m.to, subject: m.subject });
      },
    }),
  },
}));

const ADMIN = "owner-alerts@example.test";
const RUN = Date.now().toString(36);
const rows = (orderId: string) => prisma.emailLog.findMany({ where: { orderId }, orderBy: { createdAt: "asc" } });

beforeAll(async () => {
  await baseSeed();
});

beforeEach(() => {
  smtp.sent.length = 0;
  smtp.fail = null;
  process.env.SMTP_HOST = "smtp.test";
  process.env.SMTP_USER = "u";
  process.env.SMTP_PASSWORD = "p";
  process.env.ADMIN_NOTIFICATION_EMAIL = ADMIN;
  _resetEmailTransport();
});

const place = async (over: Record<string, unknown> = {}) => {
  const p = await makeProduct({ price: 15000, stock: 20 });
  return createOrder({ input: checkoutInput({ email: `buyer-${RUN}-${Math.random().toString(36).slice(2)}@example.test`, ...over }), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
};

describe("new order emails", () => {
  it("a COD order emails the customer and the store owner once each", async () => {
    const o = await place();
    const r = await rows(o.id);
    expect(r.map((x) => x.template).sort()).toEqual(["admin_new_order", "order_cod"]);
    expect(r.every((x) => x.status === "SENT")).toBe(true);
    expect(smtp.sent.map((m) => m.to).sort()).toEqual([o.email, ADMIN].sort());
    expect(smtp.sent.find((m) => m.to === o.email)!.subject).toContain("Received");
  });

  it("a guest without an email still alerts the store owner, and no customer email is attempted", async () => {
    const o = await place({ email: "" });
    const r = await rows(o.id);
    expect(r.map((x) => x.template)).toEqual(["admin_new_order"]);
  });

  it("a card order sends nothing until payment is verified, then payment-received + admin alert", async () => {
    const o = await place({ paymentMethod: "STRIPE" });
    expect(await rows(o.id)).toHaveLength(0);
    expect(await markOrderPaid({ orderId: o.id, providerRef: `cs_${RUN}`, amount: o.total, currency: "pkr" })).toBe(true);
    const r = await rows(o.id);
    expect(r.map((x) => x.template).sort()).toEqual(["admin_new_order", "payment_confirmed"]);
    // webhook + return-page both verify the same payment: it is only processed (and mailed) once
    await markOrderPaid({ orderId: o.id, providerRef: `cs_${RUN}`, amount: o.total, currency: "pkr" });
    expect(await rows(o.id)).toHaveLength(2);
  });

  it("an SMTP failure never fails the order; the failed email is kept for retry", async () => {
    smtp.fail = Object.assign(new Error("550 mailbox unavailable"), { responseCode: 550 });
    const o = await place();
    expect(o.id).toBeTruthy();
    const r = await rows(o.id);
    expect(r).toHaveLength(2);
    expect(r.every((x) => x.status === "FAILED" && x.html)).toBe(true);
    expect(r[0].error).not.toContain("example.test"); // addresses are masked in stored errors
  });
});

describe("status change emails", () => {
  it("notifyCustomer true: one email per real status change, none for a repeat", async () => {
    const o = await place();
    smtp.sent.length = 0;
    await updateOrderStatus(o.id, { status: "CONFIRMED", notifyCustomer: true }, { id: null });
    expect(smtp.sent.map((m) => m.subject).join()).toContain("Confirmed");
    expect(smtp.sent).toHaveLength(1);
    // same status again is rejected by the transition rules and must not email
    await expect(updateOrderStatus(o.id, { status: "CONFIRMED", notifyCustomer: true }, { id: null })).rejects.toBeTruthy();
    // a shipment-details-only save keeps the status and must not email either
    await updateOrderStatus(o.id, { status: "CONFIRMED", notifyCustomer: true, shipment: { estimatedDelivery: "2-3 days" } }, { id: null });
    expect(smtp.sent).toHaveLength(1);
    await updateOrderStatus(o.id, { status: "PROCESSING", notifyCustomer: true }, { id: null });
    expect(smtp.sent).toHaveLength(2);
    expect((await rows(o.id)).filter((x) => x.template === "order_confirmed")).toHaveLength(1);
  });

  it("notifyCustomer false sends nothing", async () => {
    const o = await place();
    smtp.sent.length = 0;
    await updateOrderStatus(o.id, { status: "CONFIRMED", notifyCustomer: false }, { id: null });
    expect(smtp.sent).toHaveLength(0);
    expect((await rows(o.id)).filter((x) => x.template === "order_confirmed")).toHaveLength(0);
  });
});

describe("retry", () => {
  it("re-sends a failed email after the 2-minute wait, exactly once", async () => {
    await prisma.emailLog.updateMany({ where: { status: { in: ["FAILED", "PENDING"] } }, data: { attempts: 99 } }); // leftovers from other tests are out of scope
    smtp.fail = Object.assign(new Error("421 try later"), { responseCode: 421 });
    const o = await place();
    expect((await rows(o.id)).every((x) => x.status === "FAILED")).toBe(true);
    smtp.fail = null;
    // too fresh: nothing happens
    const before = await retryFailedEmails();
    expect(before.sent).toBe(0);
    await prisma.emailLog.updateMany({ where: { orderId: o.id }, data: { updatedAt: new Date(Date.now() - 5 * 60_000) } });
    const res = await retryFailedEmails();
    expect(res.sent).toBe(2);
    expect((await rows(o.id)).every((x) => x.status === "SENT")).toBe(true);
    expect((await retryFailedEmails()).sent).toBe(0);
  });
});

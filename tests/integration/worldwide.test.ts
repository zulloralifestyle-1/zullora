import "../helpers/request-context";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { prisma } from "@/lib/db";
import { checkoutSchema } from "@/lib/validation";
import { createOrder, setInternationalShippingFee } from "@/lib/services/orders";
import { buildQuote } from "@/lib/services/commerce";
import { deliveryCityLine } from "@/lib/constants";
import { baseSeed, checkoutInput, makeProduct } from "../helpers/fixtures";

const intl = (over: Record<string, unknown> = {}) =>
  checkoutInput({ country: "GB", emirate: null, region: "Greater Manchester", postalCode: "M1 1AA", city: "Manchester", area: "", phone: "+44 7700 900123", paymentMethod: "INVOICE", ...over });

beforeAll(async () => {
  await baseSeed();
});
afterEach(() => vi.unstubAllGlobals());

describe("worldwide checkout validation", () => {
  it("accepts an international address paid after confirmation and normalises the phone", () => {
    const v = checkoutSchema.parse(intl());
    expect(v).toMatchObject({ country: "GB", emirate: null, region: "Greater Manchester", postalCode: "M1 1AA", phone: "+447700900123", paymentMethod: "INVOICE", area: "" });
    expect(checkoutSchema.parse(intl({ phone: "0044 7700 900123" })).phone).toBe("+447700900123");
  });

  it("requires pay-after-confirmation abroad and COD/card in Pakistan", () => {
    expect(checkoutSchema.safeParse(intl({ paymentMethod: "COD" })).success).toBe(false);
    expect(checkoutSchema.safeParse(intl({ paymentMethod: "STRIPE" })).success).toBe(false);
    expect(checkoutSchema.safeParse(checkoutInput({ paymentMethod: "INVOICE" })).success).toBe(false);
  });

  it("keeps Pakistan rules: emirate, area and a Pakistan phone are required", () => {
    expect(checkoutSchema.safeParse(checkoutInput({ emirate: null })).success).toBe(false);
    expect(checkoutSchema.safeParse(checkoutInput({ area: "" })).success).toBe(false);
    expect(checkoutSchema.safeParse(checkoutInput({ phone: "+447700900123" })).success).toBe(false);
    expect(checkoutSchema.parse(checkoutInput()).country).toBe("PK"); // default
  });

  it("rejects unknown countries and bad international phones", () => {
    expect(checkoutSchema.safeParse(intl({ country: "XX" })).success).toBe(false);
    expect(checkoutSchema.safeParse(intl({ phone: "12" })).success).toBe(false);
  });

  it("formats address lines for any country", () => {
    expect(deliveryCityLine({ city: "Punjab", country: "PK", emirate: "PUNJAB" })).toBe("Punjab, Pakistan");
    expect(deliveryCityLine({ city: "Lahore", country: "PK", emirate: "PUNJAB" })).toBe("Lahore, Punjab, Pakistan");
    expect(deliveryCityLine({ city: "Manchester", country: "GB", region: "Greater Manchester", postalCode: "M1 1AA" })).toBe("Manchester, Greater Manchester M1 1AA, United Kingdom");
  });
});

describe("international orders", () => {
  it("quotes international delivery as 'to be confirmed' with no fee or COD charge", async () => {
    const p = await makeProduct({ price: 20000, stock: 5 });
    const q = await buildQuote({ items: [{ variantId: p.variants[0].id, quantity: 1 }], country: "GB", paymentMethod: "COD" });
    expect(q.shippingPending).toBe(true);
    expect(q.totals).toMatchObject({ shippingFee: 0, codFee: 0, total: 20000 });
    const uae = await buildQuote({ items: [{ variantId: p.variants[0].id, quantity: 1 }], country: "PK", emirate: "PUNJAB" });
    expect(uae.shippingPending).toBe(false);
    expect(uae.totals.shippingFee).toBe(25000);
  });

  it("places an international order with the fee pending and an unpaid pay-after-confirmation payment", async () => {
    const p = await makeProduct({ price: 20000, stock: 5 });
    const o = await createOrder({ input: checkoutSchema.parse(intl()), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
    const full = await prisma.order.findUniqueOrThrow({ where: { id: o.id }, include: { payments: true, history: true } });
    expect(full).toMatchObject({ country: "GB", emirate: null, region: "Greater Manchester", postalCode: "M1 1AA", shippingFee: 0, shippingPending: true, total: 20000, paymentMethod: "INVOICE", paymentStatus: "UNPAID" });
    expect(full.payments[0]).toMatchObject({ provider: "INVOICE", status: "UNPAID", amount: 20000 });
    expect(full.history[0].note).toMatch(/delivery fee to be confirmed/);
  });

  it("lets the store confirm the delivery fee: total, VAT and payment amount are recalculated", async () => {
    const p = await makeProduct({ price: 20000, stock: 5 });
    const o = await createOrder({ input: checkoutSchema.parse(intl()), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
    const u = await setInternationalShippingFee(o.id, 8500, { id: null, name: "Test" });
    expect(u).toMatchObject({ shippingFee: 8500, shippingPending: false, total: 28500, vatAmount: 0 });
    expect((await prisma.payment.findFirstOrThrow({ where: { orderId: o.id } })).amount).toBe(28500);
    // can be corrected while unpaid
    expect((await setInternationalShippingFee(o.id, 6000, { id: null })).total).toBe(26000);
    // locked once paid
    await prisma.order.update({ where: { id: o.id }, data: { paymentStatus: "PAID" } });
    await expect(setInternationalShippingFee(o.id, 1000, { id: null })).rejects.toMatchObject({ code: "ALREADY_PAID" });
  });

  it("refuses the international fee action on Pakistan orders", async () => {
    const p = await makeProduct({ stock: 5 });
    const o = await createOrder({ input: checkoutSchema.parse(checkoutInput()), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
    await expect(setInternationalShippingFee(o.id, 1000, { id: null })).rejects.toMatchObject({ code: "NOT_INTERNATIONAL" });
  });

});

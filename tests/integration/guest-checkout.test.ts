import { jsonRequest, resetCookies } from "../helpers/request-context";
import { beforeAll, beforeEach, describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { checkoutSchema } from "@/lib/validation";
import { createOrder } from "@/lib/services/orders";
import { resetRateLimit } from "@/lib/rate-limit";
import * as cartItems from "@/app/api/cart/items/route";
import * as checkoutRoute from "@/app/api/checkout/route";
import * as trackRoute from "@/app/api/orders/track/route";
import { baseSeed, checkoutInput, makeProduct } from "../helpers/fixtures";

const RUN = Date.now().toString(36).toUpperCase();

beforeAll(async () => {
  await baseSeed();
});
beforeEach(() => {
  resetCookies();
  for (const k of ["track", "checkout", "cart"]) resetRateLimit(`${k}:unknown`);
});

/** Orders placed before email became required have email "" — build such an input for the legacy paths below. */
const noEmail = (overrides: Record<string, unknown> = {}) => ({ ...checkoutSchema.parse(checkoutInput({ email: `legacy-${RUN}@example.test`, ...overrides })), email: "" });

describe("guest checkout without an account", () => {
  it("requires an email (for order notifications) and validates it", () => {
    for (const email of ["", undefined, "  ", "not-an-email"]) expect(checkoutSchema.safeParse(checkoutInput({ email })).success).toBe(false);
    expect(checkoutSchema.parse(checkoutInput({ email: " Guest@Example.test " })).email).toBe("guest@example.test");
    expect(checkoutSchema.safeParse(checkoutInput({ email: `g-${RUN}@example.test`, phone: "" })).success).toBe(false); // phone stays required
  });

  it("rejects a guest checkout without email", async () => {
    const res = await checkoutRoute.POST(jsonRequest("/api/checkout", "POST", checkoutInput({ email: "", fullName: "Guest Shopper", phone: "03001112233" })), undefined as never);
    expect(res.status).toBe(422);
  });

  it("places a COD guest order with name, phone, address and email", async () => {
    const p = await makeProduct({ price: 10000, stock: 5 });
    const add = await cartItems.POST(jsonRequest("/api/cart/items", "POST", { variantId: p.variants[0].id, quantity: 1 }), undefined as never);
    expect(add.status).toBe(200);
    const res = await checkoutRoute.POST(jsonRequest("/api/checkout", "POST", checkoutInput({ email: `guest-${RUN}@example.test`, fullName: "Guest Shopper", phone: "03001112233" })), undefined as never);
    const body = await res.json();
    expect(res.status).toBe(201);
    const order = await prisma.order.findUniqueOrThrow({ where: { orderNumber: body.data.orderNumber } });
    expect(order).toMatchObject({ email: `guest-${RUN}@example.test`.toLowerCase(), userId: null, fullName: "Guest Shopper", paymentMethod: "COD" });
  });

  it("lets a guest track the order with order number + phone (any Pakistan format), but not with a wrong phone", async () => {
    const p = await makeProduct({ stock: 5 });
    const o = await createOrder({ input: noEmail({ phone: "03004445566" }), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
    for (const contact of ["03004445566", "+923004445566", "923004445566"]) {
      const r = await trackRoute.POST(jsonRequest("/api/orders/track", "POST", { orderNumber: o.orderNumber.toLowerCase(), contact }), undefined as never);
      expect(r.status).toBe(200);
      expect((await r.json()).data.url).toContain(`/order/${o.orderNumber}?t=`);
    }
    const bad = await trackRoute.POST(jsonRequest("/api/orders/track", "POST", { orderNumber: o.orderNumber, contact: "03009999999" }), undefined as never);
    expect(bad.status).toBe(404);
    // an order without email can never be matched by an email
    const noMail = await trackRoute.POST(jsonRequest("/api/orders/track", "POST", { orderNumber: o.orderNumber, contact: "x@example.test" }), undefined as never);
    expect(noMail.status).toBe(404);
  });

  it("still tracks by email (old form field name included)", async () => {
    const p = await makeProduct({ stock: 5 });
    const o = await createOrder({ input: checkoutSchema.parse(checkoutInput({ email: `track-${RUN}@example.test` })), items: [{ variantId: p.variants[0].id, quantity: 1 }], userId: null, ip: null });
    const r = await trackRoute.POST(jsonRequest("/api/orders/track", "POST", { orderNumber: o.orderNumber, email: `TRACK-${RUN}@example.test` }), undefined as never);
    expect(r.status).toBe(200);
  });

  it("enforces per-customer coupon limits for email-less guests by phone", async () => {
    await prisma.coupon.create({ data: { code: `GUEST-${RUN}`, type: "FIXED", value: 1000, perCustomerLimit: 1, isActive: true } });
    const p = await makeProduct({ price: 10000, stock: 10 });
    const item = [{ variantId: p.variants[0].id, quantity: 1 }];
    const input = (phone: string) => noEmail({ phone, couponCode: `GUEST-${RUN}` });
    await createOrder({ input: input("03007770001"), items: item, userId: null, ip: null });
    await expect(createOrder({ input: input("03007770001"), items: item, userId: null, ip: null })).rejects.toMatchObject({ code: "COUPON_INVALID" });
    await expect(createOrder({ input: input("03007770002"), items: item, userId: null, ip: null })).resolves.toBeTruthy();
  });
});

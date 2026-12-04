import { describe, expect, it } from "vitest";
import { prisma } from "@/lib/db";
import { couponInputSchema } from "@/lib/validation";
import { checkCoupon } from "@/lib/services/commerce";

const RUN = Date.now().toString(36).toUpperCase();
const day = 86_400_000;

describe("promo codes (admin-created, valid for a chosen period)", () => {
  it("a 10% code typed in any case works only between its start and end dates", async () => {
    const input = couponInputSchema.parse({ code: `zullora${RUN}`, type: "PERCENTAGE", value: 10, startsAt: new Date(Date.now() - day), endsAt: new Date(Date.now() + day) });
    expect(input.code).toBe(`ZULLORA${RUN}`); // saved in capitals
    const c = await prisma.coupon.create({ data: { code: input.code, type: "PERCENTAGE", value: 10, startsAt: input.startsAt, endsAt: input.endsAt } });
    const ok = await checkCoupon(`  zullora${RUN.toLowerCase()} `, {});
    expect(ok).toMatchObject({ ok: true, coupon: { type: "PERCENTAGE", value: 10 } });

    await prisma.coupon.update({ where: { id: c.id }, data: { startsAt: new Date(Date.now() + day), endsAt: new Date(Date.now() + 2 * day) } });
    expect(await checkCoupon(`ZULLORA${RUN}`, {})).toEqual({ ok: false, error: "This coupon is not active yet" });

    await prisma.coupon.update({ where: { id: c.id }, data: { startsAt: new Date(Date.now() - 3 * day), endsAt: new Date(Date.now() - day) } });
    expect(await checkCoupon(`ZULLORA${RUN}`, {})).toEqual({ ok: false, error: "This coupon has expired" });
  });
});

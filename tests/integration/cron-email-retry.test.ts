import "../helpers/request-context";
import { afterEach, describe, expect, it } from "vitest";
import { POST, GET } from "@/app/api/cron/email-retry/route";

const call = (auth?: string) => POST(new Request("http://localhost:3000/api/cron/email-retry", { method: "POST", headers: auth ? { authorization: auth } : {} }), { params: Promise.resolve({}) } as never);

describe("POST /api/cron/email-retry", () => {
  afterEach(() => {
    delete process.env.CRON_SECRET;
  });
  it("is closed when CRON_SECRET is not set", async () => {
    expect((await call("Bearer anything")).status).toBe(401);
  });
  it("rejects a missing or wrong secret", async () => {
    process.env.CRON_SECRET = "s3cret-value-1234567890-abcdef";
    expect((await call()).status).toBe(401);
    expect((await call("Bearer nope")).status).toBe(401);
    expect((await call("s3cret-value-1234567890-abcdef")).status).toBe(401);
  });
  it("runs with the right secret", async () => {
    process.env.CRON_SECRET = "s3cret-value-1234567890-abcdef";
    const res = await call("Bearer s3cret-value-1234567890-abcdef");
    expect(res.status).toBe(200);
    expect((await res.json()).data).toMatchObject({ checked: expect.any(Number), sent: expect.any(Number) });
  });
  it("does not answer GET", async () => {
    expect(GET().status).toBe(405);
  });
});

import { NextResponse } from "next/server";
import { fail, handler, ok } from "@/lib/api";
import { safeEqual } from "@/lib/auth/crypto";
import { retryFailedEmails } from "@/lib/email/mailer";

/**
 * POST /api/cron/email-retry — re-sends FAILED / abandoned PENDING emails older than 2 minutes (max attempts apply).
 * Call it every few minutes from a Hostinger cron job:  curl -X POST -H "Authorization: Bearer $CRON_SECRET" https://zullora.com/api/cron/email-retry
 */
export const POST = handler(async (req) => {
  const secret = process.env.CRON_SECRET;
  const given = /^Bearer (.+)$/i.exec(req.headers.get("authorization") ?? "")?.[1] ?? "";
  // Same answer whether the secret is missing, absent or wrong; compared in constant time.
  if (!secret || secret.length < 24 || !given || !safeEqual(given, secret)) return fail(401, "UNAUTHORIZED", "Unauthorized");
  return ok(await retryFailedEmails());
});

export const GET = () => NextResponse.json({ ok: false, error: { code: "METHOD_NOT_ALLOWED", message: "Use POST" } }, { status: 405 });

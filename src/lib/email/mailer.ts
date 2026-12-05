import "server-only";
import nodemailer, { type Transporter } from "nodemailer";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { isAuthLinkEmail } from "@/lib/email/labels";

let transporter: Transporter | null | undefined;

export function emailConfigured() {
  return Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASSWORD);
}

function getTransporter(): Transporter | null {
  if (transporter !== undefined) return transporter;
  if (!emailConfigured()) {
    transporter = null;
    return null;
  }
  const port = Number(process.env.SMTP_PORT || 465);
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: (process.env.SMTP_SECURE ?? (port === 465 ? "true" : "false")) === "true",
    auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASSWORD },
  });
  return transporter;
}

/** Test hook — forget the cached SMTP transport (after changing SMTP env vars). */
export function _resetEmailTransport() {
  transporter = undefined;
}

export type EmailMessage = { to: string; subject: string; html: string; text: string; template: string };
export type SendOptions = {
  /** Order this email belongs to (shown in the admin order's notification history). */
  orderId?: string;
  /**
   * Unique key for one notification, e.g. `order:<id>:status:SHIPPED`. A notification whose key was already
   * sent (or is being sent) is skipped, so repeated requests, double clicks or webhook retries never send twice.
   */
  dedupeKey?: string;
};
export type SendResult = "SENT" | "LOGGED" | "FAILED" | "INVALID" | "DUPLICATE";

const MAX_ATTEMPTS = 3;
const RETRY_DELAYS_MS = process.env.NODE_ENV === "test" ? [0, 0] : [800, 2500];
/** A PENDING row older than this is treated as abandoned (process crashed mid-send) and may be sent again. */
const STALE_PENDING_MS = 10 * 60_000;
const validAddress = (to: string) => z.string().email().max(191).safeParse(to.trim()).success;

/** Temporary problems worth retrying: network errors, timeouts, SMTP 4xx replies. 5xx (bad address, auth) are permanent. */
function isTransient(e: unknown) {
  const err = e as { code?: string; responseCode?: number };
  if (typeof err?.responseCode === "number") return err.responseCode >= 400 && err.responseCode < 500;
  return ["ETIMEDOUT", "ECONNECTION", "ECONNRESET", "ECONNREFUSED", "ESOCKET", "EDNS", "EAI_AGAIN", "ETLS"].includes(err?.code ?? "") || err?.code === undefined;
}

/** Error text safe to store/log: no credentials, no message bodies; e-mail addresses are masked. */
function safeError(e: unknown) {
  const err = e as { code?: string; responseCode?: number; message?: string };
  const msg = String(err?.message ?? "unknown error")
    .replace(/([?&](?:token|t)=)[^\s&"'<>]+/gi, "$1<hidden>") // never store sign-in / order-access tokens
    .replace(/[\w.+-]+@[\w-]+\.[\w.-]+/g, "<email>")
    .replace(/\b(password|passwd|pass|auth|secret|token)\b\s*[:=]\s*(?!<hidden>)\S+/gi, "$1=<hidden>");
  return [err?.code, err?.responseCode, msg].filter(Boolean).join(" ").slice(0, 480);
}

const sleep = (ms: number) => (ms > 0 ? new Promise((r) => setTimeout(r, ms)) : Promise.resolve());

/** Sends with up to MAX_ATTEMPTS tries for temporary failures. Never throws. */
async function deliver(t: Transporter, msg: EmailMessage): Promise<{ ok: true; attempts: number } | { ok: false; error: string; attempts: number }> {
  let last: unknown;
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      await t.sendMail({
        from: process.env.EMAIL_FROM || "ZULLORA <contact@zullora.com>",
        to: msg.to.trim(),
        subject: msg.subject,
        html: msg.html,
        text: msg.text,
      });
      return { ok: true, attempts: attempt };
    } catch (e) {
      last = e;
      if (!isTransient(e) || attempt === MAX_ATTEMPTS) return { ok: false, error: safeError(e), attempts: attempt };
      await sleep(RETRY_DELAYS_MS[attempt - 1] ?? 2500);
    }
  }
  return { ok: false, error: safeError(last), attempts: MAX_ATTEMPTS };
}

/**
 * Sends an email through the outbox. Never throws — email problems must never break checkout or order updates.
 *  1. A log row is written first (status PENDING, with the message so it can be retried later).
 *  2. With a dedupeKey, a notification that was already sent/queued is skipped ("DUPLICATE").
 *  3. Invalid addresses are recorded as INVALID and not sent. Without SMTP settings the email is recorded as LOGGED.
 *  4. Temporary SMTP failures are retried; the final outcome (SENT / FAILED) is stored on the row.
 */
export async function sendEmail(msg: EmailMessage, opts: SendOptions = {}): Promise<SendResult> {
  if (!msg.to?.trim()) return "INVALID"; // e.g. an old guest order without an email address
  try {
    const row = await claim(msg, opts);
    if (!row) return "DUPLICATE";
    return await attempt(row.id, msg);
  } catch (e) {
    console.error("[email] outbox error", safeError(e));
    return "FAILED";
  }
}

/** Creates (or, for a failed/abandoned notification with the same key, re-claims) the outbox row. Returns null for duplicates. */
async function claim(msg: EmailMessage, opts: SendOptions) {
  // Sign-in-link emails (verify / password reset) are never copied into the database: the copy would hold a
  // working token in plain text (AuthToken only stores its hash). They are sent from memory and not retryable.
  const keepCopy = !isAuthLinkEmail(msg.template);
  const data = {
    to: msg.to.trim().slice(0, 191),
    subject: msg.subject.slice(0, 255),
    template: msg.template.slice(0, 60),
    orderId: opts.orderId ?? null,
    html: keepCopy ? msg.html : null,
    text: keepCopy ? msg.text : null,
  };
  if (!opts.dedupeKey) return prisma.emailLog.create({ data: { ...data, status: "PENDING" } });
  const key = opts.dedupeKey.slice(0, 160);
  try {
    return await prisma.emailLog.create({ data: { ...data, status: "PENDING", dedupeKey: key } });
  } catch (e) {
    if ((e as { code?: string })?.code !== "P2002") throw e; // unique violation = this notification already exists
  }
  // Only a FAILED notification, or one stuck in PENDING after a crash, may be taken over — atomically, so two
  // concurrent requests can't both send it.
  const taken = await prisma.emailLog.updateMany({
    where: { dedupeKey: key, OR: [{ status: "FAILED" }, { status: "PENDING", updatedAt: { lt: new Date(Date.now() - STALE_PENDING_MS) } }] },
    data: { ...data, status: "PENDING", error: null },
  });
  if (!taken.count) return null;
  return prisma.emailLog.findUnique({ where: { dedupeKey: key } });
}

async function attempt(id: string, msg: EmailMessage): Promise<SendResult> {
  if (!validAddress(msg.to)) {
    await prisma.emailLog.update({ where: { id }, data: { status: "INVALID", error: "Invalid recipient email address", html: null, text: null } });
    return "INVALID";
  }
  const t = getTransporter();
  if (!t) {
    if (process.env.NODE_ENV !== "test") console.info(`[email:not-configured] template=${msg.template} (set SMTP_HOST, SMTP_USER and SMTP_PASSWORD to send)`);
    await prisma.emailLog.update({ where: { id }, data: { status: "LOGGED", error: "SMTP is not configured — email not sent" } }); // copy kept: can be sent with "Retry" once SMTP is set
    return "LOGGED";
  }
  const res = await deliver(t, msg);
  if (res.ok) {
    await prisma.emailLog.update({ where: { id }, data: { status: "SENT", error: null, sentAt: new Date(), attempts: { increment: res.attempts }, html: null, text: null } });
    return "SENT";
  }
  console.error(`[email] send failed template=${msg.template} attempts=${res.attempts}: ${res.error}`);
  await prisma.emailLog.update({ where: { id }, data: { status: "FAILED", error: res.error, attempts: { increment: res.attempts } } });
  return "FAILED";
}

/** Total delivery attempts (each send already retries up to MAX_ATTEMPTS times) after which the cron stops trying a row. */
export const MAX_TOTAL_ATTEMPTS = 9;
/** Rows younger than this may still be in flight in the request that created them. */
const RETRY_MIN_AGE_MS = 2 * 60_000;

/**
 * Re-sends FAILED notifications (and PENDING ones left behind by a crash) that are older than 2 minutes, oldest first.
 * Only rows that still hold a copy of the message and have attempts left are touched; each is claimed atomically so
 * two overlapping runs can never send the same row twice. Returns what happened, for the cron response.
 */
export async function retryFailedEmails(limit = 25) {
  const cutoff = new Date(Date.now() - RETRY_MIN_AGE_MS);
  const rows = await prisma.emailLog.findMany({
    where: {
      status: { in: ["FAILED", "PENDING"] },
      updatedAt: { lt: cutoff },
      attempts: { lt: MAX_TOTAL_ATTEMPTS },
      html: { not: null },
    },
    orderBy: { updatedAt: "asc" },
    take: limit,
  });
  const out = { checked: rows.length, sent: 0, failed: 0, skipped: 0 };
  for (const r of rows) {
    const taken = await prisma.emailLog.updateMany({ where: { id: r.id, status: r.status, updatedAt: r.updatedAt }, data: { status: "PENDING", error: null } });
    if (!taken.count) {
      out.skipped++;
      continue;
    }
    const res = await attempt(r.id, { to: r.to, subject: r.subject, html: r.html ?? "", text: r.text ?? "", template: r.template });
    if (res === "SENT") out.sent++;
    else out.failed++;
  }
  return out;
}

/** Admin "Send test email": sends one short message right now (no dedupe) and reports the real outcome. */
export async function sendTestEmail(to: string): Promise<{ result: SendResult; error: string | null }> {
  const msg: EmailMessage = {
    to,
    subject: "ZULLORA test email",
    template: "admin_test",
    html: `<p style="font-family:Helvetica,Arial,sans-serif">This is a test email from your ZULLORA store admin panel. If you can read this, your SMTP settings work and order emails will be delivered.</p>`,
    text: "This is a test email from your ZULLORA store admin panel. If you can read this, your SMTP settings work and order emails will be delivered.",
  };
  const result = await sendEmail(msg);
  if (result === "SENT" || result === "DUPLICATE") return { result, error: null };
  const row = await prisma.emailLog.findFirst({ where: { to: to.trim().slice(0, 191), template: "admin_test" }, orderBy: { createdAt: "desc" }, select: { error: true } });
  return { result, error: row?.error ?? null };
}

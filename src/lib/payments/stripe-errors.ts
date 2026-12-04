/**
 * Stripe answers a request whose idempotency key is still being processed by another request with an
 * "idempotency_key_in_use" / "lock_timeout" error. That is a temporary conflict, not a failed refund.
 */
export function isIdempotencyInProgress(e: unknown): boolean {
  const x = e as { code?: string; type?: string; rawType?: string; statusCode?: number; message?: string } | null;
  if (!x || typeof x !== "object") return false;
  if (x.code === "idempotency_key_in_use" || x.code === "lock_timeout") return true;
  const idem = x.type === "StripeIdempotencyError" || x.rawType === "idempotency_error";
  return idem && (x.statusCode === 409 || /in use|in progress|being processed|concurrent/i.test(x.message ?? ""));
}

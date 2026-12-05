/** Display names for EmailLog rows (admin Email log + order page). Shared so both show the same wording. */
export type EmailAudience = "customer-order" | "admin-order" | "customer-status" | "admin-other" | "account";

export const EMAIL_TYPES: Record<string, { label: string; audience: EmailAudience }> = {
  order_cod: { label: "Order received", audience: "customer-order" },
  order_received: { label: "Order received", audience: "customer-order" },
  order_confirmation: { label: "Order received", audience: "customer-order" },
  payment_confirmed: { label: "Payment received", audience: "customer-order" },
  admin_new_order: { label: "New order alert", audience: "admin-order" },
  order_confirmed: { label: "Status: Confirmed", audience: "customer-status" },
  order_processing: { label: "Status: Being prepared", audience: "customer-status" },
  order_packed: { label: "Status: Packing Complete", audience: "customer-status" },
  order_shipped: { label: "Status: Shipped", audience: "customer-status" },
  order_out_for_delivery: { label: "Status: Out for delivery", audience: "customer-status" },
  order_delivered: { label: "Status: Delivered", audience: "customer-status" },
  order_cancelled: { label: "Status: Cancelled", audience: "customer-status" },
  order_refunded: { label: "Status: Refunded", audience: "customer-status" },
  order_status: { label: "Status update", audience: "customer-status" },
  admin_contact: { label: "Contact form message", audience: "admin-other" },
  admin_test: { label: "Test email", audience: "admin-other" },
  admin_data_request: { label: "Data deletion request", audience: "admin-other" },
  welcome: { label: "Welcome / verify email", audience: "account" },
  verify_email: { label: "Verify email", audience: "account" },
  password_reset: { label: "Password reset", audience: "account" },
};

export const AUDIENCE_LABELS: Record<EmailAudience, string> = {
  "customer-order": "Customer · order",
  "admin-order": "Admin · new order",
  "customer-status": "Customer · status update",
  "admin-other": "Admin · other",
  account: "Customer · account",
};

export const emailTypeLabel = (template: string) => EMAIL_TYPES[template]?.label ?? template;
export const emailAudience = (template: string): EmailAudience | null => EMAIL_TYPES[template]?.audience ?? null;
export const templatesFor = (a: EmailAudience) => Object.entries(EMAIL_TYPES).filter(([, v]) => v.audience === a).map(([k]) => k);

export const EMAIL_STATUS_LABELS: Record<string, string> = { SENT: "Sent", PENDING: "Sending", FAILED: "Failed", LOGGED: "Not sent (SMTP off)", INVALID: "Invalid address" };
export const EMAIL_STATUS_TONE: Record<string, string> = {
  SENT: "bg-[#e7f5ec] text-[#1d6b3a]",
  PENDING: "bg-[#fff4e0] text-[#8a5a00]",
  FAILED: "bg-[#fdeaea] text-[#a32020]",
  LOGGED: "bg-sand text-charcoal",
  INVALID: "bg-[#fdeaea] text-[#a32020]",
};
/**
 * Emails that contain a working sign-in link (email verification / password reset, customers and staff).
 * No copy of them is ever stored, so they can never be re-sent from the Email log — the person simply
 * requests a fresh link, which also invalidates nothing else and keeps tokens out of the database.
 */
export const AUTH_LINK_TEMPLATES: ReadonlySet<string> = new Set(["welcome", "verify_email", "password_reset"]);
export const isAuthLinkEmail = (template: string) => AUTH_LINK_TEMPLATES.has(template);

/** Only these can be re-sent (a copy of the message is kept until delivery). Sign-in-link emails never can. */
export const isRetryable = (status: string, template: string) => (status === "FAILED" || status === "LOGGED") && !isAuthLinkEmail(template);

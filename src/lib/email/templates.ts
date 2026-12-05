import { formatPKR } from "@/lib/money";
import { absoluteUrl } from "@/lib/utils";
import { deliveryCityLine, ORDER_STATUS_LABELS, PAYMENT_METHOD_LABELS, PAYMENT_STATUS_LABELS, type OrderStatusValue } from "@/lib/constants";

const esc = (s: string | null | undefined) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

function layout(title: string, bodyHtml: string, preheader = "") {
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(title)}</title></head>
<body style="margin:0;background:#FFFFFF;font-family:Helvetica,Arial,sans-serif;color:#0A0A0A">
<span style="display:none;max-height:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#FFFFFF;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#ffffff;border:1px solid #E5E5E5">
<tr><td style="background:#edece7;padding:22px;text-align:center">
<img src="${absoluteUrl("/brand/zullora-logo-email.jpg")}" width="260" alt="ZULLORA" style="display:inline-block;width:260px;max-width:100%;height:auto;border:0;color:#0A0A0A;font-family:Helvetica,Arial,sans-serif;font-size:20px;letter-spacing:4px"></td></tr>
<tr><td style="padding:32px 28px;font-size:15px;line-height:1.6">${bodyHtml}</td></tr>
<tr><td style="padding:20px 28px;background:#FFFFFF;font-size:12px;color:#6b6b6b;text-align:center;line-height:1.6">
ZULLORA · Luxury lifestyle in Pakistan<br>
WhatsApp / Phone: +92 341 5219594 · <a href="mailto:contact@zullora.com" style="color:#0A0A0A">contact@zullora.com</a><br>
<a href="${absoluteUrl("/")}" style="color:#0A0A0A">${esc(absoluteUrl("/").replace(/^https?:\/\//, "").replace(/\/$/, ""))}</a></td></tr>
</table></td></tr></table></body></html>`;
}

const button = (href: string, label: string) =>
  `<p style="margin:28px 0"><a href="${esc(href)}" style="background:#0A0A0A;color:#FFFFFF;text-decoration:none;padding:14px 28px;display:inline-block;letter-spacing:2px;font-size:13px;text-transform:uppercase">${esc(label)}</a></p>`;

const h1 = (t: string) => `<h1 style="font-family:Georgia,serif;font-weight:normal;font-size:24px;margin:0 0 16px">${esc(t)}</h1>`;

export type OrderEmailData = {
  id: string;
  orderNumber: string;
  accessToken: string;
  fullName: string;
  email: string;
  phone: string;
  emirate: string | null;
  country: string;
  region: string | null;
  postalCode: string | null;
  city: string;
  area: string;
  street: string;
  building: string;
  apartment: string | null;
  paymentMethod: string;
  paymentStatus: string;
  status: string;
  subtotal: number;
  discountTotal: number;
  shippingFee: number;
  shippingPending?: boolean;
  codFee: number;
  vatAmount: number;
  vatInclusive: boolean;
  total: number;
  createdAt: Date;
  items: { productName: string; size: string | null; color: string | null; quantity: number; unitPrice: number; lineTotal: number; image?: string | null; sku?: string | null }[];
  shipment?: { courier: string | null; trackingNumber: string | null; trackingUrl: string | null } | null;
};

export function orderLink(o: { orderNumber: string; accessToken: string }) {
  return absoluteUrl(`/order/${encodeURIComponent(o.orderNumber)}?t=${encodeURIComponent(o.accessToken)}`);
}

const BRAND = "Zullora";
const fmtDate = (d: Date) =>
  new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Karachi", day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", hour12: true }).format(d) + " (Pakistan time)";
const imgUrl = (src: string | null | undefined) => (src ? (/^https?:\/\//i.test(src) ? src : absoluteUrl(src)) : null);
const payLabel = (m: string) => PAYMENT_METHOD_LABELS[m] ?? m;
const statusLabel = (s: string) => ORDER_STATUS_LABELS[s as OrderStatusValue] ?? s;

/** Small "label: value" panel (order number, status, payment …). Values must already be HTML-escaped. */
function infoBox(rows: [string, string][]) {
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:18px 0;background:#F7F3EC;border:1px solid #EADFCB">${rows
    .map(([k, v]) => `<tr><td style="padding:9px 14px;font-size:13px;color:#6b6b6b;width:42%">${esc(k)}</td><td style="padding:9px 14px;font-size:14px;font-weight:bold;color:#0A0A0A;word-break:break-word">${v}</td></tr>`)
    .join("")}</table>`;
}

function addressText(o: OrderEmailData) {
  return [o.fullName, [o.building, o.apartment].filter(Boolean).join(", "), o.street, o.area, deliveryCityLine(o)]
    .filter((x) => x && String(x).trim())
    .map((x) => esc(String(x)))
    .join("<br>");
}

/** Products (with photos where the email app shows them), totals and delivery address. */
function orderTable(o: OrderEmailData, opts: { showAddress?: boolean } = {}) {
  const rows = o.items
    .map((i) => {
      const img = imgUrl(i.image);
      return `<tr>
<td style="padding:12px 0;border-bottom:1px solid #eee;width:64px;vertical-align:top">${img ? `<img src="${esc(img)}" width="56" height="75" alt="" style="display:block;width:56px;height:75px;object-fit:cover;border:0;background:#f2f2f2">` : ""}</td>
<td style="padding:12px 10px;border-bottom:1px solid #eee;vertical-align:top;font-size:14px">${esc(i.productName)}<div style="font-size:12px;color:#777;margin-top:3px">${[i.size && `Size: ${esc(i.size)}`, i.color && `Colour: ${esc(i.color)}`, `Qty: ${i.quantity}`, `${formatPKR(i.unitPrice)} each`].filter(Boolean).join(" · ")}</div></td>
<td style="padding:12px 0;border-bottom:1px solid #eee;text-align:right;white-space:nowrap;vertical-align:top;font-size:14px">${formatPKR(i.lineTotal)}</td></tr>`;
    })
    .join("");
  const line = (label: string, value: string, bold = false) => {
    const st = bold ? "font-weight:bold;font-size:16px;border-top:1px solid #0A0A0A;padding:10px 0 4px" : "color:#555;font-size:14px;padding:5px 0";
    return `<tr><td colspan="2" style="${st}">${label}</td><td style="${st};text-align:right;white-space:nowrap">${value}</td></tr>`;
  };
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:16px 0">${rows}
${line("Subtotal", formatPKR(o.subtotal))}
${o.discountTotal ? line("Discount", "−" + formatPKR(o.discountTotal)) : ""}
${line("Delivery", o.shippingPending ? "To be confirmed" : o.shippingFee ? formatPKR(o.shippingFee) : "Free")}
${o.codFee ? line("Cash on Delivery fee", formatPKR(o.codFee)) : ""}
${o.vatAmount ? line(o.vatInclusive ? "Sales tax (included)" : "Sales tax", formatPKR(o.vatAmount)) : ""}
${line("Total (PKR)", formatPKR(o.total), true)}</table>
${opts.showAddress === false ? "" : `<p style="font-size:14px;color:#333;margin:18px 0 0;line-height:1.6"><strong>Delivery address</strong><br>${addressText(o)}<br>${esc(o.phone)}</p>`}`;
}

const toText = (html: string) =>
  html
    .replace(/<style[\s\S]*?<\/style>/g, "")
    .replace(/<br\s*\/?>/g, "\n")
    .replace(/<\/(p|tr|h1|div)>/g, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\n{3,}/g, "\n\n")
    .trim();

function build(template: string, to: string, subject: string, body: string, preheader?: string) {
  const html = layout(subject, body, preheader);
  return { to, subject, html, text: toText(body), template };
}

// ───────────── Account emails ─────────────

export function welcomeEmail(to: string, name: string, verifyUrl: string) {
  return build(
    "welcome",
    to,
    "Welcome to ZULLORA — please verify your email",
    `${h1(`Welcome, ${name}`)}<p>Thank you for creating your ZULLORA account. Please confirm your email address to secure your account.</p>${button(verifyUrl, "Verify email")}<p style="font-size:13px;color:#777">This link expires in 48 hours. If you did not create an account, you can ignore this email.</p>`,
    "Confirm your email address",
  );
}

export function verifyEmail(to: string, name: string, verifyUrl: string) {
  return build(
    "verify_email",
    to,
    "Verify your email address",
    `${h1("Confirm your email")}<p>Hi ${esc(name)}, please confirm your email address for your ZULLORA account.</p>${button(verifyUrl, "Verify email")}<p style="font-size:13px;color:#777">This link expires in 48 hours.</p>`,
  );
}

export function passwordResetEmail(to: string, name: string, resetUrl: string) {
  return build(
    "password_reset",
    to,
    "Reset your ZULLORA password",
    `${h1("Password reset")}<p>Hi ${esc(name)}, we received a request to reset your password.</p>${button(resetUrl, "Choose a new password")}<p style="font-size:13px;color:#777">This link expires in 1 hour and can be used once. If you did not request this, you can safely ignore this email — your password will not change.</p>`,
  );
}

// ───────────── Order emails ─────────────

/** Customer — sent right after the order is placed (COD / pay-later). "Received", not yet "confirmed". */
export function orderConfirmationEmail(o: OrderEmailData) {
  const cod = o.paymentMethod === "COD";
  const intl = o.paymentMethod === "INVOICE";
  return build(
    cod ? "order_cod" : "order_received",
    o.email,
    `We Have Received Your Order – ${BRAND}`,
    `${h1("We have received your order")}<p>Hi ${esc(o.fullName)},</p>
<p>Thank you for shopping with ${BRAND}. We have successfully received your order. Our team will review and confirm your order shortly.</p>
${infoBox([["Order number", esc(o.orderNumber)], ["Order date", esc(fmtDate(o.createdAt))], ["Order status", esc(statusLabel(o.status))], ["Payment method", esc(payLabel(o.paymentMethod))]])}
${intl ? `<p>Thank you for your international order. <strong>Nothing has been charged yet.</strong> We will contact you on ${esc(o.phone)} or by email with the international delivery fee and your final total, then share how to pay.</p>` : cod ? `<p>You chose <strong>Cash on Delivery</strong>. Please keep <strong>${formatPKR(o.total)}</strong> ready for the courier. Our team may call you on ${esc(o.phone)} to confirm your order.</p>` : ""}
${orderTable(o)}${button(orderLink(o), "View & track your order")}`,
    `Order ${o.orderNumber} received — we'll confirm it shortly`,
  );
}

/** Customer — online payment verified (the order is confirmed automatically at that point). */
export function paymentConfirmedEmail(o: OrderEmailData) {
  return build(
    "payment_confirmed",
    o.email,
    `Payment Received – Your Order Is Confirmed – ${BRAND}`,
    `${h1("Payment received")}<p>Hi ${esc(o.fullName)}, thank you for shopping with ${BRAND}. Your payment of <strong>${formatPKR(o.total)}</strong> for order <strong>${esc(o.orderNumber)}</strong> has been received and your order is confirmed.</p>
${infoBox([["Order number", esc(o.orderNumber)], ["Order status", esc(statusLabel(o.status))], ["Payment", `${esc(payLabel(o.paymentMethod))} · Paid`]])}${orderTable(o)}${button(orderLink(o), "View & track your order")}`,
  );
}

type StatusCopy = { template: string; subject: string; heading: string; body: (o: OrderEmailData) => string };
const STATUS_COPY: Partial<Record<OrderStatusValue, StatusCopy>> = {
  CONFIRMED: { template: "order_confirmed", subject: "Your Order Has Been Confirmed", heading: "Your order is confirmed", body: () => "Good news — your order has been confirmed. We will start preparing it for delivery shortly." },
  PROCESSING: { template: "order_processing", subject: "Your Order Is Being Prepared", heading: "We're preparing your order", body: () => "Our team is now carefully preparing your order for dispatch." },
  PACKED: { template: "order_packed", subject: "Your Order Has Been Packed", heading: "Your order is packed", body: () => "Your order has been packed and will be handed to the courier soon." },
  SHIPPED: { template: "order_shipped", subject: "Your Order Has Been Shipped", heading: "Your order is on its way", body: () => "Your order has been dispatched and handed over to our courier." },
  OUT_FOR_DELIVERY: { template: "order_out_for_delivery", subject: "Your Order Is Out for Delivery", heading: "Out for delivery", body: (o) => `Your order is out for delivery. Please keep your phone (${esc(o.phone)}) reachable.` },
  DELIVERED: { template: "order_delivered", subject: "Your Order Has Been Delivered", heading: "Your order has been delivered", body: () => `Your order has been successfully delivered. We hope you love it — thank you for shopping with ${BRAND}.` },
  CANCELLED: {
    template: "order_cancelled",
    subject: "Your Order Has Been Cancelled",
    heading: "Your order has been cancelled",
    // Only mention a refund the payment records actually support — never claim one that hasn't happened.
    body: (o) =>
      `Your order has been cancelled.${
        o.paymentStatus === "REFUNDED"
          ? " The refund for this order has been processed to your original payment method; banks can take a few business days to show it."
          : o.paymentStatus === "PAID" || o.paymentStatus === "PARTIALLY_REFUNDED"
            ? " As this order was paid online, our team will contact you about the refund."
            : ""
      } If you have any questions, reply to this email or message us on WhatsApp.`,
  },
  REFUNDED: { template: "order_refunded", subject: "Your Refund Has Been Processed", heading: "Refund processed", body: () => "A refund for your order has been processed to your original payment method. Depending on your bank it can take several business days to appear." },
};

/** Customer — sent when the admin changes the order status. */
/**
 * Shown (instead of the usual line) on the shipping notice that follows a Super Admin recovery, and only when the customer
 * really received the earlier one. It states only what is known: the earlier notice was premature and the order is now
 * marked as shipped — it does not claim a courier handover.
 */
export const PREMATURE_SHIPPING_NOTICE =
  "Please disregard the earlier shipping notification we sent for this order — it was sent before your order was ready to ship. We apologise for the confusion. Your order is now marked as shipped; any courier and tracking details are shown below.";

export function orderStatusEmail(o: OrderEmailData, status: OrderStatusValue, note?: string | null, opts: { afterRecovery?: boolean } = {}) {
  const base: StatusCopy = STATUS_COPY[status] ?? { template: "order_status", subject: `Order Update: ${statusLabel(status)}`, heading: statusLabel(status), body: () => "" };
  const copy: StatusCopy =
    opts.afterRecovery && status === "SHIPPED"
      ? { ...base, subject: "Update: Your Order Has Been Shipped", heading: "Your order has been shipped", body: () => esc(PREMATURE_SHIPPING_NOTICE) }
      : base;
  const s = o.shipment;
  // Real courier data only (a Century Express consignment number is stored as the tracking number).
  const trackRows: [string, string][] = [];
  if ((status === "SHIPPED" || status === "OUT_FOR_DELIVERY") && s) {
    if (s.courier) trackRows.push(["Courier", esc(s.courier)]);
    if (s.trackingNumber) trackRows.push(["Tracking number / AWB", esc(s.trackingNumber)]);
    if (s.trackingUrl) trackRows.push(["Track with courier", `<a href="${esc(s.trackingUrl)}" style="color:#0A0A0A">${esc(s.trackingUrl.replace(/^https?:\/\//, "").slice(0, 60))}</a>`]);
  }
  return build(
    copy.template,
    o.email,
    `${copy.subject} – ${BRAND}`,
    `${h1(copy.heading)}<p>Hi ${esc(o.fullName)},</p><p>${copy.body(o)}</p>
${infoBox([["Order number", esc(o.orderNumber)], ["Order status", esc(statusLabel(status))], ["Payment method", esc(payLabel(o.paymentMethod))]])}${trackRows.length ? infoBox(trackRows) : ""}
${note ? `<p style="font-size:14px;color:#555;border-left:3px solid #C5A059;padding-left:12px">${esc(note)}</p>` : ""}
${orderTable(o, { showAddress: status !== "CANCELLED" })}${button(orderLink(o), status === "SHIPPED" || status === "OUT_FOR_DELIVERY" ? "Track your order" : "View your order")}`,
    `Order ${o.orderNumber}: ${statusLabel(status)}`,
  );
}

/** Store owner — one email per NEW order (status changes do not notify the admin). */
export function adminNewOrderEmail(to: string, o: OrderEmailData) {
  return build(
    "admin_new_order",
    to,
    `New Order ${o.orderNumber} – ${formatPKR(o.total)} (${payLabel(o.paymentMethod)})`,
    `${h1("New order received")}
${infoBox([
  ["Order number", esc(o.orderNumber)],
  ["Order ID", esc(o.id)],
  ["Date & time", esc(fmtDate(o.createdAt))],
  ["Customer", esc(o.fullName)],
  ["Email", o.email ? `<a href="mailto:${esc(o.email)}" style="color:#0A0A0A">${esc(o.email)}</a>` : "—"],
  ["Phone", `<a href="tel:${esc(o.phone)}" style="color:#0A0A0A">${esc(o.phone)}</a>`],
  ["Payment method", esc(payLabel(o.paymentMethod))],
  ["Payment status", esc(PAYMENT_STATUS_LABELS[o.paymentStatus] ?? o.paymentStatus)],
  ["Order status", esc(statusLabel(o.status))],
])}
${orderTable(o)}${button(absoluteUrl(`/admin/orders/${encodeURIComponent(o.id)}`), "Open order in admin panel")}`,
    `${o.fullName} · ${formatPKR(o.total)}`,
  );
}

export function contactAdminEmail(to: string, m: { name: string; email: string; phone?: string | null; subject?: string | null; message: string }) {
  return build(
    "admin_contact",
    to,
    `Website enquiry: ${m.subject || "New message"}`,
    `${h1("New contact message")}<p><strong>${esc(m.name)}</strong> · ${esc(m.email)}${m.phone ? " · " + esc(m.phone) : ""}</p><p style="white-space:pre-wrap">${esc(m.message)}</p>`,
  );
}

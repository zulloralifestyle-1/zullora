# Email Setup

> **Step-by-step Hostinger instructions for the order emails: [EMAIL_DEPLOYMENT.md](EMAIL_DEPLOYMENT.md).** This page is the technical reference.

The store sends branded HTML + plain-text emails through any SMTP provider using Nodemailer (`src/lib/email/`). Every email is first written to the `EmailLog` table (an outbox), then sent. Order emails are linked to their order, can be sent **only once** per order and event, and failed ones can be re-sent from the order page. Until SMTP is configured, emails are **recorded with status "Not sent — email not configured" instead of being sent**, and the site keeps working.

New-order alerts go only to `ADMIN_NOTIFICATION_EMAIL`. Production: `contact@malakandthreadsuae.com`. There is no built-in default.

## Emails implemented

| Trigger | Template | Subject |
|---|---|---|
| Registration (with verification link) | `welcome` | |
| Resend verification | `verify_email` | |
| Forgot password (1-hour single-use link; customer & staff) | `password_reset` | |
| Order placed — COD / pay later → customer | `order_cod` / `order_received` | We Have Received Your Order – Malakand Threads |
| Order placed — card (after payment verification) → customer | `payment_confirmed` | Payment Received – Your Order Is Confirmed – Malakand Threads |
| New order → store owner (`ADMIN_NOTIFICATION_EMAIL`, once per order) | `admin_new_order` | New Order MT-… – PKR … |
| Confirmed | `order_confirmed` | Your Order Has Been Confirmed – Malakand Threads |
| Processing | `order_processing` | Your Order Is Being Prepared – Malakand Threads |
| Packed | `order_packed` | Your Order Has Been Packed – Malakand Threads |
| Shipped (courier + tracking number / AWB when available) | `order_shipped` | Your Order Has Been Shipped – Malakand Threads |
| Out for delivery | `order_out_for_delivery` | Your Order Is Out for Delivery – Malakand Threads |
| Delivered | `order_delivered` | Your Order Has Been Delivered – Malakand Threads |
| Cancelled | `order_cancelled` | Your Order Has Been Cancelled – Malakand Threads |
| Refunded | `order_refunded` | Your Refund Has Been Processed – Malakand Threads |
| Contact form → store owner | `admin_contact` | |
| Account deletion request → store owner | `admin_data_request` | |

## Option A — Hostinger email (recommended with the domain)

1. hPanel → **Emails** → create a mailbox, e.g. `contact@malakandthreadsuae.com`.
2. Settings:
   ```
   SMTP_HOST="smtp.hostinger.com"
   SMTP_PORT="465"
   SMTP_SECURE="true"
   SMTP_USER="contact@malakandthreadsuae.com"
   SMTP_PASSWORD="<mailbox password>"
   EMAIL_FROM="MALAKAND THREADS <contact@malakandthreadsuae.com>"
   ADMIN_NOTIFICATION_EMAIL="contact@malakandthreadsuae.com"
   ```
   (Confirm host/port in hPanel → Emails → *Configuration settings*.)
3. In the DNS zone, ensure **SPF**, **DKIM** and **DMARC** records offered by Hostinger are enabled — otherwise emails may land in spam.

## Option B — Gmail / Google Workspace

Use `smtp.gmail.com`, port `465`, `SMTP_SECURE=true`, the Gmail address as user and an **App Password** (requires 2-Step Verification; normal passwords do not work). Gmail limits ~500 recipients/day and the From address must be the Gmail account — acceptable for low volume, not ideal for a branded store.

## Option C — Transactional provider (Brevo, Mailgun, Amazon SES, Postmark)

Create SMTP credentials in the provider, verify the domain (DNS records), and set the `SMTP_*` variables accordingly. Best deliverability at higher volume.

## Testing

1. Set the variables and restart.
2. Place a test COD order on https://malakandthreadsuae.com with your own email address.
3. Admin → Orders → open the order → **Email notifications** card: each email shows **Sent**, or **Failed** with the reason and a **Retry** button.

Status: ⏳ SMTP credentials not provided yet. The integration is built and falls back to logging. `ADMIN_NOTIFICATION_EMAIL` for production: `contact@malakandthreadsuae.com`.

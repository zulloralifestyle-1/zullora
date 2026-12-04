# Order email notifications: Hostinger setup guide

Website: **https://malakandthreadsuae.com**

This guide covers turning on the order emails on the live site. The code is already in the project. Production only needs the settings below, one database update and a restart.

**Nothing in this guide has been changed on Hostinger yet.** Every step happens in your Hostinger account.

---

## What the store sends

| When | Who gets it | Subject |
|---|---|---|
| A customer places an order (Cash on Delivery / pay later) | Customer | We Have Received Your Order – Malakand Threads |
| A customer places an order | **You (admin), once per order** | New Order MT-… – PKR … (payment method) |
| Online card payment confirmed | Customer | Payment Received – Your Order Is Confirmed – Malakand Threads |
| Online card payment confirmed | **You (admin), once per order** | New Order MT-… |
| Admin sets the status to **Confirmed** | Customer | Your Order Has Been Confirmed – Malakand Threads |
| **Processing** | Customer | Your Order Is Being Prepared – Malakand Threads |
| **Packed** | Customer | Your Order Has Been Packed – Malakand Threads |
| **Shipped** | Customer | Your Order Has Been Shipped – Malakand Threads (courier, tracking number / AWB, tracking link if entered) |
| **Out for delivery** | Customer | Your Order Is Out for Delivery – Malakand Threads |
| **Delivered** | Customer | Your Order Has Been Delivered – Malakand Threads |
| **Cancelled** | Customer | Your Order Has Been Cancelled – Malakand Threads |
| **Refunded** | Customer | Your Refund Has Been Processed – Malakand Threads |

How sending works:

- Status changes never email the admin.
- Each email is sent **at most once per order**. Saving the same status again, double-clicking, or a payment webhook arriving twice does not send it again.
- A status email goes out only if **"Notify customer"** is ticked in Admin → Orders → Update order. It is ticked by default.
- If sending fails, the order is still saved. Temporary errors are retried 3 times automatically. Each order page shows its **Email notifications** history, with a **Retry** button for failed emails.

---

## Step 1: Choose the sending mailbox

Pick **one** option.

### Option A: Gmail (simplest)

1. Sign in to the Gmail account that should send the emails.
2. Open **myaccount.google.com → Security** and turn on **2-Step Verification**.
3. Open **myaccount.google.com → Security → App passwords**. You can also search "App passwords" at the top of the page.
4. Create a password named `Malakand store`. Google shows **16 letters**. Copy them.
5. **No DNS changes are needed.** The "From" address must be that same Gmail address.

Gmail can send about 500 emails per day.

### Option B: Hostinger email on your own domain

Use this to send from an address on your domain, e.g. `contact@malakandthreadsuae.com` or `orders@malakandthreadsuae.com`.

1. In **hPanel → Emails**, create the mailbox, or use an existing one, and note its password.
2. The SMTP settings are host `smtp.hostinger.com`, port `465`, SSL on.
3. **DNS:** in **hPanel → Domains → malakandthreadsuae.com → DNS / Nameservers**, check that the domain has the email records Hostinger shows under **Emails → Connect devices / DNS records**:
   - **MX** records (receiving)
   - **SPF** TXT record, for example `v=spf1 include:_spf.mail.hostinger.com ~all`. Use exactly what hPanel shows.
   - **DKIM** record (hPanel → Emails → DKIM)
   - **DMARC** TXT record at `_dmarc`, for example `v=DMARC1; p=none`

   Without SPF and DKIM, emails are more likely to land in spam.

---

## Step 2: Add the environment variables on Hostinger

Find where your Node.js app's environment variables live. Depending on your hosting plan, this is one of:

- **hPanel → Websites → (your site) → Node.js → Environment variables**
- the **`.env` file** in the app folder, via **File Manager** or SSH

Add or update **only** these variables. Don't change any others.

| Variable | Gmail (Option A) | Hostinger email (Option B) |
|---|---|---|
| `SMTP_HOST` | `smtp.gmail.com` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` | `465` |
| `SMTP_SECURE` | `true` | `true` |
| `SMTP_USER` | your Gmail address | the full mailbox address |
| `SMTP_PASSWORD` | the 16-letter **app password** | the mailbox password |
| `EMAIL_FROM` | `Malakand Threads <your Gmail address>` | `Malakand Threads <contact@malakandthreadsuae.com>` (the mailbox address) |
| `ADMIN_NOTIFICATION_EMAIL` | `contact@malakandthreadsuae.com` | `contact@malakandthreadsuae.com` |
| `NEXT_PUBLIC_SITE_URL` | `https://malakandthreadsuae.com` (used for links, the logo and product photos in emails) | same |

Optional: automatic retries of failed emails.

| Variable | Value |
|---|---|
| `CRON_SECRET` | a long random string (at least 24 characters) |

Then, in **hPanel → Advanced → Cron Jobs**, add a job that runs every 15 minutes:

```
curl -s -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://malakandthreadsuae.com/api/cron/email-retry
```

If `CRON_SECRET` is not set, this address is switched off.

Notes:

- `ADMIN_NOTIFICATION_EMAIL` decides who receives new-order alerts. Set it to **`contact@malakandthreadsuae.com`**. The code has **no built-in default**: if this variable is missing on Hostinger, no admin alert is sent and a warning appears in the server log. Contact-form messages also go to this address.
- **`contact@malakandthreadsuae.com` must be a real, working mailbox.** The alerts are delivered to it, so it must be able to *receive* mail. Check in **hPanel → Emails** that the mailbox exists. Check in **hPanel → Domains → malakandthreadsuae.com → DNS** that the domain's **MX records** point to Hostinger email. To test it, send it an email from your personal Gmail and open it in **Hostinger Webmail**.
- This is independent of the sending mailbox: with Option A (Gmail) the alerts are sent *from* Gmail *to* `contact@malakandthreadsuae.com`, and with Option B the mailbox sends to itself, which works fine.
- Never put the SMTP password in the website code, in GitHub, or in the admin panel. It belongs only in the server environment.

---

## Step 3: Update the live site

On the server, in the app folder (SSH or hPanel terminal):

```
git pull
npm install
npx prisma migrate deploy
npm run build
```

`npx prisma migrate deploy` adds the email history and duplicate-protection columns (migration `20261201100000_email_outbox`). It also applies any earlier pending migrations: products, photos, brands.

Then **restart the Node.js app**: hPanel → Node.js → **Restart**, or your usual restart command. Environment variable changes only take effect after a restart.

---

## Step 4: Test (with your own email address)

1. Open **Admin → Settings** and check that **Email (SMTP)** shows as configured. If it doesn't, the SMTP variables are missing or the app wasn't restarted.
2. Place a small **Cash on Delivery** test order on **https://malakandthreadsuae.com**, using **your own** email address.
3. Within a minute you should receive:
   - "We Have Received Your Order – Malakand Threads" (customer email)
   - "New Order MT-…" (admin alert) in the **contact@malakandthreadsuae.com** inbox. Open it in Hostinger Webmail or your mail app.
4. In **Admin → Orders**, open the order:
   - The **Email notifications** card should list both emails as **Sent**.
   - Change the status to **Confirmed**, with "Notify customer" ticked. You should receive "Your Order Has Been Confirmed".
5. Cancel the test order afterwards. You will receive the cancellation email, which is expected.

If an email shows **Failed**, the card shows the reason. The most common causes:

| Message contains | Fix |
|---|---|
| `535` / `Invalid login` / `Username and Password not accepted` | Wrong `SMTP_USER` / `SMTP_PASSWORD`. For Gmail, use the **app password**, not the normal password. |
| `ETIMEDOUT` / `ECONNECTION` | Wrong host or port, or the host blocks outgoing SMTP. Try port `587` with `SMTP_SECURE=false`. |
| `Not sent — email not configured` | The SMTP variables are missing or the app wasn't restarted. Fix the variables, restart, then click **Retry**. |

---

## Already configured, nothing to do

- Century Express courier: tracking numbers from Century bookings appear automatically in the "Shipped" email.
- Checkout requires a valid customer email address.

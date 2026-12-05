# Hostinger Deployment (Node.js app + MySQL)

Production domain: **https://zullora.com** (not zullora.pk). The app deploys from the `main` branch of the GitHub repository; every push to `main` triggers a rebuild and redeploy.

## 1. Requirements

| Item | Value |
|---|---|
| Hosting plan | Hostinger Business / Cloud with **Node.js Web App** support |
| Node.js | **20.19+ or 22.x** (the app runs on 20.19+; 22.x is recommended). Select it under *Node.js version* in hPanel. |
| Database | MySQL 8 / MariaDB 10.4+ created in hPanel → *Databases → MySQL Databases* |
| Build command | `npm run build` (applies migrations, generates the Prisma client, builds Next.js) |
| Start command | `npm start` |

## 2. Create the database

1. hPanel → **Databases → MySQL Databases** → create a database, a user and a password.
2. Note the full names — Hostinger prefixes them (for example `u123456789_zullora` and `u123456789_shop`).
3. Prefer a password without special characters. If it has any, URL-encode them in step 3.

## 3. `DATABASE_URL` — the two rules that matter

```
mysql://USER:PASSWORD@127.0.0.1:3306/DBNAME
```

- **Host must be `127.0.0.1`, not `localhost`.** On Hostinger Node apps `localhost` resolves to a socket/IPv6 address the driver cannot use, and the connection fails.
- **URL-encode special characters in the password.** Examples: `@` → `%40`, `#` → `%23`, `/` → `%2F`, `:` → `%3A`, `?` → `%3F`, `%` → `%25`, space → `%20`.
  Password `p@ss#1` becomes `p%40ss%231`:
  `mysql://u123_shop:p%40ss%231@127.0.0.1:3306/u123_shop`

The app connects with `utf8mb4` / `utf8mb4_unicode_ci` automatically (see `src/lib/db-url.ts`) — you do not need to add collation options to the URL.

## 4. Environment variables

Set these in hPanel → your Node.js app → **Environment variables** (the `.env` file is not deployed).

| Variable | Value |
|---|---|
| `NODE_ENV` | `production` |
| `NEXT_PUBLIC_SITE_URL` | `https://zullora.com` |
| `DATABASE_URL` | see section 3 |
| `AUTH_SECRET` | 64+ random characters: `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"` |
| `ADMIN_INITIAL_EMAIL` | the first super-admin e-mail |
| `ADMIN_INITIAL_PASSWORD` | a strong temporary password (≥ 8 characters) |
| `RUN_SEED` | `true` for the **first deploy only**, then `false` (see below) |
| `SMTP_*`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL` | see `.env.example` — e-mails are only logged until SMTP is set |
| `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` | optional — card payments are hidden until set |
| `UPLOAD_DIR` | an absolute, persistent, writable folder **outside** the deployed build (for example `/home/u123456789/zullora-uploads`) so uploads survive redeploys |

### `RUN_SEED`

- First deploy: set `RUN_SEED=true`. The build runs `prisma db seed`, which creates roles, the admin user, categories, shipping rates, pages and demo content.
- After the first successful deploy set `RUN_SEED=false` (or delete it). The seed is idempotent and never overwrites edits made in the admin panel, but there is no reason to run it on every build.
- To reset or re-create the admin account once, set `RESET_ADMIN=true` for one deploy, then remove it.

## 5. Deploy

1. hPanel → **Websites → Add website → Node.js Apps** → import the GitHub repository, branch `main` (see [GITHUB_SETUP.md](GITHUB_SETUP.md)).
2. Choose Node.js 22.x (or 20.19+), build command `npm run build`, start command `npm start`.
3. Add the environment variables, then deploy.
4. Domain: point `zullora.com` (and `www`) to the app, enable SSL and **Force HTTPS** in hPanel.
5. Open `https://zullora.com/admin`, sign in with `ADMIN_INITIAL_EMAIL` / `ADMIN_INITIAL_PASSWORD` and change the password.
6. Set `RUN_SEED=false` and redeploy.

## 6. Read the build log

The build script applies database migrations first. If that step fails the build **continues** (so a temporary database problem does not block a deploy) but prints a loud line:

```
##### WARNING: DATABASE SETUP FAILED - check DATABASE_URL ... #####
```

If you see it, the site will start but every page that needs data will error. Check, in order:

1. Host is `127.0.0.1` (not `localhost`).
2. Database name and user are the full Hostinger-prefixed names.
3. Special characters in the password are URL-encoded.
4. The user has all privileges on that database.

Fix `DATABASE_URL`, then redeploy.

## 7. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Build log shows the DATABASE SETUP FAILED warning | `DATABASE_URL` wrong — see section 6 |
| `ECONNREFUSED` / `getaddrinfo` in runtime logs | host is `localhost` → use `127.0.0.1` |
| `Access denied for user` | wrong user/password, or password not URL-encoded |
| Search returns 500, log shows `Illegal mix of collations` (error 1267) | fixed in code (connection forced to `utf8mb4_unicode_ci`); make sure you deployed the latest `main` |
| `EBADENGINE` warnings during `npm install` | harmless — they come from dev-only tooling (vitest, jsdom). The running app needs only Node 20.19+. |
| Images uploaded in the admin disappear after a redeploy | `UPLOAD_DIR` points inside the build folder — use a persistent absolute path |
| Pages show `localhost` / wrong domain in canonicals | `NEXT_PUBLIC_SITE_URL` not set to `https://zullora.com` |

## 8. After launch

Follow [SEO_LAUNCH_CHECKLIST.md](SEO_LAUNCH_CHECKLIST.md) (Search Console, sitemap, Merchant Center) and [SECURITY_CHECKLIST.md](SECURITY_CHECKLIST.md). Remove `ADMIN_INITIAL_PASSWORD` from the environment once the admin account exists.

## Order emails

Order emails (order received, payment received, status updates, new-order alert to the owner) are sent through the SMTP settings in the environment variables (`SMTP_*`, `EMAIL_FROM`, `ADMIN_NOTIFICATION_EMAIL`). They are sent after the page response, never block checkout, and every attempt is recorded in Admin → Email log.

- **Test SMTP:** Admin → Settings → Integrations status → **Send test email** (goes to `ADMIN_NOTIFICATION_EMAIL`).
- **Retry failed emails:** set `CRON_SECRET` and add a Hostinger cron job (every 5 minutes):
  `curl -s -X POST -H "Authorization: Bearer YOUR_CRON_SECRET" https://zullora.com/api/cron/email-retry`

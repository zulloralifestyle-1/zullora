# GitHub Setup

The code lives in a GitHub repository; Hostinger deploys from its `main` branch (see [HOSTINGER_DEPLOYMENT.md](HOSTINGER_DEPLOYMENT.md)). Every push to `main` redeploys the live site, so treat `main` as production.

## 1. One-time setup

```bash
git clone https://github.com/zulloralifestyle-1/zullora.git
cd zullora
npm install
cp .env.example .env      # then edit DATABASE_URL, AUTH_SECRET, ADMIN_INITIAL_PASSWORD …
```

Authenticate with a GitHub Personal Access Token (Settings → Developer settings → Tokens, scope `repo`) or the GitHub CLI (`gh auth login`). Never commit tokens.

## 2. What must never be committed

`.gitignore` already excludes these — double-check before every commit:

- `.env`, `.env.local`, any file with real passwords, SMTP or Stripe keys
- `storage/uploads/` (customer and admin uploads)
- `node_modules/`, `.next/`, `src/generated/`, `tsconfig.tsbuildinfo`

Check what you are about to commit:

```bash
git status
git diff --staged --stat
```

If a secret is ever committed, **rotate it immediately** (change the password/key) — deleting the file in a later commit does not remove it from history.

## 3. Everyday workflow

```bash
git checkout -b feature/short-description   # work on a branch
npm run typecheck && npm run lint && npm run test:unit
git add -A
git commit -m "Short, clear description of the change"
git push -u origin feature/short-description
```

Open a pull request into `main`, review, then merge. Merging triggers the Hostinger deploy.

Pushing straight to `main` also works for small fixes, but it deploys immediately — run typecheck, lint and tests first.

## 4. Before merging to `main`

- [ ] `npm run typecheck` passes
- [ ] `npm run lint` shows no errors
- [ ] `npm run test:unit` passes (integration tests need `TEST_DATABASE_URL`)
- [ ] No secrets in the diff
- [ ] New environment variables are added in Hostinger and documented in `.env.example`
- [ ] New database migrations are committed in `prisma/migrations` (the build applies them with `prisma migrate deploy`)

## 5. Rolling back

Find the last good commit and revert the bad one (this keeps history and redeploys automatically):

```bash
git log --oneline
git revert <bad-commit-sha>
git push origin main
```

Database migrations are not undone by a code rollback — write a new migration if a schema change has to be reversed.

## 6. Branch protection (recommended)

GitHub → repository → Settings → Branches → add a rule for `main`: require a pull request before merging and require the status checks you configure, so a broken build cannot reach production.

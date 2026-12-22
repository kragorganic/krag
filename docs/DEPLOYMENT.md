# Launch Krag Organic on Vercel

Use a new, empty Supabase project. These steps leave the previous hosting account and database untouched. Customers, past orders, passwords, inventory and domain settings are not transferred.

## 1. Secure the GitHub connection

Revoke exposed personal access tokens in [GitHub settings](https://github.com/settings/tokens). Remove any credentials embedded in the local Git remote by running this in the project folder.

```powershell
git remote set-url origin https://github.com/kragorganic/krag.git
```

Use Git Credential Manager's browser sign-in when pushing. Keep credentials out of Git, command arguments, chat and screenshots. Check that the old hosting provider has stopped automatic builds for this repository before pushing. Keep the existing site available until the new deployment has passed verification.

## 2. Create the database and identity service

1. Sign in to [Supabase](https://supabase.com/dashboard) with the new owner email and create a project in the intended organization. Save its database password in a password manager. Choose the database region close to the Vercel functions.
2. Open **Connect** and copy the transaction and session pooler URLs. Replace the password placeholder with the URL-encoded password. Use the same project reference for both URLs and the Auth project URL.
3. Disable the Data API if this project is only used by Krag. Prisma connects to PostgreSQL directly. The migration also enables row-level security on all 19 store tables with no client policies.
4. Enable email authentication and **Confirm email**. Configure a production SMTP sender and test delivery to a customer address outside the project team. Enabling email confirmation is essential before allowing administrator sign-ins.
5. Set the Auth **Site URL** to the final storefront origin. Add the exact **Redirect URL** `https://YOUR-DOMAIN/auth/callback`. For development, use `http://localhost:3000/auth/callback` on the development project. Open email links in the browser that initiated sign-in.

The Supabase owner and the store administrator can have different email addresses. The existing customer support contact is independent of both.

## 3. Configure the local project

Install Node.js 24 and run `npm ci`. If `.env` is absent, copy `.env.example` to `.env`. Set the values in the project root. The Prisma CLI reads `.env`. Avoid competing values in `.env.local` or the shell.

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | Transaction pooler on port 6543. Append `?pgbouncer=true&connection_limit=1&sslmode=require`. |
| `DIRECT_URL` | Session pooler on port 5432. Append `?sslmode=require`. This is the migration connection. |
| `NEXT_PUBLIC_SUPABASE_URL` | Project URL from Supabase, such as `https://PROJECT-REF.supabase.co`. |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Publishable key beginning with `sb_publishable_`. Never put a secret or service-role key here. |
| `JWT_SECRET` | Generate a distinct random key for each environment with the command below. |
| `ADMIN_EMAIL` | Verified store administrator email, or a comma-separated list of trusted addresses. |
| `NEXT_PUBLIC_APP_URL` | Local origin during development. Use the final HTTPS origin without a trailing slash on Vercel. |
| `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED` | Leave false until [Google sign-in](INTEGRATIONS.md) is configured. |

Generate a new signing key privately. Paste the result only into the intended environment's secret field.

```sh
node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
```

## 4. Initialize the new project once

Check the project reference before running the migration. Run each command only after the preceding command succeeds.

```sh
npm run check:env
npm run db:deploy
npm run seed
```

The checker validates formats and project references offline. The migration connects and creates tables. Seeding fills in missing settings, categories and three Krag products with zero inventory. It leaves existing entries alone. Avoid running a reset or a schema push on the store.

## 5. Push and deploy

Review `git status --short` and the changes. From this project's main branch, publish a separate branch for review.

```sh
git switch -c vercel-supabase
git add -A
git diff --cached --stat
git commit -m "Prepare Krag Organic for Vercel and a fresh Supabase project"
git push -u origin vercel-supabase
```

Review and merge the branch into `main` on GitHub. Import [kragorganic/krag](https://github.com/kragorganic/krag) in [Vercel](https://vercel.com/new). Choose Next.js, repository root, Node.js 24.x and production branch `main`. Use the default output directory, `npm ci` for installation and `npm run build` for the build.

Add the production values from step 3 to **Production** before deploying. Keep the database URLs, signing secret, admin addresses and gateway secrets server-only. For previews use a separate Supabase project and dedicated preview origin. A Vercel build with missing required variables will stop and list their names. If the assigned hostname changes, update the app origin and Supabase URLs and redeploy.

## 6. Verify before switching traffic

Sign in at `/login` using a verified administrator address. Verify access to `/admin`, check product information and prices, then set confirmed stock in Inventory. Follow the [production checklist](PRODUCTION_CHECKLIST.md) before connecting the domain. For subsequent schema changes, back up the database and apply reviewed migrations separately from the Vercel build.

## Provider guides

- [Supabase and Prisma connections](https://supabase.com/docs/guides/database/prisma)
- [Supabase Auth redirect URLs](https://supabase.com/docs/guides/auth/redirect-urls)
- [Securing the Supabase Data API](https://supabase.com/docs/guides/api/securing-your-api)
- [Next.js on Vercel](https://vercel.com/docs/frameworks/full-stack/nextjs)

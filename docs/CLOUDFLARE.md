# Krag Organic on Cloudflare Workers

Keep the existing Supabase project. Workers runs Next.js through OpenNext, including guest checkout, sign-in, inventory, payments and the admin dashboard. A static Pages upload cannot run those server routes.

## Choose the public address

1. Sign in to [Cloudflare](https://dash.cloudflare.com/) and open **Workers & Pages**. Find or create the account's workers.dev subdomain.
2. The Worker name in `wrangler.jsonc` is `krag`. With an account subdomain of `example`, the address is `https://krag.example.workers.dev`. Replace `example` everywhere. Check for an existing Worker of the same name before deploying. If changing the name, update both `name` and the self-reference service.
3. For a public store, use your own domain when ready. Add it under **Workers & Pages → krag → Settings → Domains & Routes → Add → Custom Domain**. Use that exact HTTPS origin in the preparation command and Supabase settings after DNS and HTTPS work.

## Build a clean copy

Use Node.js 24 and PowerShell from the original project. Stop any running local Next.js process before refreshing its dependencies. The deployment copy installs its own dependencies.

```powershell
Set-Location "C:\Users\Kushal Adhikari\Desktop\abhi"
npm.cmd run cf:prepare -- https://krag.example.workers.dev
Set-Location .cloudflare-deploy
npm.cmd ci
$env:TEMP = $PWD.Path
$env:TMP = $PWD.Path
$env:WRANGLER_LOG_PATH = Join-Path $PWD.Path ".wrangler\logs"
npm.cmd run cf:db-check
npm.cmd run cf:build
npm.cmd run cf:check
```

Check each command succeeds before continuing. The final command is a local Wrangler dry run. It does not publish the site. Use `npm.cmd run cf:preview` for a local Worker and press Ctrl+C to stop. This preview uses the configured database. Orders, stock edits and email requests have real effects. Use a separate database for destructive tests.

The preparation command reads the original ignored `.env`. It creates an ignored staging directory, places only public app settings and the runtime flag in `.env.production`, and writes the transaction pool URL, admin address and a new random signing key to `.dev.vars`. It reuses this signing key on later runs. Deleting the stage rotates the key on the next setup and signs out existing users. The optional wallet keys are included only if configured. Keep both files private. Never upload the project folder, database file, Git history or `.dev.vars` as static assets. Do not run the OpenNext build from your original folder because OpenNext compiles Next.js environment files.

## Publish

```powershell
npx.cmd wrangler login
npx.cmd wrangler whoami
npm.cmd run cf:deploy
```

Approve the browser login and verify the account before deploying. Deployment rebuilds, checks the output and uploads the Worker, public assets and runtime secrets through Wrangler. No GitHub push is needed. Confirm the printed address matches the origin used above. If it differs, repeat preparation with the correct URL and redeploy. Do the same after changing the public domain or public Supabase settings.

## Supabase changes

Open [Supabase](https://supabase.com/dashboard), select **krag**, then **Authentication → URL Configuration**.

- Add the exact deployed callback, such as `https://krag.example.workers.dev/auth/callback`, to **Redirect URLs**. Keep `http://localhost:3000/auth/callback` while developing locally.
- Once the published address works, set **Site URL** to the public origin, such as `https://krag.example.workers.dev`. Use no trailing slash. Save. For a custom domain, add its callback before switching the Site URL. Remove obsolete redirects when unused.
- Keep email sign-in and email confirmation enabled. Under **Authentication → Emails → SMTP Settings**, configure a verified SMTP sender if one is not already configured. Supabase's default mail service restricts delivery to project team addresses. Test a signup with an external address you control.
- Leave Google sign-in disabled unless configured. Google's OAuth redirect still points at the Supabase project's `/auth/v1/callback`. The store callback in the Supabase allowlist is `/auth/callback`.

Keep the same password, project URL, publishable key and database tables. Keep row-level security enabled. The Worker connects via the Supabase transaction pooler on port 6543 with TLS. Only local database administration needs `DIRECT_URL` on port 5432. Do not reset, migrate or seed an already initialized store for this hosting change. No service-role key, D1, R2 or Hyperdrive setup is required.

## Verify before advertising the site

- Check the homepage, product list, images, cart and checkout on mobile. Confirm prices, delivery fees and available inventory.
- Check that a customer cannot open `/admin`. Sign in as the verified administrator at `/login` and check `/admin/inventory` and `/admin/orders`.
- Make a controlled cash-on-delivery order only when prepared for it to reserve stock. Verify the receipt and order status. Cash on delivery is available with the wallet fields empty. See [wallet configuration](INTEGRATIONS.md) before enabling eSewa or Khalti.
- Review **Workers & Pages → krag → Metrics** and logs for CPU limits, database delays and exceptions. The Free plan has a 10 ms CPU budget per request. Benchmark real checkout and sign-in before relying on it for business traffic. Avoid caching personalized HTML or API responses with a Cache Everything rule.

## Future updates

Edit the original source. Repeat the preparation, build, dry run and deploy steps. For local development after the dependency changes, run `npm.cmd ci` in the original folder once and then `npm.cmd run dev -- --webpack`. Do not copy deployment variables back into your local environment.

See [OpenNext](https://opennext.js.org/cloudflare/get-started), [Worker limits](https://developers.cloudflare.com/workers/platform/limits/), [Supabase redirects](https://supabase.com/docs/guides/auth/redirect-urls), [Supabase email](https://supabase.com/docs/guides/auth/auth-smtp).

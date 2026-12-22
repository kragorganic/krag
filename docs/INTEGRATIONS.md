# Optional integrations

## Google sign-in

Create the web OAuth client for the new project. Copy the callback URI shown under the Supabase Google provider into Google's authorized redirect URIs. It normally ends in `/auth/v1/callback` on the Supabase project host. Enter the OAuth client ID and secret in Supabase. Add the store's own `/auth/callback` to the Supabase redirect allowlist, set `NEXT_PUBLIC_GOOGLE_AUTH_ENABLED=true` and redeploy.

## Checkout

With no wallet variables, checkout offers cash on delivery. Add complete credentials for a provider only after the merchant has approved the integration. Use separate test credentials and an isolated database for preview tests.

| Provider | Server variables | Return path |
| --- | --- | --- |
| eSewa | `ESEWA_MERCHANT_CODE`, `ESEWA_SECRET_KEY`, `ESEWA_PAYMENT_URL` for the v2 form | `/api/payments/verify` and `/api/payments/cancel` |
| Khalti | `KHALTI_SECRET_KEY`, `KHALTI_API_URL` ending in `/api/v2` without a trailing slash | `/api/payments/verify` |

Use the official HTTPS endpoint for the merchant account. Set `NEXT_PUBLIC_APP_URL` to the correct storefront origin. Test success, failure, cancellation and repeat callbacks with the provider before offering wallets to customers. A browser returning without a valid confirmation can leave the order pending. Reconcile pending payments against the provider dashboard before releasing stock or shipping goods.

The application does not send order emails or SMS automatically. Auth email delivery uses the SMTP configuration in Supabase.

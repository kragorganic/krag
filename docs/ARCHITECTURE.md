# Store architecture

Next.js App Router serves the storefront, account pages and admin dashboard. The root layout reads the application session at request time. The catalog queries PostgreSQL through Prisma when requests arrive.

## Authentication

Supabase Auth handles passwords, email links and optional Google OAuth. Server routes require a confirmed Supabase identity before creating a store session. The Supabase user ID is the store user ID. The store does not keep a second password database.

The application sets a signed, HTTP-only cookie for seven days. Protected requests verify the signature and reload the user from PostgreSQL. Admin access requires an administrator role in the session and database plus a current match in the server-side email list. Removing an address from the list requires a redeploy. Rotating the signing key invalidates all application cookies.

## Persistence

Prisma uses a pooled runtime connection and a separate session connection for migrations. Store tables use row-level security without browser access policies. PostgreSQL operations use the migration owner through the server. No Supabase service-role key is needed.

Checkout calculates prices and reserves inventory in PostgreSQL. Wallet callbacks are matched to an initiated transaction and the order total before marking payment as successful. Cash on delivery stays unpaid until collection. The checkout confirmation requires the checkout cookie or the signed-in order owner.

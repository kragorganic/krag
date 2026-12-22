# Krag Organic

Next.js storefront and admin dashboard using Supabase Auth, Prisma and PostgreSQL. Cloudflare Workers runs the full Next.js store via OpenNext. Use Node.js 24 for builds.

**For the existing store, use [Cloudflare deployment](docs/CLOUDFLARE.md).** The [Vercel guide](docs/DEPLOYMENT.md) describes an alternate setup with a fresh project. The database is required for the catalog. There are no preset passwords or default administrators.

## Development

Use Node.js 24 and npm. Run `npm ci` and configure the ignored `.env` file from `.env.example`. Use an isolated development database, then run the following commands in order.

```sh
npm run check:env
npm run db:deploy
npm run seed
npm run dev
```

Open [the local storefront](http://localhost:3000). For the Windows environment where Turbopack cannot create junctions, use `npm run dev -- --webpack`.

## Verification

- `npm test` runs the unit tests.
- `npm run lint` runs ESLint.
- `npm run build` generates Prisma Client and builds Next.js with Webpack. On Vercel, it first validates deployment variables.
- `npm start` serves a production build.

The build does not migrate, reset or seed a database. See [architecture](docs/ARCHITECTURE.md), [integrations](docs/INTEGRATIONS.md) and the [launch checklist](docs/PRODUCTION_CHECKLIST.md).

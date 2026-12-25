# FoodRush

FoodRush is a responsive food-delivery application built with TanStack Start,
React, Supabase Auth/Postgres, and Stripe Checkout in test mode.

## Development

```sh
npm install
npm run dev
```

Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and
`VITE_STRIPE_PUBLISHABLE_KEY` in the local environment. Stripe checkout is
disabled unless the publishable key is a test key (`pk_test_...`).

## Database and payment setup

The ordered database migrations are in `drizzle/migrations`. Configure
`DATABASE_URL` and apply the migrations with:

```sh
npx drizzle-kit migrate
```

Deploy the Supabase Edge Functions and configure server-side secrets:

```sh
supabase secrets set STRIPE_SECRET_KEY=sk_test_... STRIPE_WEBHOOK_SECRET=whsec_... APP_URL=https://your-app.example
```

The Edge Function runtime must also provide `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, and `SUPABASE_SERVICE_ROLE_KEY`. Configure a Stripe test
webhook endpoint for `checkout.session.completed` and
`checkout.session.expired`, pointing to the deployed `stripe-webhook` function.
The webhook function has JWT verification disabled because it authenticates
requests with Stripe's signature; checkout-session creation requires a valid
Supabase user token.

Paid orders are created from current database menu prices in the `create_order`
database function. The browser cannot supply final totals or mark orders paid.
Only the verified Stripe webhook changes a pending payment to paid.

## Portals

- Customer: `/customer`
- Restaurant: `/restaurant-panel`
- Admin: `/admin`

Public signup creates a customer account only. An administrator can associate
an existing account with a restaurant from the admin portal. Existing
restaurant-owner role assignments without a restaurant membership will not see
orders until associated.

## Realtime and remaining deployment work

Order and notification updates currently use Supabase Realtime, protected by
database row-level security. This project does not run a Socket.IO server; a
Socket.IO deployment would require a separately hosted persistent server and
client integration.

Before production use, complete the live Supabase migration and Edge Function
deployment, set only Stripe test-mode keys for this assignment, and run the
automated suite. The local automated tests cover UI-side pricing, cart behavior,
and logic; live database RLS, Stripe signatures, and webhook retries still need
environment-backed integration tests.

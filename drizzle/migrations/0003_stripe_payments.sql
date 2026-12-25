-- FoodRush: add Stripe payment tracking to orders

alter table public.orders
  add column if not exists payment_status text not null default 'pending'
    check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  add column if not exists stripe_payment_intent_id text unique,
  add column if not exists stripe_session_id text unique;

-- Index for webhook lookups
create index if not exists orders_stripe_session_idx
  on public.orders (stripe_session_id)
  where stripe_session_id is not null;

create index if not exists orders_stripe_pi_idx
  on public.orders (stripe_payment_intent_id)
  where stripe_payment_intent_id is not null;

-- Only show paid orders to restaurant owners (orders placed but not yet paid stay hidden)
-- The existing RLS policies already restrict by role; this comment documents intent.
-- Webhook (service_role) updates payment_status to 'paid' and sets status to 'placed'.

-- FoodRush: favorites, saved_addresses, notifications tables

-- ===== Notifications =====
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null default '',
  order_id uuid references public.orders(id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);

grant select, insert, update on public.notifications to authenticated;
grant all on public.notifications to service_role;

alter table public.notifications enable row level security;

create policy "Users can view own notifications"
on public.notifications for select
to authenticated
using (auth.uid() = user_id);

create policy "Users can update own notifications"
on public.notifications for update
to authenticated
using (auth.uid() = user_id);

create policy "Service role can insert notifications"
on public.notifications for insert
to service_role
with check (true);

-- Allow authenticated users to insert their own notifications (for demo/testing)
create policy "Authenticated can insert notifications"
on public.notifications for insert
to authenticated
with check (auth.uid() = user_id);

-- ===== Favorites =====
create table if not exists public.favorites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  restaurant_id uuid references public.restaurants(id) on delete cascade,
  menu_item_id uuid references public.menu_items(id) on delete cascade,
  created_at timestamptz not null default now(),
  constraint favorites_target_check check (
    (restaurant_id is not null and menu_item_id is null) or
    (restaurant_id is null and menu_item_id is not null)
  ),
  unique (user_id, restaurant_id),
  unique (user_id, menu_item_id)
);

grant select, insert, delete on public.favorites to authenticated;
grant all on public.favorites to service_role;

alter table public.favorites enable row level security;

create policy "Users can manage own favorites"
on public.favorites for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- ===== Saved Addresses =====
create table if not exists public.saved_addresses (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  address_line text not null,
  city text not null,
  pincode text not null,
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);

grant select, insert, update, delete on public.saved_addresses to authenticated;
grant all on public.saved_addresses to service_role;

alter table public.saved_addresses enable row level security;

create policy "Users can manage own addresses"
on public.saved_addresses for all
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

-- Auto-notify customer when order status changes
create or replace function public.notify_order_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_restaurant_name text;
  v_title text;
  v_body text;
begin
  if old.status = new.status then
    return new;
  end if;

  select name into v_restaurant_name
  from public.restaurants
  where id = new.restaurant_id;

  v_title := case new.status
    when 'accepted'        then '✅ Order Accepted'
    when 'preparing'       then '👨‍🍳 Preparing Your Order'
    when 'out_for_delivery' then '🛵 Out for Delivery'
    when 'delivered'       then '🎉 Order Delivered!'
    when 'cancelled'       then '❌ Order Cancelled'
    else 'Order Update'
  end;

  v_body := case new.status
    when 'accepted'        then v_restaurant_name || ' has accepted your order.'
    when 'preparing'       then 'The kitchen is cooking your food.'
    when 'out_for_delivery' then 'Your order is on the way!'
    when 'delivered'       then 'Enjoy your meal from ' || v_restaurant_name || '!'
    when 'cancelled'       then 'Your order from ' || v_restaurant_name || ' was cancelled.'
    else 'Your order status has been updated to ' || new.status || '.'
  end;

  insert into public.notifications (user_id, title, body, order_id)
  values (new.user_id, v_title, v_body, new.id);

  return new;
end;
$$;

drop trigger if exists on_order_status_change on public.orders;
create trigger on_order_status_change
after update on public.orders
for each row execute function public.notify_order_status_change();

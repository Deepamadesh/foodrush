-- Keep restaurant ownership explicit; a role alone must never expose every restaurant's orders.
create table if not exists public.restaurant_memberships (
  restaurant_id uuid not null references public.restaurants(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (restaurant_id, user_id)
);

alter table public.restaurant_memberships enable row level security;
grant select on public.restaurant_memberships to authenticated;
grant all on public.restaurant_memberships to service_role;

create policy "Restaurant owners can view their memberships"
on public.restaurant_memberships for select
to authenticated
using (auth.uid() = user_id or public.has_role(auth.uid(), 'admin'));

create or replace function public.assign_restaurant_owner(_user_id uuid, _restaurant_id uuid)
returns void
language plpgsql
security definer
set search_path = public
as $$
begin
  if auth.uid() is null or not public.has_role(auth.uid(), 'admin') then
    raise exception 'Admin access required' using errcode = '42501';
  end if;
  if not exists (select 1 from auth.users where id = _user_id)
     or not exists (select 1 from public.restaurants where id = _restaurant_id) then
    raise exception 'User or restaurant not found' using errcode = '22023';
  end if;

  insert into public.user_roles (user_id, role)
  values (_user_id, 'restaurant_owner')
  on conflict (user_id, role) do nothing;
  insert into public.restaurant_memberships (user_id, restaurant_id)
  values (_user_id, _restaurant_id)
  on conflict do nothing;
end;
$$;

revoke all on function public.assign_restaurant_owner(uuid, uuid) from public;
grant execute on function public.assign_restaurant_owner(uuid, uuid) to authenticated;

alter table public.notifications add column if not exists event_key text;
create unique index if not exists notifications_event_key_idx
  on public.notifications (event_key)
  where event_key is not null;
drop policy if exists "Authenticated can insert notifications" on public.notifications;
revoke insert on public.notifications from authenticated;
revoke update on public.notifications from authenticated;
grant update (read) on public.notifications to authenticated;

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
    when 'accepted' then 'Order Accepted'
    when 'preparing' then 'Preparing Your Order'
    when 'out_for_delivery' then 'Out for Delivery'
    when 'delivered' then 'Order Delivered'
    when 'cancelled' then 'Order Cancelled'
    else 'Order Update'
  end;
  v_body := case new.status
    when 'accepted' then v_restaurant_name || ' has accepted your order.'
    when 'preparing' then 'The kitchen is cooking your food.'
    when 'out_for_delivery' then 'Your order is on the way!'
    when 'delivered' then 'Enjoy your meal from ' || v_restaurant_name || '!'
    when 'cancelled' then 'Your order from ' || v_restaurant_name || ' was cancelled.'
    else 'Your order status has been updated.'
  end;

  insert into public.notifications (user_id, title, body, order_id, event_key)
  values (new.user_id, v_title, v_body, new.id, 'order-status:' || new.id || ':' || new.status)
  on conflict (event_key) where event_key is not null do nothing;
  return new;
end;
$$;

create or replace function public.notify_restaurant_new_paid_order()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_restaurant_name text;
begin
  if old.payment_status = new.payment_status or new.payment_status <> 'paid' then
    return new;
  end if;

  select name into v_restaurant_name
  from public.restaurants
  where id = new.restaurant_id;

  insert into public.notifications (user_id, title, body, order_id, event_key)
  select rm.user_id, 'New paid order', 'A new paid order arrived for ' || v_restaurant_name || '.',
         new.id, 'new-paid-order:' || new.id || ':' || rm.user_id
  from public.restaurant_memberships rm
  where rm.restaurant_id = new.restaurant_id
  on conflict (event_key) where event_key is not null do nothing;
  return new;
end;
$$;

drop trigger if exists on_order_paid_notify_restaurant on public.orders;
create trigger on_order_paid_notify_restaurant
after update of payment_status on public.orders
for each row execute function public.notify_restaurant_new_paid_order();

drop policy if exists "Restaurant owners and admins can view all orders" on public.orders;
drop policy if exists "Restaurant owners and admins can update orders" on public.orders;
drop policy if exists "Users can insert own orders" on public.orders;
drop policy if exists "Users can view own order items" on public.order_items;
drop policy if exists "Users can insert own order items" on public.order_items;

create policy "Restaurant members and admins can view paid orders"
on public.orders for select
to authenticated
using (
  public.has_role(auth.uid(), 'admin')
  or (
    payment_status = 'paid'
    and exists (
      select 1
      from public.restaurant_memberships rm
      where rm.restaurant_id = orders.restaurant_id
        and rm.user_id = auth.uid()
    )
  )
);

create policy "Admins can view all orders"
on public.orders for select
to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can view all profiles"
on public.profiles for select
to authenticated
using (public.has_role(auth.uid(), 'admin'));

create policy "Admins can view all user roles"
on public.user_roles for select
to authenticated
using (public.has_role(auth.uid(), 'admin'));

create table if not exists public.order_status_events (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  status text not null check (
    status in ('placed', 'accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled')
  ),
  created_at timestamptz not null default now(),
  unique (order_id, status)
);

alter table public.order_status_events enable row level security;
grant select on public.order_status_events to authenticated;
grant all on public.order_status_events to service_role;

create policy "Order participants can view status history"
on public.order_status_events for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_status_events.order_id
      and (
        o.user_id = auth.uid()
        or public.has_role(auth.uid(), 'admin')
        or exists (
          select 1 from public.restaurant_memberships rm
          where rm.restaurant_id = o.restaurant_id and rm.user_id = auth.uid()
        )
      )
  )
);

create or replace function public.record_order_status_event()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' or old.status is distinct from new.status then
    insert into public.order_status_events (order_id, status)
    values (new.id, new.status)
    on conflict (order_id, status) do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists record_order_status on public.orders;
create trigger record_order_status
after insert or update of status on public.orders
for each row execute function public.record_order_status_event();

create policy "Order owners can view their items"
on public.order_items for select
to authenticated
using (
  exists (
    select 1 from public.orders o
    where o.id = order_items.order_id
      and (
        o.user_id = auth.uid()
        or public.has_role(auth.uid(), 'admin')
        or exists (
          select 1 from public.restaurant_memberships rm
          where rm.restaurant_id = o.restaurant_id
            and rm.user_id = auth.uid()
        )
      )
  )
);

revoke insert, update, delete on public.orders from authenticated;
revoke insert, update, delete on public.order_items from authenticated;

create or replace function public.create_order(
  _restaurant_id uuid,
  _items jsonb,
  _address_line text,
  _city text,
  _pincode text,
  _phone text
)
returns table (
  id uuid,
  subtotal numeric,
  tax numeric,
  delivery_fee numeric,
  total numeric
)
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid := auth.uid();
  v_restaurant public.restaurants%rowtype;
  v_item jsonb;
  v_item_id uuid;
  v_qty integer;
  v_name text;
  v_price numeric(6,2);
  v_subtotal numeric(8,2) := 0;
  v_tax numeric(8,2);
  v_order_id uuid;
begin
  if v_user_id is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;
  if jsonb_typeof(_items) <> 'array' or jsonb_array_length(_items) = 0
     or jsonb_array_length(_items) > 50 then
    raise exception 'Cart must contain between 1 and 50 items' using errcode = '22023';
  end if;
  if length(trim(coalesce(_address_line, ''))) < 5
     or length(trim(coalesce(_city, ''))) < 2
     or _pincode !~ '^[0-9]{6}$'
     or _phone !~ '^[0-9]{10}$' then
    raise exception 'Invalid delivery details' using errcode = '22023';
  end if;

  select * into v_restaurant
  from public.restaurants r
  where r.id = _restaurant_id and r.is_open = true;
  if not found then
    raise exception 'Restaurant is unavailable' using errcode = '22023';
  end if;

  for v_item in select value from jsonb_array_elements(_items)
  loop
    if coalesce(v_item ->> 'item_id', '') !~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
       or coalesce(v_item ->> 'quantity', '') !~ '^[0-9]{1,2}$' then
      raise exception 'Invalid cart item' using errcode = '22023';
    end if;

    v_item_id := (v_item ->> 'item_id')::uuid;
    v_qty := (v_item ->> 'quantity')::integer;
    if v_qty < 1 or v_qty > 99 then
      raise exception 'Invalid item quantity' using errcode = '22023';
    end if;

    select mi.name, mi.price into v_name, v_price
    from public.menu_items mi
    where mi.id = v_item_id
      and mi.restaurant_id = _restaurant_id
      and mi.is_available = true;
    if not found then
      raise exception 'A cart item is unavailable' using errcode = '22023';
    end if;

    v_subtotal := v_subtotal + (v_price * v_qty);
  end loop;

  v_subtotal := round(v_subtotal, 2);
  if v_subtotal < v_restaurant.min_order then
    raise exception 'Order does not meet the restaurant minimum' using errcode = '22023';
  end if;
  v_tax := round(v_subtotal * 0.05, 2);

  insert into public.orders (
    user_id, restaurant_id, status, payment_status, subtotal, tax,
    delivery_fee, total, delivery_address, phone
  )
  values (
    v_user_id, _restaurant_id, 'placed', 'pending', v_subtotal, v_tax,
    v_restaurant.delivery_fee, v_subtotal + v_tax + v_restaurant.delivery_fee,
    trim(_address_line) || ', ' || trim(_city) || ' - ' || _pincode,
    _phone
  )
  returning orders.id into v_order_id;

  for v_item in select value from jsonb_array_elements(_items)
  loop
    v_item_id := (v_item ->> 'item_id')::uuid;
    v_qty := (v_item ->> 'quantity')::integer;
    select mi.name, mi.price into v_name, v_price
    from public.menu_items mi
    where mi.id = v_item_id and mi.restaurant_id = _restaurant_id and mi.is_available = true;

    insert into public.order_items (order_id, menu_item_id, name, price, qty)
    values (v_order_id, v_item_id, v_name, v_price, v_qty);
  end loop;

  return query
  select o.id, o.subtotal, o.tax, o.delivery_fee, o.total
  from public.orders o
  where o.id = v_order_id;
end;
$$;

revoke all on function public.create_order(uuid, jsonb, text, text, text, text) from public;
grant execute on function public.create_order(uuid, jsonb, text, text, text, text) to authenticated;

create or replace function public.advance_order_status(_order_id uuid, _status text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare
  v_order public.orders%rowtype;
  v_allowed boolean := false;
begin
  if auth.uid() is null then
    raise exception 'Authentication required' using errcode = '42501';
  end if;

  select * into v_order
  from public.orders o
  where o.id = _order_id
  for update;
  if not found then
    raise exception 'Order not found' using errcode = 'P0002';
  end if;

  if public.has_role(auth.uid(), 'admin') then
    v_allowed := true;
  elsif exists (
    select 1 from public.restaurant_memberships rm
    where rm.restaurant_id = v_order.restaurant_id and rm.user_id = auth.uid()
  ) then
    v_allowed := v_order.payment_status = 'paid' and (
      (v_order.status = 'placed' and _status in ('accepted', 'cancelled'))
      or (v_order.status = 'accepted' and _status = 'preparing')
      or (v_order.status = 'preparing' and _status = 'out_for_delivery')
      or (v_order.status = 'out_for_delivery' and _status = 'delivered')
    );
  end if;

  if not v_allowed or _status not in ('accepted', 'preparing', 'out_for_delivery', 'delivered', 'cancelled') then
    raise exception 'Order status transition is not permitted' using errcode = '42501';
  end if;

  update public.orders
  set status = _status, updated_at = now()
  where id = _order_id;
end;
$$;

revoke all on function public.advance_order_status(uuid, text) from public;
grant execute on function public.advance_order_status(uuid, text) to authenticated;

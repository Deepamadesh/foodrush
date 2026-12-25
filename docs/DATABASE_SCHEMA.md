# FoodRush Database Schema Overview

Migration file: `supabase/migrations/20261225000000_foodrush_complete_schema.sql`

## Core Tables (26 total including audit & partner profiles)

- **Identity & Access**: `users`, `customer_profiles`, `delivery_partner_profiles`, `addresses`
- **Catalog**: `restaurants`, `food_categories`, `food_items`
- **Cart & Checkout**: `carts`, `cart_items`, `coupons`, `coupon_usage`
- **Orders & Tracking**: `orders`, `order_items` (price & name snapshots), `order_status_history`
- **Delivery**: `delivery_assignments` (`UNIQUE(order_id)` + atomic `accept_delivery_assignment` RPC), `delivery_locations`
- **Engagement**: `reviews`, `favorites`, `notifications`, `loyalty_transactions`, `support_tickets`
- **Payments**: `payments` (`idempotency_key`, `transaction_reference`)
- **Group Orders**: `group_orders`, `group_order_participants`, `group_order_items`
- **Governance**: `admin_audit_logs`

## Security Highlights
- **Row Level Security (RLS)** enabled on every table.
- Self-signup trigger (`handle_new_auth_user`) blocks self-assignment of `super_admin`.
- Role lookup function `public.current_user_role()` reads directly from `public.users`.
- Atomic delivery acceptance RPC prevents race conditions where two riders accept the same order.
- Storage buckets provisioned: `restaurant-logos`, `restaurant-banners`, `food-images`, `user-avatars`, `review-images`.
- Realtime enabled on `orders`, `order_status_history`, `delivery_assignments`, `delivery_locations`, and `notifications`.

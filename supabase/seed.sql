-- =============================================================================
-- FoodRush Development Seed Data
-- Note: Restaurant owner_id rows require real auth.users UUIDs in Supabase.
-- Replace <OWNER_UUID> after creating a demo restaurant_owner account.
-- =============================================================================

INSERT INTO public.coupons (coupon_code, description, discount_type, discount_value, minimum_order, maximum_discount, usage_limit, expiry_date, is_active)
VALUES
  ('WELCOME50', 'Get 50% off up to ₹150 on your first FoodRush order.', 'percent', 50, 199, 150, 10000, NOW() + INTERVAL '365 days', TRUE),
  ('RUSH100', 'Flat ₹100 discount on orders above ₹449 across all restaurants.', 'flat', 100, 449, 100, 5000, NOW() + INTERVAL '180 days', TRUE),
  ('FESTIVE20', '20% off up to ₹140 on orders above ₹349.', 'percent', 20, 349, 140, 8000, NOW() + INTERVAL '120 days', TRUE),
  ('GOLD150', 'Exclusive ₹150 off for Gold & Platinum FoodRush members.', 'flat', 150, 499, 150, 2000, NOW() + INTERVAL '365 days', TRUE)
ON CONFLICT (coupon_code) DO NOTHING;

-- Sample restaurant seed template (uncomment after replacing <OWNER_UUID>):
-- INSERT INTO public.restaurants (owner_id, restaurant_name, description, address, cuisine_type, contact_number, delivery_radius, minimum_order, delivery_fee, rating, approval_status, is_eco_certified)
-- VALUES
--   ('<OWNER_UUID>', 'Nizam''s Royal Biryani', 'Slow-cooked Hyderabadi dum biryani layered with saffron basmati.', '12th Main, Indiranagar, Bengaluru', 'Biryani', '+91 98450 11223', 8.0, 199, 29, 4.8, 'approved', TRUE),
--   ('<OWNER_UUID>', 'Dakshin Tiffin House', 'Crisp ghee roast dosas, cloud-soft idlis, and filter coffee.', '4th Block, Jayanagar, Bengaluru', 'South Indian', '+91 98452 55667', 6.0, 120, 19, 4.9, 'approved', TRUE);

import { z } from "zod";

export const RegisterSchema = z.object({
  full_name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z.string().min(8).max(72),
  phone: z.string().min(8).max(20).optional(),
  // super_admin cannot be self-registered
  role: z.enum(["customer", "restaurant_owner", "delivery_partner"]).default("customer"),
});

export const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const UpdateProfileSchema = z.object({
  full_name: z.string().min(2).max(100).optional(),
  phone: z.string().min(8).max(20).optional(),
  avatar_url: z.string().url().optional(),
  dietary_preferences: z.array(z.string()).optional(),
});

export const AddressSchema = z.object({
  address_title: z.string().min(1).max(40),
  full_address: z.string().min(5).max(300),
  city: z.string().min(2).max(80),
  state: z.string().min(2).max(80).default("Karnataka"),
  postal_code: z.string().min(4).max(12),
  latitude: z.number().optional(),
  longitude: z.number().optional(),
  is_default: z.boolean().default(false),
});

export const CreateRestaurantSchema = z.object({
  restaurant_name: z.string().min(2).max(120),
  description: z.string().max(600).default(""),
  address: z.string().min(5).max(300),
  cuisine_type: z.string().min(2).max(80),
  contact_number: z.string().min(8).max(20).optional(),
  opening_time: z.string().default("09:00"),
  closing_time: z.string().default("23:00"),
  delivery_radius: z.number().positive().max(30).default(7),
  minimum_order: z.number().nonnegative().default(149),
  delivery_fee: z.number().nonnegative().default(29),
  is_eco_certified: z.boolean().default(false),
});

export const FoodItemSchema = z.object({
  restaurant_id: z.string().uuid(),
  category_id: z.string().uuid().optional().nullable(),
  food_name: z.string().min(2).max(120),
  description: z.string().max(500).default(""),
  image_url: z.string().url().optional().nullable(),
  price: z.number().positive(),
  discounted_price: z.number().positive().optional().nullable(),
  food_type: z.enum(["veg", "non_veg", "vegan", "egg"]).default("veg"),
  preparation_time: z.number().int().positive().max(180).default(15),
  availability: z.boolean().default(true),
  stock_quantity: z.number().int().nonnegative().default(100),
  is_eco_friendly: z.boolean().default(false),
});

export const AddToCartSchema = z.object({
  food_item_id: z.string().uuid(),
  quantity: z.number().int().min(1).max(50).default(1),
  customization: z.array(z.object({ name: z.string(), price: z.number().nonnegative() })).default([]),
});

export const UpdateCartItemSchema = z.object({
  quantity: z.number().int().min(0).max(50),
});

export const PlaceOrderSchema = z.object({
  delivery_address_id: z.string().uuid().optional(),
  delivery_address_snapshot: z.string().min(5).max(400),
  coupon_code: z.string().max(30).optional(),
  payment_method: z.enum(["cod", "upi", "card", "razorpay"]).default("cod"),
  delivery_instructions: z.string().max(300).optional(),
});

export const UpdateOrderStatusSchema = z.object({
  order_status: z.enum([
    "confirmed", "preparing", "ready", "picked_up", "out_for_delivery", "delivered", "rejected", "cancelled",
  ]),
  description: z.string().max(240).optional(),
});

export const DeliveryStatusSchema = z.object({
  assignment_status: z.enum([
    "accepted", "rejected", "reached_restaurant", "picked_up", "out_for_delivery", "delivered",
  ]),
});

export const DeliveryLocationSchema = z.object({
  order_id: z.string().uuid(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const CreateReviewSchema = z.object({
  restaurant_id: z.string().uuid(),
  food_item_id: z.string().uuid().optional(),
  order_id: z.string().uuid().optional(),
  rating: z.number().int().min(1).max(5),
  review_text: z.string().min(2).max(1000),
});

export const CreateCouponSchema = z.object({
  coupon_code: z.string().min(3).max(25).transform((s) => s.toUpperCase()),
  description: z.string().max(250).default(""),
  discount_type: z.enum(["percent", "flat"]),
  discount_value: z.number().positive(),
  minimum_order: z.number().nonnegative().default(0),
  maximum_discount: z.number().nonnegative().default(150),
  usage_limit: z.number().int().positive().optional().nullable(),
  restaurant_id: z.string().uuid().optional().nullable(),
  expiry_date: z.string().datetime(),
});

export const GroupOrderCreateSchema = z.object({
  title: z.string().min(2).max(100).default("Group Order"),
  restaurant_id: z.string().uuid(),
  expires_in_hours: z.number().min(0.5).max(24).default(2),
});

export const GroupOrderItemSchema = z.object({
  food_item_id: z.string().uuid(),
  quantity: z.number().int().min(1).max(25).default(1),
  customization: z.array(z.object({ name: z.string(), price: z.number().nonnegative() })).default([]),
});

export const SupportTicketSchema = z.object({
  order_id: z.string().uuid().optional(),
  subject: z.string().min(3).max(150),
  description: z.string().min(5).max(1500),
  priority: z.enum(["low", "medium", "high"]).default("medium"),
});

export const RushBotQuerySchema = z.object({
  message: z.string().min(1).max(500),
});

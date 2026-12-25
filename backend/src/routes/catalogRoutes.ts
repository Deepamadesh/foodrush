import { Router } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { CreateCouponSchema, CreateRestaurantSchema, FoodItemSchema } from "../validators/schemas.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const restaurantsRouter = Router();

restaurantsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    let q = getSupabaseAdmin()
      .from("restaurants")
      .select("*")
      .eq("approval_status", "approved")
      .order("rating", { ascending: false });

    if (req.query.cuisine) q = q.eq("cuisine_type", String(req.query.cuisine));
    if (req.query.search) {
      const s = String(req.query.search).replace(/[%_,]/g, "");
      q = q.or(`restaurant_name.ilike.%${s}%,cuisine_type.ilike.%${s}%`);
    }
    const { data, error } = await q;
    if (error) throw new AppError("Failed to fetch restaurants", 500, "DB_ERROR");
    return sendSuccess(res, data ?? []);
  }),
);

restaurantsRouter.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: restaurant, error } = await supabase
      .from("restaurants")
      .select("*")
      .eq("id", req.params.id)
      .single();
    if (error || !restaurant) throw new AppError("Restaurant not found", 404, "NOT_FOUND");
    const { data: menu } = await supabase
      .from("food_items")
      .select("*, food_categories(category_name)")
      .eq("restaurant_id", restaurant.id);
    return sendSuccess(res, { ...restaurant, menu: menu ?? [] });
  }),
);

restaurantsRouter.post(
  "/",
  authenticate,
  authorize("restaurant_owner", "super_admin"),
  validateBody(CreateRestaurantSchema),
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin()
      .from("restaurants")
      .insert({ ...req.body, owner_id: req.user!.id, approval_status: "pending" })
      .select()
      .single();
    if (error) throw new AppError("Failed to create restaurant", 500, "DB_ERROR");
    return sendSuccess(res, data, "Restaurant submitted for admin approval", 201);
  }),
);

restaurantsRouter.patch(
  "/:id",
  authenticate,
  authorize("restaurant_owner", "super_admin"),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: rest } = await supabase.from("restaurants").select("owner_id").eq("id", req.params.id).single();
    if (!rest) throw new AppError("Restaurant not found", 404, "NOT_FOUND");
    if (req.user!.role !== "super_admin" && rest.owner_id !== req.user!.id) {
      throw new AppError("You can only manage your own restaurant", 403, "FORBIDDEN");
    }
    const { approval_status: _blocked, owner_id: _blocked2, ...safePatch } = req.body as Record<string, unknown>;
    const { data, error } = await supabase
      .from("restaurants")
      .update(safePatch)
      .eq("id", req.params.id)
      .select()
      .single();
    if (error) throw new AppError("Failed to update restaurant", 500, "DB_ERROR");
    return sendSuccess(res, data, "Restaurant updated");
  }),
);

export const categoriesRouter = Router();

categoriesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    let q = getSupabaseAdmin().from("food_categories").select("*").order("display_order");
    if (req.query.restaurant_id) q = q.eq("restaurant_id", String(req.query.restaurant_id));
    const { data } = await q;
    return sendSuccess(res, data ?? []);
  }),
);

export const foodRouter = Router();

foodRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    let q = getSupabaseAdmin()
      .from("food_items")
      .select("*, restaurants(restaurant_name, cuisine_type, is_eco_certified)")
      .eq("availability", true);

    if (req.query.restaurant_id) q = q.eq("restaurant_id", String(req.query.restaurant_id));
    if (req.query.food_type) q = q.eq("food_type", String(req.query.food_type));
    if (req.query.max_price) q = q.lte("price", Number(req.query.max_price));
    if (req.query.min_rating) q = q.gte("rating", Number(req.query.min_rating));
    if (req.query.search) {
      const s = String(req.query.search).replace(/[%_,]/g, "");
      q = q.ilike("food_name", `%${s}%`);
    }
    const { data, error } = await q.order("rating", { ascending: false });
    if (error) throw new AppError("Failed to fetch food items", 500, "DB_ERROR");
    return sendSuccess(res, data ?? []);
  }),
);

foodRouter.post(
  "/",
  authenticate,
  authorize("restaurant_owner", "super_admin"),
  validateBody(FoodItemSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: rest } = await supabase
      .from("restaurants")
      .select("owner_id, approval_status")
      .eq("id", req.body.restaurant_id)
      .single();
    if (!rest) throw new AppError("Restaurant not found", 404, "NOT_FOUND");
    if (req.user!.role !== "super_admin" && rest.owner_id !== req.user!.id) {
      throw new AppError("Not authorized for this restaurant", 403, "FORBIDDEN");
    }
    const { data, error } = await supabase.from("food_items").insert(req.body).select().single();
    if (error) throw new AppError("Failed to add food item", 500, "DB_ERROR");
    return sendSuccess(res, data, "Food item created", 201);
  }),
);

foodRouter.patch(
  "/:id",
  authenticate,
  authorize("restaurant_owner", "super_admin"),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: item } = await supabase
      .from("food_items")
      .select("restaurant_id, restaurants(owner_id)")
      .eq("id", req.params.id)
      .single();
    if (!item) throw new AppError("Food item not found", 404, "NOT_FOUND");
    const owner = (item.restaurants as unknown as { owner_id?: string })?.owner_id;
    if (req.user!.role !== "super_admin" && owner !== req.user!.id) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }
    const { data, error } = await supabase.from("food_items").update(req.body).eq("id", req.params.id).select().single();
    if (error) throw new AppError("Failed to update item", 500, "DB_ERROR");
    return sendSuccess(res, data, "Food item updated");
  }),
);

foodRouter.delete(
  "/:id",
  authenticate,
  authorize("restaurant_owner", "super_admin"),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: item } = await supabase
      .from("food_items")
      .select("restaurants(owner_id)")
      .eq("id", req.params.id)
      .single();
    if (!item) throw new AppError("Food item not found", 404, "NOT_FOUND");
    const owner = (item.restaurants as unknown as { owner_id?: string })?.owner_id;
    if (req.user!.role !== "super_admin" && owner !== req.user!.id) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }
    await supabase.from("food_items").delete().eq("id", req.params.id);
    return sendSuccess(res, null, "Food item deleted");
  }),
);

export const couponsRouter = Router();

couponsRouter.get(
  "/",
  asyncHandler(async (_req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("coupons")
      .select("id, coupon_code, description, discount_type, discount_value, minimum_order, maximum_discount, expiry_date, restaurant_id")
      .eq("is_active", true)
      .gte("expiry_date", new Date().toISOString());
    return sendSuccess(res, data ?? []);
  }),
);

couponsRouter.post(
  "/",
  authenticate,
  authorize("restaurant_owner", "super_admin"),
  validateBody(CreateCouponSchema),
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin().from("coupons").insert(req.body).select().single();
    if (error) throw new AppError("Coupon code already exists or invalid data", 400, "COUPON_ERROR");
    return sendSuccess(res, data, "Coupon created", 201);
  }),
);

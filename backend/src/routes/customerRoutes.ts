import { Router } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  AddressSchema,
  CreateReviewSchema,
  SupportTicketSchema,
  UpdateProfileSchema,
} from "../validators/schemas.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const usersRouter = Router();
usersRouter.use(authenticate);

usersRouter.patch(
  "/me",
  validateBody(UpdateProfileSchema),
  asyncHandler(async (req, res) => {
    const { full_name, phone, avatar_url, dietary_preferences } = req.body;
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("users")
      .update({
        ...(full_name ? { full_name } : {}),
        ...(phone ? { phone } : {}),
        ...(avatar_url ? { avatar_url } : {}),
      })
      .eq("id", req.user!.id)
      .select("id, full_name, email, phone, avatar_url, role")
      .single();

    if (error) throw new AppError("Failed to update profile", 500, "UPDATE_FAILED");

    if (dietary_preferences) {
      await supabase
        .from("customer_profiles")
        .upsert({ user_id: req.user!.id, dietary_preferences }, { onConflict: "user_id" });
    }
    return sendSuccess(res, data, "Profile updated");
  }),
);

export const addressesRouter = Router();
addressesRouter.use(authenticate);

addressesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin()
      .from("addresses")
      .select("*")
      .eq("user_id", req.user!.id)
      .order("is_default", { ascending: false });
    if (error) throw new AppError("Failed to load addresses", 500, "DB_ERROR");
    return sendSuccess(res, data);
  }),
);

addressesRouter.post(
  "/",
  validateBody(AddressSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    if (req.body.is_default) {
      await supabase.from("addresses").update({ is_default: false }).eq("user_id", req.user!.id);
    }
    const { data, error } = await supabase
      .from("addresses")
      .insert({ ...req.body, user_id: req.user!.id })
      .select()
      .single();
    if (error) throw new AppError("Failed to save address", 500, "DB_ERROR");
    return sendSuccess(res, data, "Address saved", 201);
  }),
);

addressesRouter.delete(
  "/:id",
  asyncHandler(async (req, res) => {
    await getSupabaseAdmin()
      .from("addresses")
      .delete()
      .eq("id", req.params.id)
      .eq("user_id", req.user!.id);
    return sendSuccess(res, null, "Address removed");
  }),
);

export const favoritesRouter = Router();
favoritesRouter.use(authenticate);

favoritesRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("favorites")
      .select("*, restaurants(id, restaurant_name, cuisine_type, rating, banner_url), food_items(id, food_name, price, image_url, food_type)")
      .eq("customer_id", req.user!.id);
    return sendSuccess(res, data ?? []);
  }),
);

favoritesRouter.post(
  "/toggle",
  asyncHandler(async (req, res) => {
    const { restaurant_id, food_item_id } = req.body as { restaurant_id?: string; food_item_id?: string };
    if (!restaurant_id && !food_item_id) throw new AppError("Provide restaurant_id or food_item_id", 400, "BAD_REQUEST");
    const supabase = getSupabaseAdmin();
    let q = supabase.from("favorites").select("id").eq("customer_id", req.user!.id);
    q = food_item_id ? q.eq("food_item_id", food_item_id) : q.eq("restaurant_id", restaurant_id!);
    const { data: existing } = await q.maybeSingle();

    if (existing) {
      await supabase.from("favorites").delete().eq("id", existing.id);
      return sendSuccess(res, { favorited: false }, "Removed from favorites");
    }
    await supabase.from("favorites").insert({
      customer_id: req.user!.id,
      restaurant_id: restaurant_id ?? null,
      food_item_id: food_item_id ?? null,
    });
    return sendSuccess(res, { favorited: true }, "Added to favorites", 201);
  }),
);

export const reviewsRouter = Router();

reviewsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    let q = getSupabaseAdmin()
      .from("reviews")
      .select("*, users(full_name)")
      .order("created_at", { ascending: false });
    if (req.query.restaurant_id) q = q.eq("restaurant_id", String(req.query.restaurant_id));
    const { data } = await q;
    return sendSuccess(res, data ?? []);
  }),
);

reviewsRouter.post(
  "/",
  authenticate,
  authorize("customer"),
  validateBody(CreateReviewSchema),
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin()
      .from("reviews")
      .insert({ ...req.body, customer_id: req.user!.id })
      .select()
      .single();
    if (error) throw new AppError("Failed to submit review", 500, "DB_ERROR");
    return sendSuccess(res, data, "Review submitted", 201);
  }),
);

export const notificationsRouter = Router();
notificationsRouter.use(authenticate);

notificationsRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("notifications")
      .select("*")
      .eq("user_id", req.user!.id)
      .order("created_at", { ascending: false })
      .limit(50);
    return sendSuccess(res, data ?? []);
  }),
);

notificationsRouter.patch(
  "/:id/read",
  asyncHandler(async (req, res) => {
    await getSupabaseAdmin()
      .from("notifications")
      .update({ is_read: true })
      .eq("id", req.params.id)
      .eq("user_id", req.user!.id);
    return sendSuccess(res, null, "Marked as read");
  }),
);

notificationsRouter.post(
  "/read-all",
  asyncHandler(async (req, res) => {
    await getSupabaseAdmin()
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", req.user!.id);
    return sendSuccess(res, null, "All notifications marked as read");
  }),
);

export const loyaltyRouter = Router();
loyaltyRouter.use(authenticate);

loyaltyRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: profile } = await supabase
      .from("customer_profiles")
      .select("loyalty_points, membership_level")
      .eq("user_id", req.user!.id)
      .maybeSingle();
    const { data: history } = await supabase
      .from("loyalty_transactions")
      .select("*")
      .eq("customer_id", req.user!.id)
      .order("created_at", { ascending: false });
    return sendSuccess(res, {
      points: profile?.loyalty_points ?? 0,
      membership_level: profile?.membership_level ?? "Silver",
      history: history ?? [],
    });
  }),
);

export const supportRouter = Router();
supportRouter.use(authenticate);

supportRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("support_tickets")
      .select("*")
      .eq("customer_id", req.user!.id)
      .order("created_at", { ascending: false });
    return sendSuccess(res, data ?? []);
  }),
);

supportRouter.post(
  "/",
  validateBody(SupportTicketSchema),
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin()
      .from("support_tickets")
      .insert({ ...req.body, customer_id: req.user!.id })
      .select()
      .single();
    if (error) throw new AppError("Failed to create support ticket", 500, "DB_ERROR");
    return sendSuccess(res, data, "Support ticket submitted", 201);
  }),
);

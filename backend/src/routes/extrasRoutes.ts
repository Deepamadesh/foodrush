import { Router } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import { authenticate } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  GroupOrderCreateSchema,
  GroupOrderItemSchema,
  RushBotQuerySchema,
} from "../validators/schemas.js";
import { getRushBotRecommendation } from "../services/rushbotService.js";
import { uploadBase64Image } from "../services/storageService.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const groupOrdersRouter = Router();
groupOrdersRouter.use(authenticate);

groupOrdersRouter.post(
  "/",
  validateBody(GroupOrderCreateSchema),
  asyncHandler(async (req, res) => {
    const code = `RUSH-${Math.random().toString(36).slice(2, 6).toUpperCase()}-${Math.floor(10 + Math.random() * 89)}`;
    const expiresAt = new Date(Date.now() + Number(req.body.expires_in_hours) * 3600_000).toISOString();
    const supabase = getSupabaseAdmin();
    const { data: group, error } = await supabase
      .from("group_orders")
      .insert({
        group_code: code,
        title: req.body.title,
        creator_id: req.user!.id,
        restaurant_id: req.body.restaurant_id,
        expires_at: expiresAt,
      })
      .select()
      .single();
    if (error || !group) throw new AppError("Failed to create group order", 500, "DB_ERROR");
    await supabase.from("group_order_participants").insert({ group_order_id: group.id, user_id: req.user!.id });
    return sendSuccess(res, group, "Group order created", 201);
  }),
);

groupOrdersRouter.post(
  "/join/:code",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: group } = await supabase
      .from("group_orders")
      .select("*")
      .eq("group_code", String(req.params.code).toUpperCase())
      .single();
    if (!group) throw new AppError("Group order not found", 404, "NOT_FOUND");
    if (group.order_status !== "open" || new Date(group.expires_at as string) < new Date()) {
      throw new AppError("This group order has expired or closed", 409, "GROUP_CLOSED");
    }
    await supabase
      .from("group_order_participants")
      .upsert({ group_order_id: group.id, user_id: req.user!.id }, { onConflict: "group_order_id,user_id" });
    return sendSuccess(res, group, "Joined group order");
  }),
);

groupOrdersRouter.post(
  "/:id/items",
  validateBody(GroupOrderItemSchema),
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin()
      .from("group_order_items")
      .insert({
        group_order_id: req.params.id,
        user_id: req.user!.id,
        food_item_id: req.body.food_item_id,
        quantity: req.body.quantity,
        customization: req.body.customization,
      })
      .select()
      .single();
    if (error) throw new AppError("Failed to add item to group order", 500, "DB_ERROR");
    return sendSuccess(res, data, "Item added to group", 201);
  }),
);

export const rushbotRouter = Router();

rushbotRouter.post(
  "/recommend",
  validateBody(RushBotQuerySchema),
  asyncHandler(async (req, res) => {
    const result = await getRushBotRecommendation(req.body.message);
    return sendSuccess(res, result);
  }),
);

export const uploadsRouter = Router();
uploadsRouter.use(authenticate);

uploadsRouter.post(
  "/image",
  asyncHandler(async (req, res) => {
    const { bucket, mime_type, base64_data } = req.body as {
      bucket?: string;
      mime_type?: string;
      base64_data?: string;
    };
    if (!bucket || !mime_type || !base64_data) {
      throw new AppError("bucket, mime_type, and base64_data are required", 400, "BAD_REQUEST");
    }
    const result = await uploadBase64Image({
      bucket,
      mimeType: mime_type,
      base64Data: base64_data,
      ownerId: req.user!.id,
    });
    return sendSuccess(res, result, "Image uploaded", 201);
  }),
);

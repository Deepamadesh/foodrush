import { Router } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import { DeliveryLocationSchema, DeliveryStatusSchema } from "../validators/schemas.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const deliveryRouter = Router();
deliveryRouter.use(authenticate, authorize("delivery_partner", "super_admin"));

deliveryRouter.patch(
  "/availability",
  asyncHandler(async (req, res) => {
    const isOnline = Boolean(req.body.is_online);
    const { data, error } = await getSupabaseAdmin()
      .from("delivery_partner_profiles")
      .upsert({ user_id: req.user!.id, is_online: isOnline }, { onConflict: "user_id" })
      .select()
      .single();
    if (error) throw new AppError("Failed to update availability", 500, "DB_ERROR");
    return sendSuccess(res, data, isOnline ? "You are now online" : "You are now offline");
  }),
);

deliveryRouter.get(
  "/requests",
  asyncHandler(async (_req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("delivery_assignments")
      .select("*, orders(id, order_number, delivery_address_snapshot, total_amount, restaurants(restaurant_name, address))")
      .is("delivery_partner_id", null)
      .eq("assignment_status", "assigned")
      .order("created_at", { ascending: false });
    return sendSuccess(res, data ?? []);
  }),
);

// Atomic acceptance using PostgreSQL RPC to prevent two partners accepting the same order
deliveryRouter.post(
  "/assignments/:orderId/accept",
  asyncHandler(async (req, res) => {
    const { data, error } = await getSupabaseAdmin().rpc("accept_delivery_assignment", {
      p_order_id: req.params.orderId,
      p_partner_id: req.user!.id,
    });
    if (error) throw new AppError(error.message || "Assignment already taken", 409, "ASSIGNMENT_CONFLICT");
    return sendSuccess(res, data, "Delivery assignment accepted");
  }),
);

deliveryRouter.patch(
  "/assignments/:orderId/status",
  validateBody(DeliveryStatusSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const status = req.body.assignment_status as string;
    const { data: assignment, error } = await supabase
      .from("delivery_assignments")
      .update({
        assignment_status: status,
        ...(status === "picked_up" ? { pickup_time: new Date().toISOString() } : {}),
        ...(status === "delivered" ? { delivery_time: new Date().toISOString() } : {}),
      })
      .eq("order_id", req.params.orderId)
      .eq("delivery_partner_id", req.user!.id)
      .select()
      .single();

    if (error || !assignment) throw new AppError("Assignment not found", 404, "NOT_FOUND");

    if (["picked_up", "out_for_delivery", "delivered"].includes(status)) {
      await supabase.from("orders").update({ order_status: status }).eq("id", req.params.orderId);
      await supabase.from("order_status_history").insert({
        order_id: req.params.orderId,
        status,
        description: `Delivery partner updated status to ${status.replace(/_/g, " ")}`,
        updated_by: req.user!.id,
      });
    }
    return sendSuccess(res, assignment, "Delivery status updated");
  }),
);

deliveryRouter.post(
  "/location",
  validateBody(DeliveryLocationSchema),
  asyncHandler(async (req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("delivery_locations")
      .insert({ ...req.body, delivery_partner_id: req.user!.id })
      .select()
      .single();
    return sendSuccess(res, data, "Location updated");
  }),
);

deliveryRouter.get(
  "/earnings",
  asyncHandler(async (req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("delivery_assignments")
      .select("delivery_fee, delivery_time, assignment_status")
      .eq("delivery_partner_id", req.user!.id)
      .eq("assignment_status", "delivered");
    const list = data ?? [];
    const total = list.reduce((s, a) => s + Number(a.delivery_fee), 0);
    return sendSuccess(res, { total_deliveries: list.length, total_earnings: total, history: list });
  }),
);

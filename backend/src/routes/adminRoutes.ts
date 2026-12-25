import { Router } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const adminRouter = Router();
adminRouter.use(authenticate, authorize("super_admin"));

async function logAdminAction(adminId: string, action: string, entityType: string, entityId: string) {
  await getSupabaseAdmin()
    .from("admin_audit_logs")
    .insert({ admin_id: adminId, action, entity_type: entityType, entity_id: entityId });
}

adminRouter.get(
  "/stats",
  asyncHandler(async (_req, res) => {
    const supabase = getSupabaseAdmin();
    const [users, restaurants, orders, pending] = await Promise.all([
      supabase.from("users").select("id", { count: "exact", head: true }),
      supabase.from("restaurants").select("id", { count: "exact", head: true }),
      supabase.from("orders").select("total_amount"),
      supabase.from("restaurants").select("id", { count: "exact", head: true }).eq("approval_status", "pending"),
    ]);
    const revenue = (orders.data ?? []).reduce((s, o) => s + Number(o.total_amount), 0);
    return sendSuccess(res, {
      total_users: users.count ?? 0,
      total_restaurants: restaurants.count ?? 0,
      total_orders: (orders.data ?? []).length,
      pending_approvals: pending.count ?? 0,
      total_revenue: revenue,
    });
  }),
);

adminRouter.get(
  "/users",
  asyncHandler(async (_req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("users")
      .select("id, full_name, email, phone, role, account_status, created_at")
      .order("created_at", { ascending: false });
    return sendSuccess(res, data ?? []);
  }),
);

adminRouter.patch(
  "/users/:id/status",
  asyncHandler(async (req, res) => {
    const status = req.body.account_status as "active" | "suspended";
    if (!["active", "suspended"].includes(status)) throw new AppError("Invalid status", 400, "BAD_STATUS");
    const { data } = await getSupabaseAdmin()
      .from("users")
      .update({ account_status: status })
      .eq("id", req.params.id)
      .select("id, full_name, account_status")
      .single();
    await logAdminAction(req.user!.id, `user_${status}`, "user", String(req.params.id));
    return sendSuccess(res, data, "User status updated");
  }),
);

adminRouter.patch(
  "/restaurants/:id/approval",
  asyncHandler(async (req, res) => {
    const approval = req.body.approval_status as "approved" | "rejected" | "suspended";
    if (!["approved", "rejected", "suspended"].includes(approval)) {
      throw new AppError("Invalid approval status", 400, "BAD_STATUS");
    }
    const { data } = await getSupabaseAdmin()
      .from("restaurants")
      .update({ approval_status: approval, is_open: approval === "approved" })
      .eq("id", req.params.id)
      .select()
      .single();
    await logAdminAction(req.user!.id, `restaurant_${approval}`, "restaurant", String(req.params.id));
    return sendSuccess(res, data, `Restaurant ${approval}`);
  }),
);

adminRouter.get(
  "/audit-logs",
  asyncHandler(async (_req, res) => {
    const { data } = await getSupabaseAdmin()
      .from("admin_audit_logs")
      .select("*, users(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(100);
    return sendSuccess(res, data ?? []);
  }),
);

export const analyticsRouter = Router();
analyticsRouter.use(authenticate, authorize("restaurant_owner", "super_admin"));

analyticsRouter.get(
  "/restaurant/:id",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: rest } = await supabase.from("restaurants").select("owner_id").eq("id", req.params.id).single();
    if (!rest) throw new AppError("Restaurant not found", 404, "NOT_FOUND");
    if (req.user!.role !== "super_admin" && rest.owner_id !== req.user!.id) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }
    const { data: orders } = await supabase
      .from("orders")
      .select("total_amount, order_status, created_at")
      .eq("restaurant_id", req.params.id);
    const list = orders ?? [];
    const revenue = list
      .filter((o) => o.order_status !== "rejected" && o.order_status !== "cancelled")
      .reduce((s, o) => s + Number(o.total_amount), 0);
    return sendSuccess(res, {
      total_orders: list.length,
      completed_orders: list.filter((o) => o.order_status === "delivered").length,
      cancelled_orders: list.filter((o) => o.order_status === "cancelled" || o.order_status === "rejected").length,
      total_revenue: revenue,
    });
  }),
);

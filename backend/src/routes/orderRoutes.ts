import { Router } from "express";
import { getSupabaseAdmin } from "../config/supabase.js";
import { authenticate, authorize } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  AddToCartSchema,
  PlaceOrderSchema,
  UpdateCartItemSchema,
  UpdateOrderStatusSchema,
} from "../validators/schemas.js";
import { placeOrderFromCart } from "../services/orderService.js";
import { handlePaymentWebhook, initiatePayment } from "../services/paymentService.js";
import { AppError, asyncHandler } from "../utils/errors.js";
import { sendSuccess } from "../utils/response.js";

export const cartRouter = Router();
cartRouter.use(authenticate, authorize("customer"));

cartRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: cart } = await supabase
      .from("carts")
      .select("id, restaurant_id, cart_items(id, food_item_id, quantity, customization, unit_price, food_items(food_name, price, discounted_price, image_url, food_type))")
      .eq("customer_id", req.user!.id)
      .maybeSingle();
    return sendSuccess(res, cart ?? { id: null, restaurant_id: null, cart_items: [] });
  }),
);

cartRouter.post(
  "/items",
  validateBody(AddToCartSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { food_item_id, quantity, customization } = req.body;

    // Authoritative price lookup from database
    const { data: food } = await supabase
      .from("food_items")
      .select("id, restaurant_id, price, discounted_price, availability")
      .eq("id", food_item_id)
      .single();
    if (!food || !food.availability) throw new AppError("Food item unavailable", 404, "ITEM_UNAVAILABLE");

    let { data: cart } = await supabase
      .from("carts")
      .select("id, restaurant_id")
      .eq("customer_id", req.user!.id)
      .maybeSingle();

    if (!cart) {
      const created = await supabase
        .from("carts")
        .insert({ customer_id: req.user!.id, restaurant_id: food.restaurant_id })
        .select("id, restaurant_id")
        .single();
      cart = created.data;
    } else if (cart.restaurant_id && cart.restaurant_id !== food.restaurant_id) {
      // Single-restaurant cart enforcement
      await supabase.from("cart_items").delete().eq("cart_id", cart.id);
      await supabase.from("carts").update({ restaurant_id: food.restaurant_id }).eq("id", cart.id);
    } else if (!cart.restaurant_id) {
      await supabase.from("carts").update({ restaurant_id: food.restaurant_id }).eq("id", cart.id);
    }

    const basePrice = Number(food.discounted_price ?? food.price);
    const { data: item, error } = await supabase
      .from("cart_items")
      .insert({
        cart_id: cart!.id,
        food_item_id,
        quantity,
        customization,
        unit_price: basePrice,
      })
      .select()
      .single();

    if (error) throw new AppError("Item already in cart or invalid request", 409, "CART_CONFLICT");
    return sendSuccess(res, item, "Added to cart", 201);
  }),
);

cartRouter.patch(
  "/items/:id",
  validateBody(UpdateCartItemSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    if (req.body.quantity === 0) {
      await supabase.from("cart_items").delete().eq("id", req.params.id);
      return sendSuccess(res, null, "Item removed");
    }
    const { data } = await supabase
      .from("cart_items")
      .update({ quantity: req.body.quantity })
      .eq("id", req.params.id)
      .select()
      .single();
    return sendSuccess(res, data, "Quantity updated");
  }),
);

cartRouter.delete(
  "/",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: cart } = await supabase.from("carts").select("id").eq("customer_id", req.user!.id).maybeSingle();
    if (cart) {
      await supabase.from("cart_items").delete().eq("cart_id", cart.id);
      await supabase.from("carts").update({ restaurant_id: null }).eq("id", cart.id);
    }
    return sendSuccess(res, null, "Cart cleared");
  }),
);

export const ordersRouter = Router();
ordersRouter.use(authenticate);

ordersRouter.get(
  "/",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    let q = supabase
      .from("orders")
      .select("*, order_items(*), restaurants(restaurant_name)")
      .order("created_at", { ascending: false });

    if (req.user!.role === "customer") q = q.eq("customer_id", req.user!.id);
    else if (req.user!.role === "delivery_partner") q = q.eq("delivery_partner_id", req.user!.id);
    else if (req.user!.role === "restaurant_owner") {
      const { data: rests } = await supabase.from("restaurants").select("id").eq("owner_id", req.user!.id);
      const ids = (rests ?? []).map((r) => r.id as string);
      if (ids.length === 0) return sendSuccess(res, []);
      q = q.in("restaurant_id", ids);
    }

    const { data } = await q;
    return sendSuccess(res, data ?? []);
  }),
);

ordersRouter.post(
  "/",
  authorize("customer"),
  validateBody(PlaceOrderSchema),
  asyncHandler(async (req, res) => {
    const order = await placeOrderFromCart({
      customerId: req.user!.id,
      deliveryAddressId: req.body.delivery_address_id,
      deliveryAddressSnapshot: req.body.delivery_address_snapshot,
      couponCode: req.body.coupon_code,
      paymentMethod: req.body.payment_method,
      deliveryInstructions: req.body.delivery_instructions,
    });
    return sendSuccess(res, order, "Order placed successfully", 201);
  }),
);

ordersRouter.patch(
  "/:id/status",
  authorize("restaurant_owner", "super_admin"),
  validateBody(UpdateOrderStatusSchema),
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { order_status, description } = req.body;
    const { data: order } = await supabase
      .from("orders")
      .select("id, customer_id, order_number, restaurant_id, restaurants(owner_id)")
      .eq("id", req.params.id)
      .single();

    if (!order) throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
    const ownerId = (order.restaurants as unknown as { owner_id?: string })?.owner_id;
    if (req.user!.role !== "super_admin" && ownerId !== req.user!.id) {
      throw new AppError("Forbidden", 403, "FORBIDDEN");
    }

    const { data: updated } = await supabase
      .from("orders")
      .update({ order_status })
      .eq("id", order.id)
      .select()
      .single();

    await supabase.from("order_status_history").insert({
      order_id: order.id,
      status: order_status,
      description: description ?? `Order marked as ${order_status.replace(/_/g, " ")}`,
      updated_by: req.user!.id,
    });

    // When ready, auto-create unassigned delivery assignment
    if (order_status === "ready") {
      await supabase
        .from("delivery_assignments")
        .upsert({ order_id: order.id, assignment_status: "assigned", delivery_fee: 45 }, { onConflict: "order_id" });
    }

    await supabase.from("notifications").insert({
      user_id: order.customer_id,
      title: `Order ${order.order_number} Updated`,
      message: `Your order is now ${order_status.replace(/_/g, " ")}.`,
      notification_type: "order",
    });

    return sendSuccess(res, updated, "Order status updated");
  }),
);

export const trackingRouter = Router();
trackingRouter.use(authenticate);

trackingRouter.get(
  "/:orderId",
  asyncHandler(async (req, res) => {
    const supabase = getSupabaseAdmin();
    const { data: order } = await supabase
      .from("orders")
      .select("*, order_items(*), order_status_history(*), delivery_locations(*)")
      .eq("id", req.params.orderId)
      .single();

    if (!order) throw new AppError("Order not found", 404, "NOT_FOUND");
    const allowed =
      order.customer_id === req.user!.id ||
      order.delivery_partner_id === req.user!.id ||
      req.user!.role === "super_admin";
    if (!allowed) {
      const { data: rest } = await supabase.from("restaurants").select("owner_id").eq("id", order.restaurant_id).single();
      if (rest?.owner_id !== req.user!.id) throw new AppError("Forbidden", 403, "FORBIDDEN");
    }
    return sendSuccess(res, order);
  }),
);

export const paymentsRouter = Router();

paymentsRouter.post(
  "/initiate/:orderId",
  authenticate,
  authorize("customer"),
  asyncHandler(async (req, res) => {
    const result = await initiatePayment(String(req.params.orderId), req.user!.id);
    return sendSuccess(res, result);
  }),
);

paymentsRouter.post(
  "/webhook",
  asyncHandler(async (req, res) => {
    const signature = String(req.headers["x-razorpay-signature"] ?? "");
    const rawBody = JSON.stringify(req.body);
    const result = await handlePaymentWebhook(rawBody, signature);
    return sendSuccess(res, result);
  }),
);

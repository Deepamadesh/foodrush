import { getSupabaseAdmin } from "../config/supabase.js";
import { AppError } from "../utils/errors.js";

interface PlaceOrderInput {
  customerId: string;
  deliveryAddressId?: string;
  deliveryAddressSnapshot: string;
  couponCode?: string;
  paymentMethod: "cod" | "upi" | "card" | "razorpay";
  deliveryInstructions?: string;
}

/**
 * Places an order strictly using database prices — never trusts frontend totals or discounts.
 */
export async function placeOrderFromCart(input: PlaceOrderInput) {
  const supabase = getSupabaseAdmin();

  const { data: cart, error: cartErr } = await supabase
    .from("carts")
    .select("id, restaurant_id")
    .eq("customer_id", input.customerId)
    .maybeSingle();

  if (cartErr || !cart || !cart.restaurant_id) {
    throw new AppError("Your cart is empty", 400, "EMPTY_CART");
  }

  const { data: restaurant, error: restErr } = await supabase
    .from("restaurants")
    .select("id, owner_id, restaurant_name, is_open, approval_status, delivery_fee, minimum_order, estimated_delivery_minutes")
    .eq("id", cart.restaurant_id)
    .single();

  if (restErr || !restaurant) {
    throw new AppError("Restaurant not found", 404, "RESTAURANT_NOT_FOUND");
  }
  if (restaurant.approval_status !== "approved" || !restaurant.is_open) {
    throw new AppError("This restaurant is currently unavailable for orders", 409, "RESTAURANT_CLOSED");
  }

  const { data: cartItems, error: itemsErr } = await supabase
    .from("cart_items")
    .select("id, food_item_id, quantity, customization")
    .eq("cart_id", cart.id);

  if (itemsErr || !cartItems || cartItems.length === 0) {
    throw new AppError("Your cart has no items", 400, "EMPTY_CART");
  }

  const foodIds = cartItems.map((i) => i.food_item_id as string);
  const { data: foods, error: foodsErr } = await supabase
    .from("food_items")
    .select("id, food_name, price, discounted_price, availability, stock_quantity")
    .in("id", foodIds);

  if (foodsErr || !foods) {
    throw new AppError("Failed to validate menu items", 500, "MENU_LOOKUP_FAILED");
  }

  const foodMap = new Map(foods.map((f) => [f.id as string, f]));
  let subtotal = 0;

  const orderItemsPayload = cartItems.map((ci) => {
    const food = foodMap.get(ci.food_item_id as string);
    if (!food || !food.availability) {
      throw new AppError(`Item is no longer available`, 409, "ITEM_UNAVAILABLE");
    }
    const qty = Number(ci.quantity);
    if (Number(food.stock_quantity) < qty) {
      throw new AppError(`Insufficient stock for ${food.food_name}`, 409, "OUT_OF_STOCK");
    }
    const basePrice = Number(food.discounted_price ?? food.price);
    const customizations = Array.isArray(ci.customization)
      ? (ci.customization as { name?: string; price?: number }[])
      : [];
    const customTotal = customizations.reduce((s, c) => s + Math.max(0, Number(c.price ?? 0)), 0);
    const unitPrice = basePrice + customTotal;
    const itemTotal = unitPrice * qty;
    subtotal += itemTotal;

    return {
      food_item_id: food.id as string,
      food_name: food.food_name as string,
      quantity: qty,
      unit_price: unitPrice,
      customization: customizations,
      item_total: itemTotal,
      remaining_stock: Number(food.stock_quantity) - qty,
    };
  });

  if (subtotal < Number(restaurant.minimum_order)) {
    throw new AppError(
      `Minimum order amount is ₹${restaurant.minimum_order}`,
      400,
      "BELOW_MIN_ORDER",
    );
  }

  // Coupon validation
  let discount = 0;
  let couponId: string | null = null;
  if (input.couponCode) {
    const code = input.couponCode.trim().toUpperCase();
    const { data: cp } = await supabase
      .from("coupons")
      .select("*")
      .eq("coupon_code", code)
      .eq("is_active", true)
      .maybeSingle();

    if (!cp) throw new AppError("Invalid or inactive coupon code", 400, "INVALID_COUPON");
    if (new Date(cp.expiry_date as string) < new Date()) {
      throw new AppError("Coupon has expired", 400, "COUPON_EXPIRED");
    }
    if (cp.usage_limit && Number(cp.usage_count) >= Number(cp.usage_limit)) {
      throw new AppError("Coupon usage limit reached", 400, "COUPON_EXHAUSTED");
    }
    if (subtotal < Number(cp.minimum_order)) {
      throw new AppError(`Minimum order ₹${cp.minimum_order} required for ${code}`, 400, "COUPON_MIN_NOT_MET");
    }
    discount =
      cp.discount_type === "flat"
        ? Number(cp.discount_value)
        : Math.min(Number(cp.maximum_discount), Math.round((subtotal * Number(cp.discount_value)) / 100));
    couponId = cp.id as string;
  }

  const deliveryFee = Number(restaurant.delivery_fee);
  const tax = Math.round(subtotal * 0.05);
  const totalAmount = Math.max(0, subtotal + deliveryFee + tax - discount);
  const orderNumber = `FR-${Date.now().toString().slice(-6)}-${Math.floor(10 + Math.random() * 89)}`;
  const eta = new Date(Date.now() + Number(restaurant.estimated_delivery_minutes) * 60000).toISOString();

  const { data: order, error: orderErr } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      customer_id: input.customerId,
      restaurant_id: restaurant.id,
      delivery_address_id: input.deliveryAddressId ?? null,
      delivery_address_snapshot: input.deliveryAddressSnapshot,
      subtotal,
      delivery_fee: deliveryFee,
      tax,
      discount,
      total_amount: totalAmount,
      coupon_id: couponId,
      payment_method: input.paymentMethod,
      payment_status: input.paymentMethod === "cod" ? "cod" : "pending",
      order_status: "placed",
      delivery_instructions: input.deliveryInstructions ?? null,
      estimated_delivery_time: eta,
    })
    .select()
    .single();

  if (orderErr || !order) {
    throw new AppError("Failed to create order", 500, "ORDER_CREATE_FAILED");
  }

  // Insert order item snapshots
  await supabase.from("order_items").insert(
    orderItemsPayload.map(({ remaining_stock: _, ...row }) => ({ ...row, order_id: order.id })),
  );

  // Decrement stock
  for (const row of orderItemsPayload) {
    await supabase
      .from("food_items")
      .update({ stock_quantity: row.remaining_stock })
      .eq("id", row.food_item_id);
  }

  // Record coupon usage
  if (couponId) {
    await supabase.from("coupon_usage").insert({
      coupon_id: couponId,
      customer_id: input.customerId,
      order_id: order.id,
    });
  }

  // Order history & payment row
  await supabase.from("order_status_history").insert({
    order_id: order.id,
    status: "placed",
    description: `Order ${orderNumber} placed by customer`,
    updated_by: input.customerId,
  });

  await supabase.from("payments").insert({
    order_id: order.id,
    payment_method: input.paymentMethod,
    amount: totalAmount,
    payment_status: input.paymentMethod === "cod" ? "cod" : "pending",
    idempotency_key: `order:${order.id}`,
  });

  // Notify restaurant owner
  await supabase.from("notifications").insert({
    user_id: restaurant.owner_id,
    title: `New Order ${orderNumber}`,
    message: `₹${totalAmount} order received with ${orderItemsPayload.length} item(s).`,
    notification_type: "restaurant",
  });

  // Award loyalty points (demo rule: 10% of order total)
  const pts = Math.max(10, Math.round(totalAmount * 0.1));
  await supabase.from("loyalty_transactions").insert({
    customer_id: input.customerId,
    points: pts,
    transaction_type: "earned",
    description: `Earned on order ${orderNumber}`,
    order_id: order.id,
  });

  // Clear cart
  await supabase.from("cart_items").delete().eq("cart_id", cart.id);
  await supabase.from("carts").update({ restaurant_id: null }).eq("id", cart.id);

  return order;
}

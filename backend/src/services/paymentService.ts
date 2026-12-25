import crypto from "crypto";
import { env, isRazorpayConfigured } from "../config/env.js";
import { getSupabaseAdmin } from "../config/supabase.js";
import { AppError } from "../utils/errors.js";

/**
 * Payment service prepared for Razorpay test/production mode.
 * Never trusts frontend payment success — verifies HMAC-SHA256 signatures server-side.
 */
export async function initiatePayment(orderId: string, customerId: string) {
  const supabase = getSupabaseAdmin();
  const { data: order, error } = await supabase
    .from("orders")
    .select("id, order_number, total_amount, payment_method, payment_status, customer_id")
    .eq("id", orderId)
    .single();

  if (error || !order) throw new AppError("Order not found", 404, "ORDER_NOT_FOUND");
  if (order.customer_id !== customerId) throw new AppError("Forbidden", 403, "FORBIDDEN");

  if (order.payment_method === "cod") {
    return { mode: "cod", order_id: order.id, status: "cod", message: "Cash on Delivery selected" };
  }

  if (!isRazorpayConfigured) {
    return {
      mode: "sandbox_unconfigured",
      order_id: order.id,
      amount_inr: Number(order.total_amount),
      message: "Online payments are not live yet. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in backend/.env to enable Razorpay test mode.",
    };
  }

  return {
    mode: "razorpay_ready",
    order_id: order.id,
    amount_paise: Math.round(Number(order.total_amount) * 100),
    currency: "INR",
    key_id: env.RAZORPAY_KEY_ID,
  };
}

export function verifyRazorpaySignature(payload: string, signature: string, secret: string): boolean {
  const expected = crypto.createHmac("sha256", secret).update(payload).digest("hex");
  const sigBuf = Buffer.from(signature, "utf8");
  const expBuf = Buffer.from(expected, "utf8");
  if (sigBuf.length !== expBuf.length) return false;
  return crypto.timingSafeEqual(sigBuf, expBuf);
}

export async function handlePaymentWebhook(rawBody: string, signature: string) {
  if (!env.RAZORPAY_WEBHOOK_SECRET) {
    throw new AppError("Webhook secret not configured", 503, "WEBHOOK_NOT_CONFIGURED");
  }
  const valid = verifyRazorpaySignature(rawBody, signature, env.RAZORPAY_WEBHOOK_SECRET);
  if (!valid) {
    throw new AppError("Invalid payment signature", 400, "INVALID_SIGNATURE");
  }

  const event = JSON.parse(rawBody) as {
    event?: string;
    payload?: { payment?: { entity?: { id?: string; notes?: { order_id?: string }; amount?: number } } };
  };
  const entity = event.payload?.payment?.entity;
  const orderId = entity?.notes?.order_id;
  if (!orderId || !entity?.id) return { ignored: true };

  const supabase = getSupabaseAdmin();
  // Idempotent update using transaction_reference
  await supabase
    .from("payments")
    .update({ payment_status: "paid", transaction_reference: entity.id, provider_payload: event })
    .eq("order_id", orderId)
    .neq("payment_status", "paid");

  await supabase.from("orders").update({ payment_status: "paid" }).eq("id", orderId);
  return { processed: true, orderId };
}

import Stripe from "https://esm.sh/stripe@14?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";
import { validateCompletedCheckout } from "../_shared/payment-validation.ts";

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const stripe = new Stripe(stripeSecretKey, {
  apiVersion: "2024-04-10",
  httpClient: Stripe.createFetchHttpClient(),
});
const supabase = createClient(
  Deno.env.get("SUPABASE_URL") ?? "",
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
);
const webhookSecret = Deno.env.get("STRIPE_WEBHOOK_SECRET") ?? "";

Deno.serve(async (req) => {
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });
  if (!stripeSecretKey.startsWith("sk_test_") || !webhookSecret.startsWith("whsec_")) {
    console.error("Stripe webhook test-mode secrets are not configured");
    return new Response("Webhook is not configured", { status: 503 });
  }
  const signature = req.headers.get("stripe-signature");
  if (!signature) return new Response("Missing stripe-signature header", { status: 400 });

  const body = await req.text();
  let event: Stripe.Event;
  try {
    event = await stripe.webhooks.constructEventAsync(body, signature, webhookSecret);
  } catch (error) {
    console.error("Webhook signature verification failed:", error);
    return new Response("Invalid signature", { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;
    if (!orderId) return new Response("Missing order_id", { status: 400 });

    const { data: order, error: orderError } = await supabase
      .from("orders")
      .select("id, total, payment_status, stripe_session_id")
      .eq("id", orderId)
      .maybeSingle();
    if (orderError) {
      console.error("Failed to load order for webhook:", orderError);
      return new Response("Order lookup failed", { status: 500 });
    }
    if (!order) return new Response("Order not found", { status: 404 });

    const validation = validateCompletedCheckout(order, {
      order_id: session.metadata?.order_id ?? null,
      id: session.id,
      mode: session.mode,
      payment_status: session.payment_status,
      currency: session.currency,
      amount_total: session.amount_total,
    });
    if (validation === "already_processed") {
      return Response.json({ received: true });
    }
    if (validation !== "apply") {
      console.error(`Unexpected payment state for order ${orderId}`);
      return new Response("Order payment state mismatch", { status: 409 });
    }

    const paymentIntentId =
      typeof session.payment_intent === "string"
        ? session.payment_intent
        : (session.payment_intent?.id ?? null);
    const { error: updateError } = await supabase
      .from("orders")
      .update({
        payment_status: "paid",
        stripe_payment_intent_id: paymentIntentId,
        status: "placed",
      })
      .eq("id", orderId)
      .eq("payment_status", "pending")
      .eq("stripe_session_id", session.id);
    if (updateError) {
      console.error("Failed to update order payment status:", updateError);
      return new Response("DB update failed", { status: 500 });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object as Stripe.Checkout.Session;
    const orderId = session.metadata?.order_id;
    if (orderId) {
      const { error } = await supabase
        .from("orders")
        .update({ payment_status: "failed", status: "cancelled" })
        .eq("id", orderId)
        .eq("stripe_session_id", session.id)
        .eq("payment_status", "pending");
      if (error) {
        console.error("Failed to expire pending order:", error);
        return new Response("DB update failed", { status: 500 });
      }
    }
  }

  return Response.json({ received: true });
});

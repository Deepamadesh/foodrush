import Stripe from "https://esm.sh/stripe@14?target=deno";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2?target=deno";

const stripeSecretKey = Deno.env.get("STRIPE_SECRET_KEY") ?? "";
const stripe = new Stripe(stripeSecretKey, {
  apiVersion: "2024-04-10",
  httpClient: Stripe.createFetchHttpClient(),
});

const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const anonKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const appUrl = (Deno.env.get("APP_URL") ?? "").replace(/\/+$/, "");
const adminClient = createClient(supabaseUrl, serviceRoleKey);

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (!appUrl || (origin && origin !== appUrl)) {
    return new Response("Origin not allowed", { status: 403 });
  }
  const corsHeaders = {
    "Access-Control-Allow-Origin": appUrl,
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
    "Access-Control-Allow-Methods": "POST, OPTIONS",
    Vary: "Origin",
  };
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }
  if (req.method !== "POST") {
    return new Response("Method not allowed", { status: 405, headers: corsHeaders });
  }

  try {
    if (!stripeSecretKey.startsWith("sk_test_")) {
      return Response.json(
        { error: "Stripe test-mode secret is not configured" },
        { status: 503, headers: corsHeaders },
      );
    }

    const authorization = req.headers.get("authorization");
    const token = authorization?.match(/^Bearer\s+(.+)$/i)?.[1];
    if (!token || !anonKey || !serviceRoleKey) {
      return Response.json(
        { error: "Authentication required" },
        { status: 401, headers: corsHeaders },
      );
    }
    const authClient = createClient(supabaseUrl, anonKey, {
      global: { headers: { Authorization: `Bearer ${token}` } },
      auth: { persistSession: false, autoRefreshToken: false },
    });
    const { data: authData, error: authError } = await authClient.auth.getUser(token);
    if (authError || !authData.user) {
      return Response.json(
        { error: "Authentication required" },
        { status: 401, headers: corsHeaders },
      );
    }

    const body = await req.json();
    const orderId = typeof body.orderId === "string" ? body.orderId : "";
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(orderId)) {
      return Response.json({ error: "Invalid order" }, { status: 400, headers: corsHeaders });
    }

    const { data: order, error: orderError } = await adminClient
      .from("orders")
      .select("id, user_id, subtotal, tax, delivery_fee, total, payment_status")
      .eq("id", orderId)
      .eq("user_id", authData.user.id)
      .single();
    if (orderError || !order) {
      return Response.json({ error: "Order not found" }, { status: 404, headers: corsHeaders });
    }
    if (order.payment_status !== "pending") {
      return Response.json(
        { error: "Order already processed" },
        { status: 409, headers: corsHeaders },
      );
    }

    const { data: items, error: itemsError } = await adminClient
      .from("order_items")
      .select("name, price, qty")
      .eq("order_id", orderId);
    if (itemsError) throw itemsError;
    if (!items?.length || items.some((item) => item.qty < 1 || Number(item.price) <= 0)) {
      return Response.json(
        { error: "Order has no payable items" },
        { status: 400, headers: corsHeaders },
      );
    }

    const itemSubtotal = items.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
    const expectedTax = Math.round(itemSubtotal * 0.05 * 100) / 100;
    const expectedTotal = itemSubtotal + expectedTax + Number(order.delivery_fee);
    if (
      Math.round(itemSubtotal * 100) !== Math.round(Number(order.subtotal) * 100) ||
      Math.round(expectedTax * 100) !== Math.round(Number(order.tax) * 100) ||
      Math.round(expectedTotal * 100) !== Math.round(Number(order.total) * 100)
    ) {
      return Response.json(
        { error: "Order totals failed verification" },
        { status: 409, headers: corsHeaders },
      );
    }

    const lineItems: Stripe.Checkout.SessionCreateParams.LineItem[] = items.map((item) => ({
      price_data: {
        currency: "inr",
        product_data: { name: item.name },
        unit_amount: Math.round(Number(item.price) * 100),
      },
      quantity: item.qty,
    }));
    lineItems.push(
      {
        price_data: {
          currency: "inr",
          product_data: { name: "GST (5%)" },
          unit_amount: Math.round(Number(order.tax) * 100),
        },
        quantity: 1,
      },
      {
        price_data: {
          currency: "inr",
          product_data: { name: "Delivery fee" },
          unit_amount: Math.round(Number(order.delivery_fee) * 100),
        },
        quantity: 1,
      },
    );

    const session = await stripe.checkout.sessions.create(
      {
        payment_method_types: ["card"],
        line_items: lineItems,
        mode: "payment",
        success_url: `${appUrl}/orders/${orderId}?payment=success`,
        cancel_url: `${appUrl}/checkout?payment=cancelled`,
        metadata: { order_id: orderId },
      },
      { idempotencyKey: `foodrush-order-${orderId}` },
    );

    const { error: updateError } = await adminClient
      .from("orders")
      .update({ stripe_session_id: session.id })
      .eq("id", orderId)
      .eq("payment_status", "pending");
    if (updateError) throw updateError;

    return Response.json({ url: session.url }, { headers: corsHeaders });
  } catch (error) {
    console.error("Stripe session error:", error);
    return Response.json(
      { error: "Failed to create checkout session" },
      { status: 500, headers: corsHeaders },
    );
  }
});

import { getSupabaseAdmin } from "../config/supabase.js";

/**
 * Rule-based recommendation engine querying live PostgreSQL catalog.
 * Clean interface ready to swap in an LLM provider in the future.
 */
export async function getRushBotRecommendation(message: string) {
  const q = message.toLowerCase();
  const supabase = getSupabaseAdmin();

  let query = supabase
    .from("food_items")
    .select("id, food_name, price, food_type, rating, image_url, restaurant_id, restaurants(restaurant_name)")
    .eq("availability", true)
    .order("rating", { ascending: false })
    .limit(4);

  let reply = "Here are some top-rated dishes trending right now on FoodRush:";

  if (q.includes("veg") && (q.includes("250") || q.includes("budget") || q.includes("cheap"))) {
    query = query.eq("food_type", "veg").lte("price", 250);
    reply = "Here are delicious vegetarian meals under ₹250:";
  } else if (q.includes("veg")) {
    query = query.eq("food_type", "veg");
    reply = "Here are our highest-rated vegetarian favorites:";
  } else if (q.includes("biryani")) {
    query = query.ilike("food_name", "%biryani%");
    reply = "Freshly steamed dum biryanis picked just for you:";
  } else if (q.includes("pizza") || q.includes("pasta")) {
    query = query.or("food_name.ilike.%pizza%,food_name.ilike.%pasta%");
    reply = "Here are our top woodfire Italian dishes:";
  } else if (q.includes("dessert") || q.includes("sweet") || q.includes("cake")) {
    query = query.or("food_name.ilike.%cake%,food_name.ilike.%brownie%,food_name.ilike.%dessert%");
    reply = "Sweet picks to satisfy your craving:";
  } else if (q.includes("coupon") || q.includes("offer") || q.includes("discount")) {
    const { data: coupons } = await supabase
      .from("coupons")
      .select("coupon_code, description")
      .eq("is_active", true)
      .limit(3);
    return {
      mode: "rule_based",
      reply: "Here are the active FoodRush offers you can apply at checkout:",
      coupons: coupons ?? [],
      suggestions: [],
    };
  }

  const { data } = await query;
  return {
    mode: "rule_based",
    reply,
    suggestions: data ?? [],
  };
}

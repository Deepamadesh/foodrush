import { supabase } from "@/integrations/supabase/client";

export async function createCheckoutUrl(orderId: string): Promise<string> {
  const { data, error } = await supabase.functions.invoke("create-checkout-session", {
    body: { orderId },
  });
  if (error) throw error;
  if (typeof data?.url !== "string") {
    throw new Error("Secure checkout did not return a payment URL.");
  }
  return data.url;
}

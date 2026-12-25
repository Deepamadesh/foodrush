import { supabase } from "@/integrations/supabase/client";

/**
 * Subscribe to live order status updates via Supabase Realtime.
 * Returns a cleanup function to prevent duplicate listeners.
 */
export function subscribeToOrderUpdates(orderId: string, onChange: (payload: unknown) => void) {
  const channel = supabase
    .channel(`order-live-${orderId}`)
    .on(
      "postgres_changes",
      { event: "*", schema: "public", table: "orders", filter: `id=eq.${orderId}` },
      (payload) => onChange(payload.new),
    )
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "order_status_history", filter: `order_id=eq.${orderId}` },
      (payload) => onChange(payload.new),
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

export function subscribeToUserNotifications(userId: string, onNotification: (payload: unknown) => void) {
  const channel = supabase
    .channel(`notifications-${userId}`)
    .on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "notifications", filter: `user_id=eq.${userId}` },
      (payload) => onNotification(payload.new),
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}

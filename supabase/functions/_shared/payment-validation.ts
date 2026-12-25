export type OrderPaymentRecord = {
  id: string;
  total: number;
  payment_status: string;
  stripe_session_id: string | null;
};

export type CompletedCheckoutRecord = {
  order_id: string | null;
  id: string;
  mode: string | null;
  payment_status: string;
  currency: string | null;
  amount_total: number | null;
};

export function validateCompletedCheckout(
  order: OrderPaymentRecord,
  session: CompletedCheckoutRecord,
): "apply" | "already_processed" | "invalid" {
  if (
    session.order_id !== order.id ||
    session.mode !== "payment" ||
    session.payment_status !== "paid" ||
    session.currency !== "inr" ||
    session.amount_total !== Math.round(Number(order.total) * 100) ||
    order.stripe_session_id !== session.id
  ) {
    return "invalid";
  }
  if (order.payment_status === "paid") return "already_processed";
  return order.payment_status === "pending" ? "apply" : "invalid";
}

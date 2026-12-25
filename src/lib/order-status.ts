export type OrderStatus =
  "placed" | "accepted" | "preparing" | "out_for_delivery" | "delivered" | "cancelled";

const allowedTransitions: Record<OrderStatus, readonly OrderStatus[]> = {
  placed: ["accepted", "cancelled"],
  accepted: ["preparing"],
  preparing: ["out_for_delivery"],
  out_for_delivery: ["delivered"],
  delivered: [],
  cancelled: [],
};

function isOrderStatus(status: string): status is OrderStatus {
  return Object.prototype.hasOwnProperty.call(allowedTransitions, status);
}

export function nextRestaurantOrderStatus(status: string): OrderStatus | undefined {
  if (!isOrderStatus(status)) return undefined;
  const transitions = allowedTransitions[status];
  return transitions.find((next) => next !== "cancelled");
}

export function isAllowedOrderStatusTransition(current: string, next: string): boolean {
  if (!isOrderStatus(current) || !isOrderStatus(next)) return false;
  return allowedTransitions[current].includes(next);
}

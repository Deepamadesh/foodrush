type PricedItem = {
  price: number;
  qty: number;
};

function roundToCents(value: number) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function calculateOrderTotals(items: PricedItem[], deliveryFee: number) {
  const subtotal = roundToCents(items.reduce((sum, item) => sum + item.price * item.qty, 0));
  const tax = roundToCents(subtotal * 0.05);
  return {
    subtotal,
    tax,
    deliveryFee: roundToCents(deliveryFee),
    total: roundToCents(subtotal + tax + deliveryFee),
  };
}

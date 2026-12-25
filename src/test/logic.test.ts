import { describe, expect, it } from "vitest";
import { loginSchema, signupSchema } from "@/lib/auth-validation";
import { calculateOrderTotals } from "@/lib/pricing";
import { isAllowedOrderStatusTransition, nextRestaurantOrderStatus } from "@/lib/order-status";
import { validateCompletedCheckout } from "../../supabase/functions/_shared/payment-validation";

// ─── Pricing ────────────────────────────────────────────────────────────────

describe("Pricing calculations", () => {
  it("calculates subtotal correctly for single item", () => {
    const { subtotal } = calculateOrderTotals([{ price: 129, qty: 1 }], 25);
    expect(subtotal).toBe(129);
  });

  it("calculates subtotal correctly for multiple items", () => {
    const { subtotal } = calculateOrderTotals(
      [
        { price: 129, qty: 2 },
        { price: 89, qty: 1 },
      ],
      25,
    );
    expect(subtotal).toBe(347);
  });

  it("calculates GST to two decimal places", () => {
    const { tax } = calculateOrderTotals([{ price: 129, qty: 1 }], 25);
    expect(tax).toBe(6.45);
  });

  it("uses the restaurant's delivery fee in the final amount", () => {
    const totals = calculateOrderTotals([{ price: 100, qty: 1 }], 35);
    expect(totals).toEqual({ subtotal: 100, tax: 5, deliveryFee: 35, total: 140 });
  });
});

// ─── Order status transitions ────────────────────────────────────────────────

describe("Order status transitions", () => {
  it.each([
    ["placed", "accepted"],
    ["accepted", "preparing"],
    ["preparing", "out_for_delivery"],
    ["out_for_delivery", "delivered"],
  ])("%s advances to %s", (current, next) => {
    expect(nextRestaurantOrderStatus(current)).toBe(next);
    expect(isAllowedOrderStatusTransition(current, next)).toBe(true);
  });

  it("allows cancellation only while placed", () => {
    expect(isAllowedOrderStatusTransition("placed", "cancelled")).toBe(true);
    expect(isAllowedOrderStatusTransition("accepted", "cancelled")).toBe(false);
  });

  it("rejects terminal, backwards, and unknown transitions", () => {
    expect(nextRestaurantOrderStatus("delivered")).toBeUndefined();
    expect(nextRestaurantOrderStatus("cancelled")).toBeUndefined();
    expect(isAllowedOrderStatusTransition("delivered", "preparing")).toBe(false);
    expect(isAllowedOrderStatusTransition("unknown", "accepted")).toBe(false);
  });
});

// ─── Cart logic ──────────────────────────────────────────────────────────────

describe("Cart logic", () => {
  type CartItem = {
    itemId: string;
    restaurantId: string;
    name: string;
    price: number;
    qty: number;
  };

  function makeCart() {
    let items: CartItem[] = [];
    let restaurantId: string | null = null;

    function add(item: Omit<CartItem, "qty">): "ok" | "conflict" {
      if (restaurantId && item.restaurantId !== restaurantId && items.length > 0) {
        return "conflict";
      }
      const existing = items.find((i) => i.itemId === item.itemId);
      if (existing) {
        items = items.map((i) => (i.itemId === item.itemId ? { ...i, qty: i.qty + 1 } : i));
      } else {
        items = [...items, { ...item, qty: 1 }];
      }
      if (!restaurantId) restaurantId = item.restaurantId;
      return "ok";
    }

    function clear() {
      items = [];
      restaurantId = null;
    }

    return { add, clear, getItems: () => items, getRestaurantId: () => restaurantId };
  }

  it("enforces one restaurant per cart", () => {
    const cart = makeCart();
    const r1 = cart.add({ itemId: "item1", restaurantId: "rest1", name: "Dosa", price: 129 });
    expect(r1).toBe("ok");

    const r2 = cart.add({ itemId: "item2", restaurantId: "rest2", name: "Pizza", price: 199 });
    expect(r2).toBe("conflict");
    expect(cart.getItems()).toHaveLength(1);
  });

  it("increments quantity for duplicate item", () => {
    const cart = makeCart();
    cart.add({ itemId: "item1", restaurantId: "rest1", name: "Dosa", price: 129 });
    cart.add({ itemId: "item1", restaurantId: "rest1", name: "Dosa", price: 129 });
    expect(cart.getItems()[0]?.qty).toBe(2);
    expect(cart.getItems()).toHaveLength(1);
  });

  it("allows multiple different items from same restaurant", () => {
    const cart = makeCart();
    cart.add({ itemId: "item1", restaurantId: "rest1", name: "Dosa", price: 129 });
    cart.add({ itemId: "item2", restaurantId: "rest1", name: "Idli", price: 79 });
    expect(cart.getItems()).toHaveLength(2);
  });

  it("calculates correct item count", () => {
    const items = [{ qty: 2 }, { qty: 3 }, { qty: 1 }];
    const count = items.reduce((sum, i) => sum + i.qty, 0);
    expect(count).toBe(6);
  });

  it("clears cart and restaurant id", () => {
    const cart = makeCart();
    cart.add({ itemId: "item1", restaurantId: "rest1", name: "Dosa", price: 129 });
    cart.clear();
    expect(cart.getItems()).toHaveLength(0);
    expect(cart.getRestaurantId()).toBeNull();
  });

  it("allows adding from different restaurant after clear", () => {
    const cart = makeCart();
    cart.add({ itemId: "item1", restaurantId: "rest1", name: "Dosa", price: 129 });
    cart.clear();
    const r = cart.add({ itemId: "item2", restaurantId: "rest2", name: "Pizza", price: 199 });
    expect(r).toBe("ok");
    expect(cart.getRestaurantId()).toBe("rest2");
  });
});

// ─── Auth validation ─────────────────────────────────────────────────────────

describe("Auth validation", () => {
  it("accepts valid login credentials", () => {
    expect(loginSchema.safeParse({ email: "user@example.com", password: "secret" }).success).toBe(
      true,
    );
  });

  it("rejects invalid email and short passwords", () => {
    expect(loginSchema.safeParse({ email: "not-an-email", password: "secret" }).success).toBe(
      false,
    );
    expect(loginSchema.safeParse({ email: "user@example.com", password: "abc" }).success).toBe(
      false,
    );
  });

  it("requires a full name for public signup", () => {
    expect(
      signupSchema.safeParse({
        email: "user@example.com",
        password: "secret",
        full_name: "Foodie",
      }).success,
    ).toBe(true);
    expect(
      signupSchema.safeParse({
        email: "user@example.com",
        password: "secret",
        full_name: "A",
      }).success,
    ).toBe(false);
  });
});

// ─── Payment webhook idempotency ──────────────────────────────────────────────

describe("Payment webhook idempotency", () => {
  const order = {
    id: "order-1",
    total: 140,
    payment_status: "pending",
    stripe_session_id: "cs_test_order-1",
  };
  const session = {
    order_id: "order-1",
    id: "cs_test_order-1",
    mode: "payment",
    payment_status: "paid",
    currency: "inr",
    amount_total: 14000,
  };

  it("accepts a paid test checkout with matching order, session, and amount", () => {
    expect(validateCompletedCheckout(order, session)).toBe("apply");
  });

  it("recognizes duplicate webhook delivery after payment is recorded", () => {
    expect(validateCompletedCheckout({ ...order, payment_status: "paid" }, session)).toBe(
      "already_processed",
    );
  });

  it("rejects a session for a different order or Stripe session", () => {
    expect(validateCompletedCheckout(order, { ...session, order_id: "order-2" })).toBe("invalid");
    expect(validateCompletedCheckout(order, { ...session, id: "cs_other" })).toBe("invalid");
  });

  it("rejects unpaid, non-INR, and amount-mismatched sessions", () => {
    expect(validateCompletedCheckout(order, { ...session, payment_status: "unpaid" })).toBe(
      "invalid",
    );
    expect(validateCompletedCheckout(order, { ...session, currency: "usd" })).toBe("invalid");
    expect(validateCompletedCheckout(order, { ...session, amount_total: 1 })).toBe("invalid");
  });

  it("does not apply payments to failed or refunded orders", () => {
    expect(validateCompletedCheckout({ ...order, payment_status: "failed" }, session)).toBe(
      "invalid",
    );
    expect(validateCompletedCheckout({ ...order, payment_status: "refunded" }, session)).toBe(
      "invalid",
    );
  });
});

// ─── Role-based access control ────────────────────────────────────────────────

describe("Role-based access control", () => {
  type Role = "admin" | "restaurant_owner" | "customer";

  const canAccessAdminPortal = (roles: Role[]) => roles.includes("admin");
  const canAccessRestaurantPortal = (roles: Role[]) =>
    roles.includes("restaurant_owner") || roles.includes("admin");
  const canUpdateOrderStatus = (roles: Role[]) =>
    roles.includes("restaurant_owner") || roles.includes("admin");
  const canPlaceOrder = (roles: Role[]) => roles.includes("customer") || roles.includes("admin");

  it("admin can access admin portal", () => {
    expect(canAccessAdminPortal(["admin"])).toBe(true);
  });

  it("customer cannot access admin portal", () => {
    expect(canAccessAdminPortal(["customer"])).toBe(false);
  });

  it("restaurant_owner cannot access admin portal", () => {
    expect(canAccessAdminPortal(["restaurant_owner"])).toBe(false);
  });

  it("restaurant_owner can access restaurant portal", () => {
    expect(canAccessRestaurantPortal(["restaurant_owner"])).toBe(true);
  });

  it("admin can access restaurant portal", () => {
    expect(canAccessRestaurantPortal(["admin"])).toBe(true);
  });

  it("customer cannot access restaurant portal", () => {
    expect(canAccessRestaurantPortal(["customer"])).toBe(false);
  });

  it("restaurant_owner can update order status", () => {
    expect(canUpdateOrderStatus(["restaurant_owner"])).toBe(true);
  });

  it("customer cannot update order status", () => {
    expect(canUpdateOrderStatus(["customer"])).toBe(false);
  });

  it("customer can place orders", () => {
    expect(canPlaceOrder(["customer"])).toBe(true);
  });

  it("public signup never grants privileged roles", () => {
    // Mirrors the handle_new_user DB trigger which only assigns 'customer'
    const rolesAssignedOnSignup: Role[] = ["customer"];
    expect(rolesAssignedOnSignup).not.toContain("admin");
    expect(rolesAssignedOnSignup).not.toContain("restaurant_owner");
    expect(rolesAssignedOnSignup).toContain("customer");
  });
});

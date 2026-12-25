/**
 * Typed REST API client connecting the existing FoodRush frontend
 * to the Node.js + Express + Supabase backend (`/api/*`).
 */

const API_BASE =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined)?.replace(/\/+$/, "") ??
  "http://localhost:5000/api";

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data?: T;
  error?: { code: string; message: string; details?: unknown };
}

async function request<T>(
  path: string,
  options: RequestInit & { token?: string } = {},
): Promise<T> {
  const { token, headers, ...rest } = options;
  const res = await fetch(`${API_BASE}${path}`, {
    ...rest,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...headers,
    },
  });

  const payload = (await res.json().catch(() => ({}))) as ApiEnvelope<T>;
  if (!res.ok || payload.success === false) {
    throw new Error(payload.error?.message || `Request failed (${res.status})`);
  }
  return payload.data as T;
}

export const foodRushApi = {
  health: () => request<{ status: string; supabase_configured: boolean; razorpay_configured: boolean }>("/health"),

  // Auth
  register: (body: { full_name: string; email: string; password: string; phone?: string; role?: string }) =>
    request("/auth/register", { method: "POST", body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ session: { access_token: string }; profile: unknown }>("/auth/login", {
      method: "POST",
      body: JSON.stringify(body),
    }),
  me: (token: string) => request("/auth/me", { token }),

  // Catalog
  listRestaurants: (params?: { cuisine?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.cuisine) qs.set("cuisine", params.cuisine);
    if (params?.search) qs.set("search", params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<unknown[]>(`/restaurants${suffix}`);
  },
  getRestaurant: (id: string) => request(`/restaurants/${id}`),
  listFood: (params?: { search?: string; food_type?: string; max_price?: number }) => {
    const qs = new URLSearchParams();
    if (params?.search) qs.set("search", params.search);
    if (params?.food_type) qs.set("food_type", params.food_type);
    if (params?.max_price) qs.set("max_price", String(params.max_price));
    const suffix = qs.toString() ? `?${qs.toString()}` : "";
    return request<unknown[]>(`/food${suffix}`);
  },
  listCoupons: () => request<unknown[]>("/coupons"),

  // Cart & Orders
  getCart: (token: string) => request("/cart", { token }),
  addToCart: (token: string, body: { food_item_id: string; quantity: number; customization?: unknown[] }) =>
    request("/cart/items", { method: "POST", token, body: JSON.stringify(body) }),
  placeOrder: (
    token: string,
    body: {
      delivery_address_snapshot: string;
      coupon_code?: string;
      payment_method: "cod" | "upi" | "card" | "razorpay";
      delivery_instructions?: string;
    },
  ) => request("/orders", { method: "POST", token, body: JSON.stringify(body) }),
  listOrders: (token: string) => request<unknown[]>("/orders", { token }),
  trackOrder: (token: string, orderId: string) => request(`/order-tracking/${orderId}`, { token }),
  updateOrderStatus: (token: string, orderId: string, order_status: string) =>
    request(`/orders/${orderId}/status`, { method: "PATCH", token, body: JSON.stringify({ order_status }) }),

  // Delivery
  setDeliveryAvailability: (token: string, is_online: boolean) =>
    request("/delivery/availability", { method: "PATCH", token, body: JSON.stringify({ is_online }) }),
  listDeliveryRequests: (token: string) => request<unknown[]>("/delivery/requests", { token }),
  acceptDelivery: (token: string, orderId: string) =>
    request(`/delivery/assignments/${orderId}/accept`, { method: "POST", token }),
  updateDeliveryStatus: (token: string, orderId: string, assignment_status: string) =>
    request(`/delivery/assignments/${orderId}/status`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ assignment_status }),
    }),
  getDeliveryEarnings: (token: string) => request("/delivery/earnings", { token }),

  // Extras
  askRushBot: (message: string) =>
    request<{ mode: string; reply: string; suggestions: unknown[] }>("/rushbot/recommend", {
      method: "POST",
      body: JSON.stringify({ message }),
    }),
  getLoyalty: (token: string) => request("/loyalty", { token }),
  getNotifications: (token: string) => request<unknown[]>("/notifications", { token }),

  // Admin
  getAdminStats: (token: string) => request("/admin/stats", { token }),
  approveRestaurant: (token: string, restaurantId: string, approval_status: "approved" | "rejected" | "suspended") =>
    request(`/admin/restaurants/${restaurantId}/approval`, {
      method: "PATCH",
      token,
      body: JSON.stringify({ approval_status }),
    }),
};

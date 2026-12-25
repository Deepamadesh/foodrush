import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export type SavedAddress = {
  id: string;
  label: string;
  address_line: string;
  city: string;
  pincode: string;
  is_default: boolean;
};

export type Restaurant = Awaited<ReturnType<typeof fetchRestaurants>>[number];
export type MenuData = Awaited<ReturnType<typeof fetchMenu>>;

async function fetchRestaurants() {
  const { data, error } = await supabase
    .from("restaurants")
    .select("*")
    .eq("is_open", true)
    .order("rating", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function fetchMenu(id: string) {
  const [restaurantResult, categoriesResult, itemsResult] = await Promise.all([
    supabase.from("restaurants").select("*").eq("id", id).single(),
    supabase.from("menu_categories").select("*").eq("restaurant_id", id).order("sort_order"),
    supabase
      .from("menu_items")
      .select("*")
      .eq("restaurant_id", id)
      .eq("is_available", true)
      .order("sort_order"),
  ]);
  if (restaurantResult.error) throw restaurantResult.error;
  if (categoriesResult.error) throw categoriesResult.error;
  if (itemsResult.error) throw itemsResult.error;
  return {
    restaurant: restaurantResult.data,
    categories: categoriesResult.data ?? [],
    items: itemsResult.data ?? [],
  };
}

async function fetchOrder(id: string) {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), restaurants(name)")
    .eq("id", id)
    .single();
  if (error) throw error;
  return data;
}

async function fetchOrderStatusHistory(orderId: string) {
  const { data, error } = await supabase
    .from("order_status_events")
    .select("status, created_at")
    .eq("order_id", orderId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data ?? [];
}

async function fetchOrders(userId: string | undefined) {
  const { data: session } = await supabase.auth.getSession();
  if (!userId || session.session?.user.id !== userId) return [];
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), restaurants(name)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function fetchRestaurantOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), restaurants(name)")
    .order("created_at", { ascending: false })
    .limit(100);
  if (error) throw error;
  return data ?? [];
}

async function fetchAdminOrders() {
  const { data, error } = await supabase
    .from("orders")
    .select("*, order_items(*), restaurants(name)")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function fetchSavedAddresses(userId: string | undefined) {
  const { data: session } = await supabase.auth.getSession();
  if (!userId || session.session?.user.id !== userId) return [];
  const { data, error } = await supabase
    .from("saved_addresses")
    .select("*")
    .eq("user_id", userId)
    .order("is_default", { ascending: false })
    .order("created_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as SavedAddress[];
}

async function fetchUserRole(userId: string | undefined) {
  if (!userId) return [];
  const { data: session } = await supabase.auth.getSession();
  if (!session.session?.user.id || session.session.user.id !== userId) return [];
  const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", userId);
  if (error) throw error;
  return (data ?? []).map((r) => r.role);
}

async function fetchAdminProfiles() {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, full_name, phone, created_at")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

async function fetchAdminRestaurants() {
  const { data, error } = await supabase
    .from("restaurants")
    .select("id, name, cuisine, is_open, rating")
    .order("name");
  if (error) throw error;
  return data ?? [];
}

export const restaurantsQuery = queryOptions({
  queryKey: ["restaurants"],
  queryFn: fetchRestaurants,
});

export const restaurantMenuQuery = (id: string) =>
  queryOptions({
    queryKey: ["restaurant-menu", id],
    queryFn: () => fetchMenu(id),
  });

export const orderQuery = (id: string, userId?: string) =>
  queryOptions({
    queryKey: ["order", id, userId],
    queryFn: () => fetchOrder(id),
  });

export const orderStatusHistoryQuery = (orderId: string, userId?: string) =>
  queryOptions({
    queryKey: ["order-status-history", orderId, userId],
    queryFn: () => fetchOrderStatusHistory(orderId),
    staleTime: 30_000,
  });

export const ordersQuery = (userId?: string) =>
  queryOptions({
    queryKey: ["orders", userId],
    queryFn: () => fetchOrders(userId),
  });

export const restaurantOrdersQuery = () =>
  queryOptions({
    queryKey: ["restaurant-orders"],
    queryFn: fetchRestaurantOrders,
  });

export const userRolesQuery = () =>
  queryOptions({
    queryKey: ["user-roles"],
    queryFn: async () => {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session?.user.id) return [];
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", session.session.user.id);
      return (data ?? []).map((r) => r.role);
    },
    staleTime: 5 * 60 * 1000,
  });

export const adminOrdersQuery = () =>
  queryOptions({
    queryKey: ["admin-orders"],
    queryFn: fetchAdminOrders,
  });

export const adminProfilesQuery = () =>
  queryOptions({
    queryKey: ["admin-profiles"],
    queryFn: fetchAdminProfiles,
  });

export const adminRestaurantsQuery = () =>
  queryOptions({
    queryKey: ["admin-restaurants"],
    queryFn: fetchAdminRestaurants,
  });

export const savedAddressesQuery = (userId?: string) =>
  queryOptions({
    queryKey: ["saved-addresses", userId],
    queryFn: () => fetchSavedAddresses(userId),
  });

export const userRoleQuery = (userId?: string) =>
  queryOptions({
    queryKey: ["user-role", userId],
    queryFn: () => fetchUserRole(userId),
    staleTime: 5 * 60 * 1000,
  });

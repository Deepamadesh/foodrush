import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { toast } from "sonner";
import {
  INITIAL_COMMUNITY_POSTS,
  INITIAL_COMPLAINTS,
  INITIAL_COUPONS,
  INITIAL_DELIVERY_PARTNERS,
  INITIAL_GROUP_ORDERS,
  INITIAL_INVENTORY,
  INITIAL_LOYALTY_HISTORY,
  INITIAL_MEAL_PLAN,
  INITIAL_MENU_ITEMS,
  INITIAL_NOTIFICATIONS,
  INITIAL_ORDERS,
  INITIAL_RESTAURANTS,
  INITIAL_REVIEWS,
  INITIAL_STAFF,
  INITIAL_USERS,
} from "@/data/mock-data";
import type {
  Address,
  AppNotification,
  CartItem,
  CommunityPost,
  Complaint,
  Coupon,
  DeliveryPartner,
  DeliveryWorkflowStatus,
  FoodCustomization,
  GroupOrder,
  InventoryItem,
  LoyaltyTier,
  LoyaltyTransaction,
  MealPlanEntry,
  MenuItem,
  Order,
  OrderStatus,
  PaymentMethod,
  Restaurant,
  Review,
  RewardItem,
  StaffMember,
  UserProfile,
  UserRole,
} from "@/types/foodrush";

const STORAGE_KEY = "foodrush_ecosystem_v1";

interface PersistedState {
  currentUserId: string | null;
  activeCity: string;
  users: UserProfile[];
  restaurants: Restaurant[];
  menuItems: MenuItem[];
  deliveryPartners: DeliveryPartner[];
  orders: Order[];
  coupons: Coupon[];
  reviews: Review[];
  notifications: AppNotification[];
  inventory: InventoryItem[];
  staff: StaffMember[];
  complaints: Complaint[];
  mealPlan: MealPlanEntry[];
  groupOrders: GroupOrder[];
  communityPosts: CommunityPost[];
  loyaltyHistory: LoyaltyTransaction[];
  favorites: string[];
  favoriteRestaurants: string[];
  compareIds: string[];
  cart: CartItem[];
  appliedCouponCode: string | null;
}

function getDefaultState(): PersistedState {
  return {
    currentUserId: "user-cust-1",
    activeCity: "Bengaluru",
    users: INITIAL_USERS,
    restaurants: INITIAL_RESTAURANTS,
    menuItems: INITIAL_MENU_ITEMS,
    deliveryPartners: INITIAL_DELIVERY_PARTNERS,
    orders: INITIAL_ORDERS,
    coupons: INITIAL_COUPONS,
    reviews: INITIAL_REVIEWS,
    notifications: INITIAL_NOTIFICATIONS,
    inventory: INITIAL_INVENTORY,
    staff: INITIAL_STAFF,
    complaints: INITIAL_COMPLAINTS,
    mealPlan: INITIAL_MEAL_PLAN,
    groupOrders: INITIAL_GROUP_ORDERS,
    communityPosts: INITIAL_COMMUNITY_POSTS,
    loyaltyHistory: INITIAL_LOYALTY_HISTORY,
    favorites: ["m-1", "m-7", "m-13", "m-38"],
    favoriteRestaurants: ["rest-1", "rest-3"],
    compareIds: [],
    cart: [
      {
        key: "m-1::",
        menuItemId: "m-1",
        restaurantId: "rest-1",
        restaurantName: "Nizam's Royal Biryani",
        name: "Hyderabadi Chicken Dum Biryani",
        price: 329,
        image: INITIAL_MENU_ITEMS[0]!.image,
        isVeg: false,
        quantity: 1,
        selectedCustomizations: [],
      },
    ],
    appliedCouponCode: null,
  };
}

function loadState(): PersistedState {
  if (typeof window === "undefined") return getDefaultState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return { ...getDefaultState(), ...parsed };
  } catch {
    return getDefaultState();
  }
}

export interface CartTotals {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  restaurantId: string | null;
  restaurantName: string | null;
}

interface FoodRushContextValue {
  state: PersistedState;
  currentUser: UserProfile | null;
  cartTotals: CartTotals;
  loyaltyTier: LoyaltyTier;
  unreadNotifications: number;
  activeRestaurant: Restaurant;
  activeDeliveryPartner: DeliveryPartner;
  // Auth & profile
  switchRole: (role: UserRole) => void;
  loginDemo: (email: string, role?: UserRole) => boolean;
  registerDemo: (name: string, email: string, phone: string, role: UserRole) => boolean;
  logoutDemo: () => void;
  setActiveCity: (city: string) => void;
  updateProfile: (patch: Partial<Pick<UserProfile, "name" | "phone" | "city" | "dietaryPreferences" | "favoriteCuisines">>) => void;
  addAddress: (addr: Omit<Address, "id">) => void;
  removeAddress: (id: string) => void;
  // Cart
  addToCart: (item: MenuItem, customizations?: FoodCustomization[], quantity?: number) => void;
  updateCartQty: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  // Orders
  placeOrder: (params: {
    deliveryAddress: string;
    instructions?: string;
    paymentMethod: PaymentMethod;
    customerPhone: string;
  }) => Order | null;
  reorder: (order: Order) => void;
  updateOrderStatus: (orderId: string, status: OrderStatus) => void;
  advanceOrderTracking: (orderId: string) => void;
  updateDeliveryStatus: (orderId: string, status: DeliveryWorkflowStatus) => void;
  acceptDeliveryRequest: (orderId: string) => void;
  rejectDeliveryRequest: (orderId: string) => void;
  submitOrderRating: (orderId: string, rating: number, reviewText: string) => void;
  // Customer extras
  toggleFavoriteDish: (menuItemId: string) => void;
  toggleFavoriteRestaurant: (restaurantId: string) => void;
  toggleCompareDish: (menuItemId: string) => void;
  clearCompare: () => void;
  redeemReward: (reward: RewardItem) => void;
  addReview: (review: Omit<Review, "id" | "createdAt">) => void;
  replyToReview: (reviewId: string, reply: string) => void;
  // Meal planner & group orders & community
  addMealPlanEntry: (entry: Omit<MealPlanEntry, "id">) => void;
  removeMealPlanEntry: (id: string) => void;
  createGroupOrder: (name: string, restaurantId: string) => GroupOrder;
  addGroupParticipant: (groupId: string, participantName: string) => void;
  addItemToGroupParticipant: (groupId: string, participantId: string, item: MenuItem) => void;
  toggleCommunityLike: (postId: string) => void;
  addCommunityPost: (post: Omit<CommunityPost, "id" | "likes" | "createdAt">) => void;
  // Restaurant owner
  addMenuItem: (item: Omit<MenuItem, "id" | "rating" | "reviewsCount">) => void;
  updateMenuItem: (id: string, patch: Partial<MenuItem>) => void;
  deleteMenuItem: (id: string) => void;
  updateRestaurantSettings: (id: string, patch: Partial<Restaurant>) => void;
  restockInventory: (id: string, addQty: number) => void;
  addInventoryItem: (item: Omit<InventoryItem, "id" | "lastUpdated">) => void;
  addCoupon: (coupon: Omit<Coupon, "id" | "usageCount">) => void;
  toggleCoupon: (id: string) => void;
  deleteCoupon: (id: string) => void;
  addStaffMember: (member: Omit<StaffMember, "id">) => void;
  toggleStaffStatus: (id: string) => void;
  // Delivery partner
  togglePartnerOnline: (partnerId?: string) => void;
  // Admin
  approveRestaurant: (id: string, status: "approved" | "rejected") => void;
  toggleUserStatus: (id: string) => void;
  togglePartnerStatus: (id: string) => void;
  updateComplaintStatus: (id: string, status: Complaint["status"]) => void;
  // Notifications
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  addNotification: (n: Omit<AppNotification, "id" | "isRead" | "createdAt">) => void;
  // Reset demo
  resetDemoData: () => void;
}

const FoodRushContext = createContext<FoodRushContextValue | null>(null);

const TRACKING_SEQUENCE: OrderStatus[] = [
  "placed",
  "confirmed",
  "preparing",
  "ready",
  "picked_up",
  "out_for_delivery",
  "delivered",
];

const DELIVERY_TO_ORDER_STATUS: Record<DeliveryWorkflowStatus, OrderStatus> = {
  assigned: "confirmed",
  accepted: "preparing",
  reached_restaurant: "ready",
  picked_up: "picked_up",
  on_the_way: "out_for_delivery",
  reached_customer: "out_for_delivery",
  completed: "delivered",
};

const DELIVERY_PROGRESS: Record<DeliveryWorkflowStatus, number> = {
  assigned: 20,
  accepted: 35,
  reached_restaurant: 55,
  picked_up: 70,
  on_the_way: 85,
  reached_customer: 95,
  completed: 100,
};

export function FoodRushStoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<PersistedState>(() => getDefaultState());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setState(loadState());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || typeof window === "undefined") return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore storage quota errors
    }
  }, [state, hydrated]);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const activeRestaurant = useMemo(() => {
    const rid = currentUser?.restaurantId ?? "rest-1";
    return state.restaurants.find((r) => r.id === rid) ?? state.restaurants[0]!;
  }, [currentUser, state.restaurants]);

  const activeDeliveryPartner = useMemo(() => {
    const dpid = currentUser?.deliveryPartnerId ?? "dp-1";
    return state.deliveryPartners.find((p) => p.id === dpid) ?? state.deliveryPartners[0]!;
  }, [currentUser, state.deliveryPartners]);

  const loyaltyTier: LoyaltyTier = useMemo(() => {
    const pts = currentUser?.loyaltyPoints ?? 0;
    if (pts >= 2500) return "Platinum";
    if (pts >= 1000) return "Gold";
    return "Silver";
  }, [currentUser]);

  const cartTotals: CartTotals = useMemo(() => {
    const itemCount = state.cart.reduce((sum, c) => sum + c.quantity, 0);
    const subtotal = state.cart.reduce((sum, c) => {
      const custSum = c.selectedCustomizations.reduce((s, cu) => s + cu.price, 0);
      return sum + (c.price + custSum) * c.quantity;
    }, 0);
    const first = state.cart[0];
    const rest = first ? state.restaurants.find((r) => r.id === first.restaurantId) : undefined;
    const deliveryFee = itemCount > 0 ? (rest?.deliveryFee ?? 29) : 0;
    const tax = itemCount > 0 ? Math.round(subtotal * 0.05) : 0;
    let discount = 0;
    if (state.appliedCouponCode && itemCount > 0) {
      const cp = state.coupons.find(
        (c) => c.code.toUpperCase() === state.appliedCouponCode?.toUpperCase() && c.isActive,
      );
      if (cp && subtotal >= cp.minOrder) {
        discount =
          cp.discountType === "flat"
            ? cp.discountValue
            : Math.min(cp.maxDiscount, Math.round((subtotal * cp.discountValue) / 100));
      }
    }
    const total = Math.max(0, subtotal + deliveryFee + tax - discount);
    return {
      itemCount,
      subtotal,
      deliveryFee,
      tax,
      discount,
      total,
      restaurantId: first?.restaurantId ?? null,
      restaurantName: first?.restaurantName ?? null,
    };
  }, [state.cart, state.restaurants, state.coupons, state.appliedCouponCode]);

  const unreadNotifications = useMemo(() => {
    const role = currentUser?.role ?? "customer";
    return state.notifications.filter(
      (n) => !n.isRead && (n.role === "all" || n.role === role),
    ).length;
  }, [state.notifications, currentUser]);

  const pushNotif = useCallback(
    (s: PersistedState, n: Omit<AppNotification, "id" | "isRead" | "createdAt">): AppNotification[] => {
      const item: AppNotification = {
        ...n,
        id: `n-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        isRead: false,
        createdAt: "Just now",
      };
      return [item, ...s.notifications].slice(0, 30);
    },
    [],
  );

  const switchRole = useCallback((role: UserRole) => {
    const roleMap: Record<UserRole, string> = {
      customer: "user-cust-1",
      restaurant: "user-rest-1",
      delivery: "user-del-1",
      admin: "user-admin-1",
    };
    setState((s) => ({ ...s, currentUserId: roleMap[role] }));
    const labelMap: Record<UserRole, string> = {
      customer: "Customer Portal",
      restaurant: "Restaurant Owner Portal",
      delivery: "Delivery Partner Portal",
      admin: "Super Admin Portal",
    };
    toast.success(`Switched to ${labelMap[role]}`);
  }, []);

  const loginDemo = useCallback(
    (email: string, role?: UserRole) => {
      const existing = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
      if (existing) {
        setState((s) => ({ ...s, currentUserId: existing.id }));
        toast.success(`Welcome back, ${existing.name.split(" ")[0]}!`);
        return true;
      }
      const targetRole = role ?? "customer";
      const fallback = state.users.find((u) => u.role === targetRole) ?? state.users[0]!;
      setState((s) => ({ ...s, currentUserId: fallback.id }));
      toast.success(`Signed in as ${fallback.name} (Demo)`);
      return true;
    },
    [state.users],
  );

  const registerDemo = useCallback((name: string, email: string, phone: string, role: UserRole) => {
    const id = `user-${Date.now()}`;
    const initials = name
      .trim()
      .split(/\s+/)
      .map((p) => p[0] ?? "")
      .join("")
      .slice(0, 2)
      .toUpperCase() || "FR";
    const newUser: UserProfile = {
      id,
      name: name.trim(),
      email: email.trim(),
      phone: phone.trim() || "+91 98000 00000",
      role,
      avatarInitials: initials,
      city: "Bengaluru",
      status: "active",
      joinedAt: new Date().toISOString().slice(0, 10),
      totalOrders: 0,
      totalSpent: 0,
      loyaltyPoints: 250,
      dietaryPreferences: [],
      favoriteCuisines: ["Biryani", "South Indian"],
      addresses: [
        {
          id: `addr-${Date.now()}`,
          label: "Home",
          line1: "Indiranagar, Bengaluru",
          area: "Indiranagar",
          city: "Bengaluru",
          pincode: "560038",
          isDefault: true,
        },
      ],
      ...(role === "restaurant" ? { restaurantId: "rest-1" } : {}),
      ...(role === "delivery" ? { deliveryPartnerId: "dp-1" } : {}),
    };
    setState((s) => ({
      ...s,
      users: [newUser, ...s.users],
      currentUserId: id,
      notifications: pushNotif(s, {
        title: "Welcome to FoodRush!",
        message: "You earned 250 bonus loyalty points for signing up. Try code WELCOME50!",
        type: "offer",
        role: "customer",
        link: "/offers",
      }),
    }));
    toast.success(`Account created! Welcome, ${name}.`);
    return true;
  }, [pushNotif]);

  const logoutDemo = useCallback(() => {
    setState((s) => ({ ...s, currentUserId: null }));
    toast("Signed out of demo session");
  }, []);

  const setActiveCity = useCallback((city: string) => {
    setState((s) => ({ ...s, activeCity: city }));
    toast.success(`Delivery location set to ${city}`);
  }, []);

  const updateProfile = useCallback(
    (patch: Partial<Pick<UserProfile, "name" | "phone" | "city" | "dietaryPreferences" | "favoriteCuisines">>) => {
      setState((s) => ({
        ...s,
        users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)),
      }));
      toast.success("Profile updated");
    },
    [],
  );

  const addAddress = useCallback((addr: Omit<Address, "id">) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) => {
        if (u.id !== s.currentUserId) return u;
        const newAddr: Address = { ...addr, id: `addr-${Date.now()}` };
        const base = addr.isDefault ? u.addresses.map((a) => ({ ...a, isDefault: false })) : u.addresses;
        return { ...u, addresses: [newAddr, ...base] };
      }),
    }));
    toast.success("Address saved");
  }, []);

  const removeAddress = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === s.currentUserId ? { ...u, addresses: u.addresses.filter((a) => a.id !== id) } : u,
      ),
    }));
    toast("Address removed");
  }, []);

  const addToCart = useCallback(
    (item: MenuItem, customizations: FoodCustomization[] = [], quantity = 1) => {
      setState((s) => {
        const rest = s.restaurants.find((r) => r.id === item.restaurantId);
        const custKey = customizations.map((c) => c.id).sort().join(",");
        const key = `${item.id}::${custKey}`;
        const existingDiffRest = s.cart.length > 0 && s.cart[0]?.restaurantId !== item.restaurantId;
        const baseCart = existingDiffRest ? [] : s.cart;
        if (existingDiffRest) {
          toast.info(`Replaced cart with items from ${rest?.name ?? "new restaurant"}`);
        }
        const existing = baseCart.find((c) => c.key === key);
        const nextCart = existing
          ? baseCart.map((c) => (c.key === key ? { ...c, quantity: c.quantity + quantity } : c))
          : [
              ...baseCart,
              {
                key,
                menuItemId: item.id,
                restaurantId: item.restaurantId,
                restaurantName: rest?.name ?? "FoodRush Kitchen",
                name: item.name,
                price: item.price,
                image: item.image,
                isVeg: item.isVeg,
                quantity,
                selectedCustomizations: customizations,
              },
            ];
        return { ...s, cart: nextCart };
      });
      toast.success(`Added ${item.name} to cart`);
    },
    [],
  );

  const updateCartQty = useCallback((key: string, delta: number) => {
    setState((s) => ({
      ...s,
      cart: s.cart
        .map((c) => (c.key === key ? { ...c, quantity: c.quantity + delta } : c))
        .filter((c) => c.quantity > 0),
    }));
  }, []);

  const removeFromCart = useCallback((key: string) => {
    setState((s) => ({ ...s, cart: s.cart.filter((c) => c.key !== key) }));
    toast("Item removed from cart");
  }, []);

  const clearCart = useCallback(() => {
    setState((s) => ({ ...s, cart: [], appliedCouponCode: null }));
  }, []);

  const applyCoupon = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      const cp = state.coupons.find((c) => c.code.toUpperCase() === normalized && c.isActive);
      if (!cp) {
        toast.error("Invalid or expired coupon code");
        return false;
      }
      if (cartTotals.subtotal < cp.minOrder) {
        toast.error(`Minimum order ₹${cp.minOrder} required for ${cp.code}`);
        return false;
      }
      setState((s) => ({ ...s, appliedCouponCode: cp.code }));
      toast.success(`Coupon ${cp.code} applied!`);
      return true;
    },
    [state.coupons, cartTotals.subtotal],
  );

  const removeCoupon = useCallback(() => {
    setState((s) => ({ ...s, appliedCouponCode: null }));
    toast("Coupon removed");
  }, []);

  const placeOrder = useCallback(
    (params: {
      deliveryAddress: string;
      instructions?: string;
      paymentMethod: PaymentMethod;
      customerPhone: string;
    }): Order | null => {
      if (state.cart.length === 0) return null;
      const restId = state.cart[0]!.restaurantId;
      const rest = state.restaurants.find((r) => r.id === restId);
      const dp = state.deliveryPartners.find((p) => p.isOnline && p.status === "active") ?? state.deliveryPartners[0]!;
      const orderId = `FR-${Math.floor(1100 + Math.random() * 8800)}`;
      const earnedPts = Math.round(cartTotals.total * 0.15) + (rest?.isEcoCertified ? 25 : 0);
      const newOrder: Order = {
        id: orderId,
        customerId: currentUser?.id ?? "guest",
        customerName: currentUser?.name ?? "Guest Foodie",
        customerPhone: params.customerPhone,
        restaurantId: restId,
        restaurantName: rest?.name ?? "FoodRush Kitchen",
        deliveryPartnerId: dp.id,
        deliveryPartnerName: dp.name,
        deliveryPartnerPhone: dp.phone,
        deliveryPartnerVehicle: `${dp.vehicle} · ${dp.vehicleNumber}`,
        items: state.cart.map((c) => ({
          menuItemId: c.menuItemId,
          name: c.name,
          price: c.price + c.selectedCustomizations.reduce((sum, cu) => sum + cu.price, 0),
          quantity: c.quantity,
          isVeg: c.isVeg,
          customizations: c.selectedCustomizations.map((cu) => cu.name),
          image: c.image,
        })),
        subtotal: cartTotals.subtotal,
        deliveryFee: cartTotals.deliveryFee,
        tax: cartTotals.tax,
        discount: cartTotals.discount,
        total: cartTotals.total,
        ...(state.appliedCouponCode ? { couponCode: state.appliedCouponCode } : {}),
        paymentMethod: params.paymentMethod,
        paymentStatus: params.paymentMethod === "cod" ? "cod" : "paid",
        status: "placed",
        deliveryStatus: "assigned",
        deliveryAddress: params.deliveryAddress,
        ...(params.instructions ? { instructions: params.instructions } : {}),
        createdAt: new Date().toISOString(),
        etaMinutes: rest?.deliveryMinutes ?? 28,
        distanceKm: 3.2,
        deliveryPayout: 55,
        isEcoPacked: rest?.isEcoCertified ?? false,
        routeProgress: 12,
      };
      setState((s) => ({
        ...s,
        orders: [newOrder, ...s.orders],
        cart: [],
        appliedCouponCode: null,
        users: s.users.map((u) =>
          u.id === s.currentUserId
            ? {
                ...u,
                totalOrders: u.totalOrders + 1,
                totalSpent: u.totalSpent + newOrder.total,
                loyaltyPoints: u.loyaltyPoints + earnedPts,
              }
            : u,
        ),
        loyaltyHistory: [
          { id: `lt-${Date.now()}`, title: `Order ${orderId} (${newOrder.restaurantName})`, points: earnedPts, type: "earned", date: "Just now" },
          ...s.loyaltyHistory,
        ],
        notifications: pushNotif(s, {
          title: `Order ${orderId} Placed!`,
          message: `Sent to ${newOrder.restaurantName}. You earned +${earnedPts} RushPoints!`,
          type: "order",
          role: "customer",
          link: `/orders/${orderId}`,
        }),
      }));
      toast.success(`Order ${orderId} placed successfully!`);
      return newOrder;
    },
    [state.cart, state.restaurants, state.deliveryPartners, state.appliedCouponCode, cartTotals, currentUser, pushNotif],
  );

  const reorder = useCallback(
    (order: Order) => {
      const firstItem = order.items[0];
      if (!firstItem) return;
      const newCart: CartItem[] = order.items.map((i) => ({
        key: `${i.menuItemId}::`,
        menuItemId: i.menuItemId,
        restaurantId: order.restaurantId,
        restaurantName: order.restaurantName,
        name: i.name,
        price: i.price,
        image: i.image,
        isVeg: i.isVeg,
        quantity: i.quantity,
        selectedCustomizations: [],
      }));
      setState((s) => ({ ...s, cart: newCart }));
      toast.success(`Loaded ${order.items.length} item(s) from ${order.id} into your cart!`);
    },
    [],
  );

  const updateOrderStatus = useCallback(
    (orderId: string, status: OrderStatus) => {
      const progressMap: Record<OrderStatus, number> = {
        placed: 12,
        confirmed: 25,
        preparing: 42,
        ready: 58,
        picked_up: 72,
        out_for_delivery: 86,
        delivered: 100,
        rejected: 0,
        cancelled: 0,
      };
      setState((s) => ({
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                status,
                routeProgress: progressMap[status],
                etaMinutes: status === "delivered" ? 0 : Math.max(5, o.etaMinutes - 4),
              }
            : o,
        ),
        notifications: pushNotif(s, {
          title: `Order ${orderId} Updated`,
          message: `Status changed to ${status.replace(/_/g, " ")}.`,
          type: "order",
          role: "customer",
          link: `/orders/${orderId}`,
        }),
      }));
      toast.success(`Order ${orderId} → ${status.replace(/_/g, " ")}`);
    },
    [pushNotif],
  );

  const advanceOrderTracking = useCallback((orderId: string) => {
    setState((s) => {
      const target = s.orders.find((o) => o.id === orderId);
      if (!target) return s;
      const idx = TRACKING_SEQUENCE.indexOf(target.status);
      if (idx === -1 || idx >= TRACKING_SEQUENCE.length - 1) return s;
      const next = TRACKING_SEQUENCE[idx + 1]!;
      const nextPct = Math.round(((idx + 2) / TRACKING_SEQUENCE.length) * 100);
      toast.success(`Live Update: ${next.replace(/_/g, " ").toUpperCase()}`);
      return {
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? { ...o, status: next, routeProgress: nextPct, etaMinutes: next === "delivered" ? 0 : Math.max(3, o.etaMinutes - 5) }
            : o,
        ),
      };
    });
  }, []);

  const updateDeliveryStatus = useCallback((orderId: string, deliveryStatus: DeliveryWorkflowStatus) => {
    setState((s) => {
      const mapped = DELIVERY_TO_ORDER_STATUS[deliveryStatus];
      const nextOrders = s.orders.map((o) =>
        o.id === orderId
          ? {
              ...o,
              deliveryStatus,
              status: mapped,
              routeProgress: DELIVERY_PROGRESS[deliveryStatus],
              etaMinutes: deliveryStatus === "completed" ? 0 : Math.max(2, o.etaMinutes - 4),
            }
          : o,
      );
      const completedOrder = deliveryStatus === "completed" ? s.orders.find((o) => o.id === orderId) : undefined;
      const nextPartners = completedOrder
        ? s.deliveryPartners.map((p) =>
            p.id === (completedOrder.deliveryPartnerId ?? "dp-1")
              ? {
                  ...p,
                  completedDeliveries: p.completedDeliveries + 1,
                  pendingDeliveries: Math.max(0, p.pendingDeliveries - 1),
                  todayEarnings: p.todayEarnings + completedOrder.deliveryPayout,
                  weeklyEarnings: p.weeklyEarnings + completedOrder.deliveryPayout,
                  monthlyEarnings: p.monthlyEarnings + completedOrder.deliveryPayout,
                }
              : p,
          )
        : s.deliveryPartners;
      return { ...s, orders: nextOrders, deliveryPartners: nextPartners };
    });
    toast.success(`Delivery status: ${deliveryStatus.replace(/_/g, " ")}`);
  }, []);

  const acceptDeliveryRequest = useCallback((orderId: string) => {
    setState((s) => {
      const dp = s.deliveryPartners.find((p) => p.id === (s.users.find((u) => u.id === s.currentUserId)?.deliveryPartnerId ?? "dp-1")) ?? s.deliveryPartners[0]!;
      return {
        ...s,
        orders: s.orders.map((o) =>
          o.id === orderId
            ? {
                ...o,
                deliveryPartnerId: dp.id,
                deliveryPartnerName: dp.name,
                deliveryPartnerPhone: dp.phone,
                deliveryPartnerVehicle: `${dp.vehicle} · ${dp.vehicleNumber}`,
                deliveryStatus: "accepted",
              }
            : o,
        ),
      };
    });
    toast.success(`Accepted delivery ${orderId}! Head to pickup.`);
  }, []);

  const rejectDeliveryRequest = useCallback((orderId: string) => {
    setState((s) => ({
      ...s,
      orders: s.orders.map((o) => (o.id === orderId ? { ...o, deliveryStatus: "assigned" } : o)),
    }));
    toast("Delivery request skipped");
  }, []);

  const submitOrderRating = useCallback((orderId: string, rating: number, reviewText: string) => {
    setState((s) => {
      const order = s.orders.find((o) => o.id === orderId);
      const nextReviews = order
        ? [
            {
              id: `rev-${Date.now()}`,
              restaurantId: order.restaurantId,
              restaurantName: order.restaurantName,
              customerName: order.customerName,
              rating,
              dishName: order.items[0]?.name ?? "",
              comment: reviewText || "Great food and timely delivery!",
              createdAt: "Just now",
            },
            ...s.reviews,
          ]
        : s.reviews;
      return {
        ...s,
        orders: s.orders.map((o) => (o.id === orderId ? { ...o, rating, reviewText } : o)),
        reviews: nextReviews,
      };
    });
    toast.success("Thanks for rating your order! +25 RushPoints earned");
  }, []);

  const toggleFavoriteDish = useCallback((menuItemId: string) => {
    setState((s) => {
      const exists = s.favorites.includes(menuItemId);
      toast(exists ? "Removed from favorites" : "Saved to favorites");
      return {
        ...s,
        favorites: exists ? s.favorites.filter((id) => id !== menuItemId) : [...s.favorites, menuItemId],
      };
    });
  }, []);

  const toggleFavoriteRestaurant = useCallback((restaurantId: string) => {
    setState((s) => {
      const exists = s.favoriteRestaurants.includes(restaurantId);
      toast(exists ? "Removed restaurant from favorites" : "Restaurant favorited");
      return {
        ...s,
        favoriteRestaurants: exists
          ? s.favoriteRestaurants.filter((id) => id !== restaurantId)
          : [...s.favoriteRestaurants, restaurantId],
      };
    });
  }, []);

  const toggleCompareDish = useCallback((menuItemId: string) => {
    setState((s) => {
      if (s.compareIds.includes(menuItemId)) {
        return { ...s, compareIds: s.compareIds.filter((id) => id !== menuItemId) };
      }
      if (s.compareIds.length >= 3) {
        toast.info("You can compare up to 3 dishes at a time");
        return s;
      }
      toast.success("Added to comparison");
      return { ...s, compareIds: [...s.compareIds, menuItemId] };
    });
  }, []);

  const clearCompare = useCallback(() => setState((s) => ({ ...s, compareIds: [] })), []);

  const redeemReward = useCallback((reward: RewardItem) => {
    setState((s) => {
      const user = s.users.find((u) => u.id === s.currentUserId);
      if (!user || user.loyaltyPoints < reward.pointsCost) {
        toast.error("Not enough RushPoints to redeem this reward");
        return s;
      }
      toast.success(`Redeemed "${reward.title}"! Use code ${reward.couponCode}`);
      return {
        ...s,
        users: s.users.map((u) =>
          u.id === s.currentUserId ? { ...u, loyaltyPoints: u.loyaltyPoints - reward.pointsCost } : u,
        ),
        loyaltyHistory: [
          { id: `lt-${Date.now()}`, title: `Redeemed ${reward.title}`, points: -reward.pointsCost, type: "redeemed", date: "Just now" },
          ...s.loyaltyHistory,
        ],
      };
    });
  }, []);

  const addReview = useCallback((review: Omit<Review, "id" | "createdAt">) => {
    setState((s) => ({
      ...s,
      reviews: [{ ...review, id: `rev-${Date.now()}`, createdAt: "Just now" }, ...s.reviews],
    }));
    toast.success("Review published! Thank you.");
  }, []);

  const replyToReview = useCallback((reviewId: string, reply: string) => {
    setState((s) => ({
      ...s,
      reviews: s.reviews.map((r) => (r.id === reviewId ? { ...r, reply } : r)),
    }));
    toast.success("Reply posted");
  }, []);

  const addMealPlanEntry = useCallback((entry: Omit<MealPlanEntry, "id">) => {
    setState((s) => ({ ...s, mealPlan: [...s.mealPlan, { ...entry, id: `mp-${Date.now()}` }] }));
    toast.success(`Added to ${entry.day} ${entry.slot}`);
  }, []);

  const removeMealPlanEntry = useCallback((id: string) => {
    setState((s) => ({ ...s, mealPlan: s.mealPlan.filter((m) => m.id !== id) }));
    toast("Removed from meal plan");
  }, []);

  const createGroupOrder = useCallback(
    (name: string, restaurantId: string): GroupOrder => {
      const rest = state.restaurants.find((r) => r.id === restaurantId) ?? state.restaurants[0]!;
      const group: GroupOrder = {
        id: `grp-${Date.now()}`,
        name: name.trim() || "Team Feast",
        hostName: currentUser?.name ?? "Aarav Sharma",
        inviteCode: `RUSH-${Math.floor(1000 + Math.random() * 8999)}`,
        restaurantId: rest.id,
        restaurantName: rest.name,
        createdAt: "Just now",
        participants: [{ id: `gp-${Date.now()}`, name: currentUser?.name ?? "Aarav Sharma", items: [] }],
      };
      setState((s) => ({ ...s, groupOrders: [group, ...s.groupOrders] }));
      toast.success(`Group order "${group.name}" created!`);
      return group;
    },
    [state.restaurants, currentUser],
  );

  const addGroupParticipant = useCallback((groupId: string, participantName: string) => {
    if (!participantName.trim()) return;
    setState((s) => ({
      ...s,
      groupOrders: s.groupOrders.map((g) =>
        g.id === groupId
          ? {
              ...g,
              participants: [...g.participants, { id: `gp-${Date.now()}`, name: participantName.trim(), items: [] }],
            }
          : g,
      ),
    }));
    toast.success(`${participantName.trim()} joined the group order`);
  }, []);

  const addItemToGroupParticipant = useCallback((groupId: string, participantId: string, item: MenuItem) => {
    setState((s) => ({
      ...s,
      groupOrders: s.groupOrders.map((g) =>
        g.id !== groupId
          ? g
          : {
              ...g,
              participants: g.participants.map((p) => {
                if (p.id !== participantId) return p;
                const existing = p.items.find((i) => i.menuItemId === item.id);
                return {
                  ...p,
                  items: existing
                    ? p.items.map((i) => (i.menuItemId === item.id ? { ...i, qty: i.qty + 1 } : i))
                    : [...p.items, { menuItemId: item.id, name: item.name, price: item.price, qty: 1 }],
                };
              }),
            },
      ),
    }));
    toast.success(`Added ${item.name} to group cart`);
  }, []);

  const toggleCommunityLike = useCallback((postId: string) => {
    setState((s) => ({
      ...s,
      communityPosts: s.communityPosts.map((p) =>
        p.id === postId ? { ...p, isLiked: !p.isLiked, likes: p.isLiked ? p.likes - 1 : p.likes + 1 } : p,
      ),
    }));
  }, []);

  const addCommunityPost = useCallback((post: Omit<CommunityPost, "id" | "likes" | "createdAt">) => {
    setState((s) => ({
      ...s,
      communityPosts: [{ ...post, id: `cpst-${Date.now()}`, likes: 1, isLiked: true, createdAt: "Just now" }, ...s.communityPosts],
    }));
    toast.success("Shared with the FoodRush community!");
  }, []);

  const addMenuItem = useCallback((item: Omit<MenuItem, "id" | "rating" | "reviewsCount">) => {
    setState((s) => ({
      ...s,
      menuItems: [{ ...item, id: `m-${Date.now()}`, rating: 4.5, reviewsCount: 1 }, ...s.menuItems],
    }));
    toast.success(`Added "${item.name}" to menu`);
  }, []);

  const updateMenuItem = useCallback((id: string, patch: Partial<MenuItem>) => {
    setState((s) => ({
      ...s,
      menuItems: s.menuItems.map((m) => (m.id === id ? { ...m, ...patch } : m)),
    }));
    toast.success("Menu item updated");
  }, []);

  const deleteMenuItem = useCallback((id: string) => {
    setState((s) => ({ ...s, menuItems: s.menuItems.filter((m) => m.id !== id) }));
    toast("Menu item deleted");
  }, []);

  const updateRestaurantSettings = useCallback((id: string, patch: Partial<Restaurant>) => {
    setState((s) => ({
      ...s,
      restaurants: s.restaurants.map((r) => (r.id === id ? { ...r, ...patch } : r)),
    }));
    toast.success("Restaurant settings saved");
  }, []);

  const restockInventory = useCallback((id: string, addQty: number) => {
    setState((s) => ({
      ...s,
      inventory: s.inventory.map((i) =>
        i.id === id ? { ...i, stockQty: Number((i.stockQty + addQty).toFixed(1)), lastUpdated: "Just now" } : i,
      ),
    }));
    toast.success("Inventory restocked");
  }, []);

  const addInventoryItem = useCallback((item: Omit<InventoryItem, "id" | "lastUpdated">) => {
    setState((s) => ({
      ...s,
      inventory: [{ ...item, id: `inv-${Date.now()}`, lastUpdated: "Just now" }, ...s.inventory],
    }));
    toast.success("Inventory item added");
  }, []);

  const addCoupon = useCallback((coupon: Omit<Coupon, "id" | "usageCount">) => {
    setState((s) => ({
      ...s,
      coupons: [{ ...coupon, id: `cp-${Date.now()}`, usageCount: 0 }, ...s.coupons],
    }));
    toast.success(`Coupon ${coupon.code} created`);
  }, []);

  const toggleCoupon = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      coupons: s.coupons.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c)),
    }));
  }, []);

  const deleteCoupon = useCallback((id: string) => {
    setState((s) => ({ ...s, coupons: s.coupons.filter((c) => c.id !== id) }));
    toast("Coupon deleted");
  }, []);

  const addStaffMember = useCallback((member: Omit<StaffMember, "id">) => {
    setState((s) => ({ ...s, staff: [{ ...member, id: `st-${Date.now()}` }, ...s.staff] }));
    toast.success("Staff member added");
  }, []);

  const toggleStaffStatus = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      staff: s.staff.map((m) =>
        m.id === id ? { ...m, status: m.status === "active" ? "off_duty" : "active" } : m,
      ),
    }));
  }, []);

  const togglePartnerOnline = useCallback((partnerId?: string) => {
    setState((s) => {
      const targetId = partnerId ?? s.users.find((u) => u.id === s.currentUserId)?.deliveryPartnerId ?? "dp-1";
      const target = s.deliveryPartners.find((p) => p.id === targetId);
      if (target) {
        toast.success(target.isOnline ? "You are now Offline" : "You are now Online & receiving orders!");
      }
      return {
        ...s,
        deliveryPartners: s.deliveryPartners.map((p) =>
          p.id === targetId ? { ...p, isOnline: !p.isOnline } : p,
        ),
      };
    });
  }, []);

  const approveRestaurant = useCallback((id: string, status: "approved" | "rejected") => {
    setState((s) => ({
      ...s,
      restaurants: s.restaurants.map((r) =>
        r.id === id ? { ...r, approvalStatus: status, isOpen: status === "approved" } : r,
      ),
    }));
    toast.success(`Restaurant ${status}`);
  }, []);

  const toggleUserStatus = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      users: s.users.map((u) =>
        u.id === id ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u,
      ),
    }));
    toast.success("User status updated");
  }, []);

  const togglePartnerStatus = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      deliveryPartners: s.deliveryPartners.map((p) =>
        p.id === id ? { ...p, status: p.status === "active" ? "suspended" : "active", isOnline: p.status === "active" ? false : p.isOnline } : p,
      ),
    }));
    toast.success("Delivery partner status updated");
  }, []);

  const updateComplaintStatus = useCallback((id: string, status: Complaint["status"]) => {
    setState((s) => ({
      ...s,
      complaints: s.complaints.map((c) => (c.id === id ? { ...c, status } : c)),
    }));
    toast.success(`Complaint marked ${status.replace("_", " ")}`);
  }, []);

  const markNotificationRead = useCallback((id: string) => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => (n.id === id ? { ...n, isRead: true } : n)),
    }));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setState((s) => ({
      ...s,
      notifications: s.notifications.map((n) => ({ ...n, isRead: true })),
    }));
    toast.success("All notifications marked as read");
  }, []);

  const addNotification = useCallback(
    (n: Omit<AppNotification, "id" | "isRead" | "createdAt">) => {
      setState((s) => ({ ...s, notifications: pushNotif(s, n) }));
    },
    [pushNotif],
  );

  const resetDemoData = useCallback(() => {
    const fresh = getDefaultState();
    setState(fresh);
    if (typeof window !== "undefined") localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    toast.success("Demo data reset to defaults");
  }, []);

  const value = useMemo<FoodRushContextValue>(
    () => ({
      state,
      currentUser,
      cartTotals,
      loyaltyTier,
      unreadNotifications,
      activeRestaurant,
      activeDeliveryPartner,
      switchRole,
      loginDemo,
      registerDemo,
      logoutDemo,
      setActiveCity,
      updateProfile,
      addAddress,
      removeAddress,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      placeOrder,
      reorder,
      updateOrderStatus,
      advanceOrderTracking,
      updateDeliveryStatus,
      acceptDeliveryRequest,
      rejectDeliveryRequest,
      submitOrderRating,
      toggleFavoriteDish,
      toggleFavoriteRestaurant,
      toggleCompareDish,
      clearCompare,
      redeemReward,
      addReview,
      replyToReview,
      addMealPlanEntry,
      removeMealPlanEntry,
      createGroupOrder,
      addGroupParticipant,
      addItemToGroupParticipant,
      toggleCommunityLike,
      addCommunityPost,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      updateRestaurantSettings,
      restockInventory,
      addInventoryItem,
      addCoupon,
      toggleCoupon,
      deleteCoupon,
      addStaffMember,
      toggleStaffStatus,
      togglePartnerOnline,
      approveRestaurant,
      toggleUserStatus,
      togglePartnerStatus,
      updateComplaintStatus,
      markNotificationRead,
      markAllNotificationsRead,
      addNotification,
      resetDemoData,
    }),
    [
      state,
      currentUser,
      cartTotals,
      loyaltyTier,
      unreadNotifications,
      activeRestaurant,
      activeDeliveryPartner,
      switchRole,
      loginDemo,
      registerDemo,
      logoutDemo,
      setActiveCity,
      updateProfile,
      addAddress,
      removeAddress,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      applyCoupon,
      removeCoupon,
      placeOrder,
      reorder,
      updateOrderStatus,
      advanceOrderTracking,
      updateDeliveryStatus,
      acceptDeliveryRequest,
      rejectDeliveryRequest,
      submitOrderRating,
      toggleFavoriteDish,
      toggleFavoriteRestaurant,
      toggleCompareDish,
      clearCompare,
      redeemReward,
      addReview,
      replyToReview,
      addMealPlanEntry,
      removeMealPlanEntry,
      createGroupOrder,
      addGroupParticipant,
      addItemToGroupParticipant,
      toggleCommunityLike,
      addCommunityPost,
      addMenuItem,
      updateMenuItem,
      deleteMenuItem,
      updateRestaurantSettings,
      restockInventory,
      addInventoryItem,
      addCoupon,
      toggleCoupon,
      deleteCoupon,
      addStaffMember,
      toggleStaffStatus,
      togglePartnerOnline,
      approveRestaurant,
      toggleUserStatus,
      togglePartnerStatus,
      updateComplaintStatus,
      markNotificationRead,
      markAllNotificationsRead,
      addNotification,
      resetDemoData,
    ],
  );

  return <FoodRushContext.Provider value={value}>{children}</FoodRushContext.Provider>;
}

export function useFoodRush() {
  const ctx = useContext(FoodRushContext);
  if (!ctx) throw new Error("useFoodRush must be used inside FoodRushStoreProvider");
  return ctx;
}

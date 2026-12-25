export type UserRole = "customer" | "restaurant" | "delivery" | "admin";

export type OrderStatus =
  | "placed"
  | "confirmed"
  | "preparing"
  | "ready"
  | "picked_up"
  | "out_for_delivery"
  | "delivered"
  | "rejected"
  | "cancelled";

export type DeliveryWorkflowStatus =
  | "assigned"
  | "accepted"
  | "reached_restaurant"
  | "picked_up"
  | "on_the_way"
  | "reached_customer"
  | "completed";

export type PaymentMethod = "cod" | "upi" | "card";
export type LoyaltyTier = "Silver" | "Gold" | "Platinum";

export interface Address {
  id: string;
  label: string;
  line1: string;
  area: string;
  city: string;
  pincode: string;
  isDefault?: boolean;
}

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatarInitials: string;
  city: string;
  status: "active" | "suspended";
  joinedAt: string;
  totalOrders: number;
  totalSpent: number;
  loyaltyPoints: number;
  dietaryPreferences: string[];
  favoriteCuisines: string[];
  addresses: Address[];
  restaurantId?: string;
  deliveryPartnerId?: string;
}

export interface FoodCustomization {
  id: string;
  name: string;
  price: number;
}

export interface MenuItem {
  id: string;
  restaurantId: string;
  name: string;
  description: string;
  category: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewsCount: number;
  prepMinutes: number;
  isVeg: boolean;
  isBestSeller?: boolean;
  isTrending?: boolean;
  isAvailable: boolean;
  isEcoFriendly: boolean;
  portionSize: string;
  calories: number;
  image: string;
  offerTag?: string;
  customizations: FoodCustomization[];
}

export interface Restaurant {
  id: string;
  name: string;
  cuisine: string;
  secondaryCuisines: string[];
  description: string;
  rating: number;
  reviewsCount: number;
  deliveryMinutes: number;
  deliveryFee: number;
  minOrder: number;
  deliveryRadiusKm: number;
  priceForTwo: number;
  isOpen: boolean;
  isFeatured?: boolean;
  isEcoCertified: boolean;
  approvalStatus: "approved" | "pending" | "rejected";
  address: string;
  city: string;
  openingHours: string;
  phone: string;
  bannerImage: string;
  logoText: string;
  logoColor: string;
  totalOrders: number;
  monthlyRevenue: number;
  ownerName: string;
  coordinates: { x: number; y: number };
}

export interface CartItem {
  key: string;
  menuItemId: string;
  restaurantId: string;
  restaurantName: string;
  name: string;
  price: number;
  image: string;
  isVeg: boolean;
  quantity: number;
  selectedCustomizations: FoodCustomization[];
}

export interface OrderItem {
  menuItemId: string;
  name: string;
  price: number;
  quantity: number;
  isVeg: boolean;
  customizations: string[];
  image: string;
}

export interface Order {
  id: string;
  customerId: string;
  customerName: string;
  customerPhone: string;
  restaurantId: string;
  restaurantName: string;
  deliveryPartnerId?: string;
  deliveryPartnerName?: string;
  deliveryPartnerPhone?: string;
  deliveryPartnerVehicle?: string;
  items: OrderItem[];
  subtotal: number;
  deliveryFee: number;
  tax: number;
  discount: number;
  total: number;
  couponCode?: string;
  paymentMethod: PaymentMethod;
  paymentStatus: "paid" | "pending" | "cod";
  status: OrderStatus;
  deliveryStatus?: DeliveryWorkflowStatus;
  deliveryAddress: string;
  instructions?: string;
  createdAt: string;
  etaMinutes: number;
  distanceKm: number;
  deliveryPayout: number;
  isEcoPacked: boolean;
  rating?: number;
  reviewText?: string;
  routeProgress: number;
}

export interface DeliveryPartner {
  id: string;
  name: string;
  phone: string;
  email: string;
  vehicle: string;
  vehicleNumber: string;
  city: string;
  rating: number;
  completedDeliveries: number;
  pendingDeliveries: number;
  todayEarnings: number;
  weeklyEarnings: number;
  monthlyEarnings: number;
  incentivesEarned: number;
  isOnline: boolean;
  status: "active" | "suspended";
  joinedAt: string;
  avatarInitials: string;
  acceptanceRate: number;
  avgDeliveryMins: number;
}

export interface Coupon {
  id: string;
  code: string;
  title: string;
  description: string;
  discountType: "percent" | "flat";
  discountValue: number;
  minOrder: number;
  maxDiscount: number;
  validUntil: string;
  scope: "platform" | "restaurant" | "first_order" | "loyalty";
  restaurantId?: string;
  restaurantName?: string;
  isActive: boolean;
  usageCount: number;
}

export interface Review {
  id: string;
  restaurantId: string;
  restaurantName: string;
  customerName: string;
  rating: number;
  comment: string;
  dishName?: string;
  createdAt: string;
  reply?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  type: "order" | "offer" | "restaurant" | "delivery" | "inventory" | "review" | "system";
  role: UserRole | "all";
  isRead: boolean;
  createdAt: string;
  link?: string;
}

export interface InventoryItem {
  id: string;
  restaurantId: string;
  name: string;
  category: string;
  stockQty: number;
  unit: string;
  reorderLevel: number;
  lastUpdated: string;
}

export interface StaffMember {
  id: string;
  restaurantId: string;
  name: string;
  role: string;
  shift: string;
  phone: string;
  status: "active" | "off_duty";
}

export interface Complaint {
  id: string;
  orderId: string;
  customerName: string;
  restaurantName: string;
  subject: string;
  description: string;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved";
  createdAt: string;
}

export interface MealPlanEntry {
  id: string;
  day: string;
  slot: "Breakfast" | "Lunch" | "Dinner";
  menuItemId: string;
  itemName: string;
  restaurantName: string;
  price: number;
  isVeg: boolean;
}

export interface GroupParticipant {
  id: string;
  name: string;
  items: { menuItemId: string; name: string; price: number; qty: number }[];
}

export interface GroupOrder {
  id: string;
  name: string;
  hostName: string;
  inviteCode: string;
  restaurantId: string;
  restaurantName: string;
  participants: GroupParticipant[];
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorName: string;
  authorCity: string;
  restaurantName: string;
  dishName: string;
  rating: number;
  caption: string;
  image: string;
  likes: number;
  isLiked?: boolean;
  tags: string[];
  createdAt: string;
}

export interface LoyaltyTransaction {
  id: string;
  title: string;
  points: number;
  type: "earned" | "redeemed";
  date: string;
}

export interface RewardItem {
  id: string;
  title: string;
  description: string;
  pointsCost: number;
  badge: string;
  couponCode: string;
}

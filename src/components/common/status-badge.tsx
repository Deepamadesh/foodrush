import { CheckCircle2, Clock, PackageCheck, Truck, XCircle, ChefHat, AlertCircle } from "lucide-react";
import type { OrderStatus } from "@/types/foodrush";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  placed: { label: "Order Placed", className: "bg-[#F2EFE8] text-[#302E2A] border-[#E8E4DC]", icon: Clock },
  confirmed: { label: "Confirmed", className: "bg-[#E9DDAF]/45 text-[#302E2A] border-[#E9DDAF]", icon: CheckCircle2 },
  preparing: { label: "Preparing", className: "bg-[#D9AC78]/20 text-[#7A562B] border-[#D9AC78]/40", icon: ChefHat },
  ready: { label: "Ready for Pickup", className: "bg-[#A6B49A]/25 text-[#3E4F34] border-[#A6B49A]/50", icon: PackageCheck },
  picked_up: { label: "Picked Up", className: "bg-[#A6B49A]/30 text-[#3E4F34] border-[#A6B49A]/50", icon: Truck },
  out_for_delivery: { label: "On the Way", className: "bg-[#CB917C]/20 text-[#7C4634] border-[#CB917C]/45", icon: Truck },
  delivered: { label: "Delivered", className: "bg-[#819578]/20 text-[#3F5338] border-[#819578]/45", icon: CheckCircle2 },
  rejected: { label: "Rejected", className: "bg-[#C8847E]/20 text-[#7A3B36] border-[#C8847E]/45", icon: XCircle },
  cancelled: { label: "Cancelled", className: "bg-[#F2EFE8] text-[#77736B] border-[#E8E4DC]", icon: AlertCircle },
};

export function OrderStatusBadge({ status }: { status: OrderStatus }) {
  const cfg = STATUS_CONFIG[status];
  const Icon = cfg.icon;
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${cfg.className}`}>
      <Icon className="size-3" />
      {cfg.label}
    </span>
  );
}

export function VegBadge({ isVeg, size = "sm" }: { isVeg: boolean; size?: "sm" | "md" }) {
  const outer = size === "sm" ? "size-3.5" : "size-4";
  const inner = size === "sm" ? "size-1.5" : "size-2";
  return (
    <span
      title={isVeg ? "Vegetarian" : "Non-Vegetarian"}
      className={`inline-flex ${outer} shrink-0 items-center justify-center rounded-[3px] border ${
        isVeg ? "border-emerald-600" : "border-red-600"
      }`}
    >
      <span className={`${inner} rounded-full ${isVeg ? "bg-emerald-600" : "bg-red-600"}`} />
    </span>
  );
}

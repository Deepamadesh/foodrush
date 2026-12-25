import { CheckCircle2, Clock, PackageCheck, Truck, XCircle, ChefHat, AlertCircle } from "lucide-react";
import type { OrderStatus } from "@/types/foodrush";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  placed: { label: "Placed", className: "bg-[#F7F7F5] text-[#242424] border-[#E9E9E7]", icon: Clock },
  confirmed: { label: "Confirmed", className: "bg-[#EAE8E4] text-[#242424] border-[#DEDBD5]", icon: CheckCircle2 },
  preparing: { label: "Preparing", className: "bg-[#F7F7F5] text-[#874F56] border-[#874F56]/30", icon: ChefHat },
  ready: { label: "Ready", className: "bg-[#EAE8E4] text-[#242424] border-[#242424]/20", icon: PackageCheck },
  picked_up: { label: "Picked up", className: "bg-[#F7F7F5] text-[#242424] border-[#242424]/20", icon: Truck },
  out_for_delivery: { label: "On the way", className: "bg-[#874F56]/10 text-[#874F56] border-[#874F56]/35", icon: Truck },
  delivered: { label: "Delivered", className: "bg-[#242424] text-white border-[#242424]", icon: CheckCircle2 },
  rejected: { label: "Rejected", className: "bg-[#874F56] text-white border-[#874F56]", icon: XCircle },
  cancelled: { label: "Cancelled", className: "bg-[#F7F7F5] text-[#777777] border-[#E9E9E7]", icon: AlertCircle },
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

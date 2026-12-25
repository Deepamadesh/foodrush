import { CheckCircle2, Clock, PackageCheck, Truck, XCircle, ChefHat, AlertCircle } from "lucide-react";
import type { OrderStatus } from "@/types/foodrush";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  placed: { label: "Placed", className: "bg-[#E4F0FF] text-[#1B47F5] border-[#1B47F5]/30", icon: Clock },
  confirmed: { label: "Confirmed", className: "bg-[#C9B8FF]/45 text-[#230F2B] border-[#230F2B]/20", icon: CheckCircle2 },
  preparing: { label: "Cooking", className: "bg-[#FDE067] text-[#111014] border-[#111014]/25", icon: ChefHat },
  ready: { label: "Ready", className: "bg-[#FF8A7A]/35 text-[#111014] border-[#111014]/25", icon: PackageCheck },
  picked_up: { label: "Picked Up", className: "bg-[#9BE8C8] text-[#111014] border-[#111014]/25", icon: Truck },
  out_for_delivery: { label: "En Route", className: "bg-[#1B47F5] text-white border-[#1B47F5]", icon: Truck },
  delivered: { label: "Delivered", className: "bg-[#9BE8C8]/70 text-[#0B3D2C] border-[#0B3D2C]/25", icon: CheckCircle2 },
  rejected: { label: "Rejected", className: "bg-[#E63B2E] text-white border-[#E63B2E]", icon: XCircle },
  cancelled: { label: "Cancelled", className: "bg-[#EFEEE9] text-[#58555E] border-[#111014]/15", icon: AlertCircle },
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

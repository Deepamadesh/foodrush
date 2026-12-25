import { CheckCircle2, Clock, PackageCheck, Truck, XCircle, ChefHat, AlertCircle } from "lucide-react";
import type { OrderStatus } from "@/types/foodrush";

const STATUS_CONFIG: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof Clock }
> = {
  placed: { label: "Order Placed", className: "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/50 dark:text-blue-300 dark:border-blue-800", icon: Clock },
  confirmed: { label: "Confirmed", className: "bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/50 dark:text-indigo-300 dark:border-indigo-800", icon: CheckCircle2 },
  preparing: { label: "Preparing", className: "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:border-amber-800", icon: ChefHat },
  ready: { label: "Ready for Pickup", className: "bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/50 dark:text-purple-300 dark:border-purple-800", icon: PackageCheck },
  picked_up: { label: "Picked Up", className: "bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-950/50 dark:text-sky-300 dark:border-sky-800", icon: Truck },
  out_for_delivery: { label: "Out for Delivery", className: "bg-orange-50 text-orange-700 border-orange-200 dark:bg-orange-950/50 dark:text-orange-300 dark:border-orange-800", icon: Truck },
  delivered: { label: "Delivered", className: "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-300 dark:border-emerald-800", icon: CheckCircle2 },
  rejected: { label: "Rejected", className: "bg-red-50 text-red-700 border-red-200 dark:bg-red-950/50 dark:text-red-300 dark:border-red-800", icon: XCircle },
  cancelled: { label: "Cancelled", className: "bg-slate-100 text-slate-600 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700", icon: AlertCircle },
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

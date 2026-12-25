import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  CheckCircle2,
  Circle,
  Clock,
  Loader2,
  MapPin,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { orderStatusHistoryQuery } from "@/lib/queries";

const STATUSES = [
  {
    key: "placed",
    label: "Order Placed",
    icon: "🧾",
    desc: "We received your order",
    eta: "Just now",
  },
  {
    key: "accepted",
    label: "Accepted",
    icon: "✅",
    desc: "Restaurant confirmed your order",
    eta: "~2 min",
  },
  {
    key: "preparing",
    label: "Preparing",
    icon: "👨‍🍳",
    desc: "Kitchen is cooking your meal",
    eta: "~15 min",
  },
  {
    key: "out_for_delivery",
    label: "Out for Delivery",
    icon: "🛵",
    desc: "Rider is on the way to you",
    eta: "~10 min",
  },
  {
    key: "delivered",
    label: "Delivered",
    icon: "🎉",
    desc: "Enjoy your meal!",
    eta: "Done!",
  },
] as const;

type OrderStatus = (typeof STATUSES)[number]["key"] | "cancelled";

type TrackingOrder = {
  id: string;
  status: string;
  updated_at: string;
  created_at: string;
  total: number;
  subtotal: number;
  tax: number;
  delivery_fee: number;
  delivery_address: string;
  restaurants?: { name: string } | null;
  order_items?: { name: string; qty: number; price: number }[];
};

interface TrackingModalProps {
  order: TrackingOrder | null;
  open: boolean;
  onClose: () => void;
}

export function TrackingModal({ order, open, onClose }: TrackingModalProps) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [status, setStatus] = useState<OrderStatus>((order?.status ?? "placed") as OrderStatus);
  const [updatedAt, setUpdatedAt] = useState(order?.updated_at ?? "");
  const { data: history = [], isError: historyError } = useQuery({
    ...orderStatusHistoryQuery(order?.id ?? "", user?.id),
    enabled: !!order && !!user && open,
  });

  useEffect(() => {
    if (order) {
      setStatus(order.status as OrderStatus);
      setUpdatedAt(order.updated_at);
    }
  }, [order]);

  useEffect(() => {
    if (!order || !open) return;
    const channel = supabase
      .channel(`tracking-modal-${order.id}`)
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "orders",
          filter: `id=eq.${order.id}`,
        },
        (payload) => {
          const updated = payload.new as { status: OrderStatus; updated_at: string };
          setStatus(updated.status);
          setUpdatedAt(updated.updated_at);
          queryClient.invalidateQueries({ queryKey: ["order-status-history", order.id] });
        },
      )
      .subscribe();
    return () => {
      supabase.removeChannel(channel);
    };
  }, [order, open, queryClient]);

  if (!order) return null;

  const isCancelled = status === "cancelled";
  const isDelivered = status === "delivered";
  const currentIndex = STATUSES.findIndex((s) => s.key === status);
  const progressPct = isDelivered
    ? 100
    : isCancelled
      ? 0
      : Math.round(((currentIndex + 1) / STATUSES.length) * 100);

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-full max-w-lg gap-0 p-0 overflow-hidden rounded-3xl shadow-2xl">
        {/* Header */}
        <div className="relative bg-gradient-to-br from-navy-deep via-navy-deep/95 to-navy px-6 py-5 overflow-hidden">
          <div className="absolute -right-6 -top-6 size-28 rounded-full bg-primary/10" />
          <div className="absolute left-1/2 -bottom-4 size-20 rounded-full bg-white/5" />
          <div className="flex items-start justify-between relative">
            <div>
              <p className="text-xs text-white/50 font-mono tracking-wider">
                ORDER #{order.id.slice(0, 8).toUpperCase()}
              </p>
              <h2 className="mt-1 font-display text-2xl text-white">
                {order.restaurants?.name ?? "Your Order"}
              </h2>
              <p className="mt-1 text-xs text-white/60 line-clamp-1">
                {(order.order_items ?? []).map((i) => `${i.name} ×${i.qty}`).join(" · ")}
              </p>
            </div>
            <Badge
              className={`capitalize shrink-0 mt-1 ${
                isCancelled
                  ? "bg-destructive/20 text-destructive border-destructive/30"
                  : isDelivered
                    ? "bg-green-500/20 text-green-400 border-green-500/30"
                    : "bg-primary/20 text-primary border-primary/30"
              }`}
              variant="outline"
            >
              {status.replace(/_/g, " ")}
            </Badge>
          </div>

          {/* Progress bar */}
          {!isCancelled && (
            <div className="mt-4 relative">
              <div className="h-1.5 w-full rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-primary transition-all duration-700 ease-out"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
              <p className="mt-1.5 text-xs text-white/50 text-right">{progressPct}% complete</p>
            </div>
          )}
        </div>

        <div className="p-6">
          {isCancelled ? (
            <div className="flex flex-col items-center gap-3 py-6 text-center">
              <div className="flex size-16 items-center justify-center rounded-full bg-destructive/10">
                <XCircle className="size-8 text-destructive" />
              </div>
              <p className="font-semibold text-foreground">Order Cancelled</p>
              <p className="text-sm text-muted-foreground max-w-xs">
                This order was cancelled. Please contact support if you were charged.
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {STATUSES.map((step, idx) => {
                const isDone = idx <= currentIndex;
                const isCurrent = idx === currentIndex;
                const isLast = idx === STATUSES.length - 1;
                const timestamp =
                  history.find((event) => event.status === step.key)?.created_at ??
                  (isCurrent ? updatedAt : "");

                return (
                  <div key={step.key} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`flex size-10 shrink-0 items-center justify-center rounded-full border-2 text-base transition-all duration-500 ${
                          isDone
                            ? "border-primary bg-primary/10 shadow-sm shadow-primary/20"
                            : "border-border bg-muted"
                        }`}
                      >
                        {isCurrent && !isDelivered ? (
                          <Loader2 className="size-4 animate-spin text-primary" />
                        ) : isDone ? (
                          <CheckCircle2 className="size-4 text-primary" />
                        ) : (
                          <Circle className="size-4 text-muted-foreground" />
                        )}
                      </div>
                      {!isLast && (
                        <div
                          className={`w-0.5 flex-1 transition-all duration-700 ${
                            idx < currentIndex ? "bg-primary" : "bg-border"
                          }`}
                          style={{ minHeight: "1.75rem" }}
                        />
                      )}
                    </div>
                    <div className={`pb-5 pt-1.5 flex-1 ${isLast ? "pb-0" : ""}`}>
                      <div className="flex items-center justify-between">
                        <p
                          className={`text-sm font-semibold ${isDone ? "text-foreground" : "text-muted-foreground"}`}
                        >
                          {step.icon} {step.label}
                        </p>
                        {isCurrent && !isDelivered && (
                          <span className="text-xs font-medium text-primary bg-primary/10 rounded-full px-2 py-0.5">
                            ETA {step.eta}
                          </span>
                        )}
                      </div>
                      <p
                        className={`text-xs mt-0.5 ${isDone ? "text-muted-foreground" : "text-muted-foreground/50"}`}
                      >
                        {step.desc}
                      </p>
                      {timestamp && (
                        <p className="mt-0.5 flex items-center gap-1 text-xs text-primary/70">
                          <Clock className="size-3" />
                          {new Date(timestamp).toLocaleString("en-IN", {
                            day: "numeric",
                            month: "short",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {historyError && (
            <p className="mt-3 text-xs text-muted-foreground">
              Stage timestamps are temporarily unavailable.
            </p>
          )}

          {isDelivered && (
            <div className="mt-4 rounded-2xl bg-gradient-to-r from-green-500/10 to-primary/10 border border-green-500/20 p-4 text-center">
              <p className="text-xl mb-1">🍽️</p>
              <p className="font-semibold text-green-700 text-sm">Enjoy your meal!</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Delivered at{" "}
                {new Date(updatedAt).toLocaleTimeString("en-IN", {
                  hour: "2-digit",
                  minute: "2-digit",
                })}
              </p>
            </div>
          )}

          <Separator className="my-4" />

          {/* Delivery address */}
          <div className="flex items-start gap-2 mb-4">
            <MapPin className="size-4 text-primary shrink-0 mt-0.5" />
            <p className="text-xs text-muted-foreground">{order.delivery_address}</p>
          </div>

          {/* Price breakdown */}
          <div className="space-y-1.5 text-sm bg-muted/30 rounded-2xl p-3">
            <div className="flex justify-between text-muted-foreground">
              <span>Subtotal</span>
              <span>₹{order.subtotal}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>GST (5%)</span>
              <span>₹{order.tax}</span>
            </div>
            <div className="flex justify-between text-muted-foreground">
              <span>Delivery</span>
              <span>₹{order.delivery_fee}</span>
            </div>
            <Separator className="my-1" />
            <div className="flex justify-between font-bold text-foreground">
              <span>Total</span>
              <span className="text-primary">₹{order.total}</span>
            </div>
          </div>

          <div className="mt-4 flex gap-2">
            <Button variant="outline" className="flex-1 rounded-xl" onClick={onClose}>
              Close
            </Button>
            <Button className="flex-1 rounded-xl gap-1.5" asChild onClick={onClose}>
              <Link to="/orders/$id" params={{ id: order.id }}>
                <RotateCcw className="size-3.5" /> Full details
              </Link>
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

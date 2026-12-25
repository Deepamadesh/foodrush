import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, Leaf, RotateCcw, ShoppingBag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFoodRush } from "@/context/foodrush-store";
import { OrderStatusBadge } from "@/components/common/status-badge";

export const Route = createFileRoute("/orders/")({
  component: OrdersListPage,
});

function OrdersListPage() {
  const { state, currentUser, reorder } = useFoodRush();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<"all" | "active" | "completed">("all");

  const myOrders = state.orders.filter((o) => {
    const mine = !currentUser || currentUser.role !== "customer" || o.customerId === currentUser.id;
    if (!mine) return false;
    if (filter === "active") return !["delivered", "rejected", "cancelled"].includes(o.status);
    if (filter === "completed") return o.status === "delivered";
    return true;
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Order History</p>
          <h1 className="text-3xl font-extrabold tracking-tight">My Orders</h1>
        </div>
        <div className="flex gap-2">
          {(["all", "active", "completed"] as const).map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize ${
                filter === f ? "bg-primary text-white" : "border border-border bg-card hover:bg-muted"
              }`}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      {myOrders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center space-y-3">
          <ShoppingBag className="mx-auto size-10 text-muted-foreground/40" />
          <p className="font-semibold">No orders found</p>
          <Button asChild size="sm"><Link to="/explore">Order Something Delicious</Link></Button>
        </div>
      ) : (
        <div className="space-y-4">
          {myOrders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-border bg-card p-5 shadow-sm hover:border-primary/30 transition-all">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <h2 className="text-base font-bold">{order.restaurantName}</h2>
                    <span className="font-mono text-xs text-muted-foreground">{order.id}</span>
                    {order.isEcoPacked && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-bold text-emerald-700">
                        <Leaf className="size-2.5" /> Eco
                      </span>
                    )}
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}
                  </p>
                </div>
                <OrderStatusBadge status={order.status} />
              </div>

              <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-3 text-xs">
                <span className="font-extrabold text-sm">₹{order.total}</span>
                <div className="flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1 text-xs"
                    onClick={() => {
                      reorder(order);
                      navigate({ to: "/checkout" });
                    }}
                  >
                    <RotateCcw className="size-3.5" /> Reorder
                  </Button>
                  <Button asChild size="sm" className="gap-1 text-xs">
                    <Link to="/orders/$id" params={{ id: order.id }}>
                      Track / Details <ArrowRight className="size-3.5" />
                    </Link>
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

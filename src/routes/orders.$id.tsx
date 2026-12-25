import { useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FastForward,
  MessageSquare,
  Phone,
  Star,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useFoodRush } from "@/context/foodrush-store";
import { OrderStatusBadge } from "@/components/common/status-badge";
import { TrackingMap } from "@/components/common/tracking-map";

export const Route = createFileRoute("/orders/$id")({
  component: OrderTrackingPage,
});

const STAGES = [
  { id: "placed", label: "Order placed" },
  { id: "confirmed", label: "Restaurant confirmed" },
  { id: "preparing", label: "Food preparation" },
  { id: "ready", label: "Ready for pickup" },
  { id: "picked_up", label: "Picked up" },
  { id: "out_for_delivery", label: "Out for delivery" },
  { id: "delivered", label: "Delivered" },
] as const;

function OrderTrackingPage() {
  const { id } = Route.useParams();
  const { state, advanceOrderTracking, submitOrderRating } = useFoodRush();
  const order = state.orders.find((o) => o.id === id) ?? state.orders[0];

  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);

  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center">
        <p className="font-semibold">Order not found</p>
        <Button asChild className="mt-4"><Link to="/orders">Back to Orders</Link></Button>
      </div>
    );
  }

  const activeIdx = STAGES.findIndex((s) => s.id === order.status);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Button asChild variant="outline" size="icon" className="rounded-full">
            <Link to="/orders"><ArrowLeft className="size-4" /></Link>
          </Button>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-extrabold tracking-tight">Order {order.id}</h1>
              <OrderStatusBadge status={order.status} />
            </div>
            <p className="text-xs text-muted-foreground">{order.restaurantName} · {order.distanceKm} km away</p>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setShowInvoice(true)} className="gap-1.5 text-xs">
            <Download className="size-3.5" /> Invoice
          </Button>
          {order.status !== "delivered" && order.status !== "rejected" && order.status !== "cancelled" && (
            <Button size="sm" onClick={() => advanceOrderTracking(order.id)} className="gap-1.5 text-xs">
              <FastForward className="size-3.5" /> Simulate Next Stage
            </Button>
          )}
        </div>
      </div>

      {/* Live Map Simulation */}
      <TrackingMap
        restaurantName={order.restaurantName}
        destinationLabel={order.deliveryAddress}
        progress={order.routeProgress}
        etaMinutes={order.etaMinutes}
        partnerName={order.deliveryPartnerName ?? ""}
      />

      {/* 7-Stage Timeline */}
      <div className="rounded-2xl border border-border bg-card p-5 shadow-sm">
        <h2 className="text-base font-bold mb-4">Live Delivery Progress</h2>
        <div className="grid gap-3 sm:grid-cols-7">
          {STAGES.map((stage, idx) => {
            const done = activeIdx >= idx;
            const current = activeIdx === idx;
            return (
              <div key={stage.id} className="flex items-center gap-2 sm:flex-col sm:text-center">
                <div
                  className={`flex size-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold transition-all ${
                    done
                      ? "border-primary bg-primary text-white"
                      : "border-border bg-muted text-muted-foreground"
                  } ${current ? "ring-4 ring-primary/20 animate-pulse" : ""}`}
                >
                  {done ? <CheckCircle2 className="size-4" /> : idx + 1}
                </div>
                <span className={`text-[11px] font-semibold leading-tight ${done ? "text-foreground" : "text-muted-foreground"}`}>
                  {stage.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {/* Delivery Partner Card */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
          <h2 className="text-base font-bold">Delivery Partner</h2>
          {order.deliveryPartnerName ? (
            <>
              <div className="flex items-center gap-3">
                <div className="flex size-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <UserRound className="size-6" />
                </div>
                <div>
                  <p className="font-bold">{order.deliveryPartnerName}</p>
                  <p className="text-xs text-muted-foreground">{order.deliveryPartnerVehicle}</p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs" onClick={() => toast.info(`Demo call to ${order.deliveryPartnerPhone}`)}>
                  <Phone className="size-3.5" /> Call Rider
                </Button>
                <Button variant="outline" size="sm" className="flex-1 gap-1.5 text-xs" onClick={() => toast.info("Demo chat opened with rider")}>
                  <MessageSquare className="size-3.5" /> Message
                </Button>
              </div>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">Awaiting delivery partner assignment.</p>
          )}

          {order.status === "delivered" && !order.rating && (
            <div className="border-t border-border pt-4 space-y-2.5">
              <p className="text-xs font-bold uppercase text-primary">Rate This Order</p>
              <div className="flex gap-1">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button key={s} onClick={() => setRating(s)} type="button">
                    <Star className={`size-5 ${s <= rating ? "fill-amber-400 text-amber-400" : "text-muted-foreground"}`} />
                  </button>
                ))}
              </div>
              <input
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="Share quick feedback…"
                className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs"
              />
              <Button size="sm" onClick={() => submitOrderRating(order.id, rating, reviewText)}>Submit Rating</Button>
            </div>
          )}
        </div>

        {/* Order Details */}
        <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
          <h2 className="text-base font-bold">Order Details</h2>
          <div className="space-y-2 text-xs">
            {order.items.map((item) => (
              <div key={item.menuItemId} className="flex justify-between">
                <span>{item.name} × {item.quantity}</span>
                <span className="font-semibold">₹{item.price * item.quantity}</span>
              </div>
            ))}
          </div>
          <div className="space-y-1 border-t border-border pt-3 text-xs">
            <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span>₹{order.subtotal}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Delivery</span><span>₹{order.deliveryFee}</span></div>
            <div className="flex justify-between text-muted-foreground"><span>Taxes</span><span>₹{order.tax}</span></div>
            {order.discount > 0 && <div className="flex justify-between text-emerald-600"><span>Discount</span><span>-₹{order.discount}</span></div>}
            <div className="flex justify-between border-t border-border pt-2 text-sm font-extrabold"><span>Total ({order.paymentMethod.toUpperCase()})</span><span>₹{order.total}</span></div>
          </div>
        </div>
      </div>

      {/* Invoice Modal */}
      {showInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/55" onClick={() => setShowInvoice(false)} />
          <div className="relative z-10 w-full max-w-md rounded-2xl bg-card p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <div>
                <p className="font-extrabold text-lg">Food<span className="text-primary">Rush</span> Tax Invoice</p>
                <p className="text-xs text-muted-foreground">Invoice #{order.id} (Demo)</p>
              </div>
              <Button size="sm" variant="ghost" onClick={() => setShowInvoice(false)}>Close</Button>
            </div>
            <div className="text-xs space-y-1">
              <p><strong>Customer:</strong> {order.customerName}</p>
              <p><strong>Restaurant:</strong> {order.restaurantName}</p>
              <p><strong>Delivery Address:</strong> {order.deliveryAddress}</p>
            </div>
            <div className="border-y border-border py-3 space-y-1.5 text-xs">
              {order.items.map((i) => (
                <div key={i.menuItemId} className="flex justify-between">
                  <span>{i.name} ×{i.quantity}</span>
                  <span>₹{i.price * i.quantity}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-extrabold text-sm">
              <span>Grand Total</span>
              <span>₹{order.total}</span>
            </div>
            <Button className="w-full" onClick={() => { window.print(); toast.success("Invoice sent to print dialog"); }}>
              Print / Save PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

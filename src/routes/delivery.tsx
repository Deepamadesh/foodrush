import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  Bike,
  CheckCircle2,
  Clock,
  History,
  IndianRupee,
  LayoutDashboard,
  MapPin,
  Navigation,
  Phone,
  Star,
  UserRound,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useFoodRush } from "@/context/foodrush-store";
import { TrackingMap } from "@/components/common/tracking-map";
import { DELIVERY_EARNINGS_SERIES } from "@/data/mock-data";
import type { DeliveryWorkflowStatus } from "@/types/foodrush";

export const Route = createFileRoute("/delivery")({
  component: DeliveryPortalPage,
});

type DeliveryTab = "dashboard" | "requests" | "active" | "history" | "earnings" | "profile";

const WORKFLOW_STEPS: { id: DeliveryWorkflowStatus; label: string }[] = [
  { id: "assigned", label: "Assigned" },
  { id: "accepted", label: "Accepted" },
  { id: "reached_restaurant", label: "At Restaurant" },
  { id: "picked_up", label: "Picked Up" },
  { id: "on_the_way", label: "On The Way" },
  { id: "reached_customer", label: "Reached Door" },
  { id: "completed", label: "Completed" },
];

function DeliveryPortalPage() {
  const {
    state,
    activeDeliveryPartner: partner,
    togglePartnerOnline,
    acceptDeliveryRequest,
    rejectDeliveryRequest,
    updateDeliveryStatus,
  } = useFoodRush();

  const [tab, setTab] = useState<DeliveryTab>("dashboard");

  const incomingRequests = state.orders.filter(
    (o) => (o.status === "ready" || o.status === "confirmed") && o.deliveryStatus === "assigned",
  );
  const activeDeliveries = state.orders.filter(
    (o) => !["delivered", "rejected", "cancelled"].includes(o.status) && o.deliveryStatus && o.deliveryStatus !== "assigned",
  );
  const historyOrders = state.orders.filter((o) => o.status === "delivered").slice(0, 10);
  const activeOrder = activeDeliveries[0] ?? state.orders.find((o) => o.status === "out_for_delivery");

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-[#111014] bg-[#111014] p-6 text-[#F8F7F4] shadow-[5px_5px_0_#9BE8C8] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 items-center justify-center rounded-xl bg-[#9BE8C8] text-[#111014]">
            <Bike className="size-6" />
          </div>
          <div>
            <p className="eyebrow text-[#9BE8C8]">Courier HUD · High Contrast</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight">{partner.name}</h1>
            <p className="text-xs text-white/70">{partner.vehicle} · {partner.vehicleNumber}</p>
          </div>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-border px-4 py-2 text-xs font-bold">
          <span className={`size-2.5 rounded-full ${partner.isOnline ? "bg-emerald-500 animate-pulse" : "bg-slate-400"}`} />
          {partner.isOnline ? "ONLINE" : "OFFLINE"}
          <Switch checked={partner.isOnline} onCheckedChange={() => togglePartnerOnline(partner.id)} />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide border-b border-border pb-3">
        {[
          { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
          { id: "requests", label: `Requests (${incomingRequests.length})`, icon: Clock },
          { id: "active", label: "Active Delivery", icon: Navigation },
          { id: "history", label: "History", icon: History },
          { id: "earnings", label: "Earnings", icon: IndianRupee },
          { id: "profile", label: "Profile", icon: UserRound },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as DeliveryTab)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id ? "bg-primary text-white shadow-sm" : "bg-card border border-border hover:bg-muted"
            }`}
          >
            <t.icon className="size-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* DASHBOARD */}
      {tab === "dashboard" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Today's Earnings</p><p className="mt-1 text-3xl font-extrabold text-primary">₹{partner.todayEarnings}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Total Deliveries</p><p className="mt-1 text-3xl font-extrabold">{partner.completedDeliveries}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Pending / Active</p><p className="mt-1 text-3xl font-extrabold">{activeDeliveries.length}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Average Rating</p><p className="mt-1 flex items-center gap-1 text-3xl font-extrabold"><Star className="size-6 fill-amber-400 text-amber-400" /> {partner.rating}</p></div>
          </div>

          {activeOrder && (
            <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-base font-bold">Live Route Snapshot · {activeOrder.id}</h2>
                <Button size="sm" onClick={() => setTab("active")}>Open Delivery Workflow</Button>
              </div>
              <TrackingMap
                restaurantName={activeOrder.restaurantName}
                destinationLabel={activeOrder.deliveryAddress}
                progress={activeOrder.routeProgress}
                etaMinutes={activeOrder.etaMinutes}
                partnerName={partner.name}
              />
            </div>
          )}
        </div>
      )}

      {/* INCOMING REQUESTS */}
      {tab === "requests" && (
        <div className="grid gap-4 md:grid-cols-2">
          {incomingRequests.length === 0 ? (
            <p className="col-span-full rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
              No incoming delivery requests right now. Stay online to receive pings!
            </p>
          ) : (
            incomingRequests.map((req) => (
              <div key={req.id} className="rounded-2xl border border-border bg-card p-5 space-y-3 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold">{req.id}</span>
                  <span className="rounded-full bg-emerald-100 px-3 py-0.5 text-xs font-extrabold text-emerald-700">₹{req.deliveryPayout} payout</span>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="flex items-center gap-1.5 font-semibold"><MapPin className="size-3.5 text-primary" /> Pickup: {req.restaurantName}</p>
                  <p className="flex items-center gap-1.5 text-muted-foreground"><Navigation className="size-3.5 text-emerald-600" /> Drop: {req.deliveryAddress}</p>
                  <p className="text-muted-foreground">{req.distanceKm} km · Est. {req.etaMinutes} min · {req.instructions || "Standard drop-off"}</p>
                </div>
                <div className="flex gap-2 pt-2">
                  <Button className="flex-1" size="sm" onClick={() => { acceptDeliveryRequest(req.id); setTab("active"); }}>Accept Delivery</Button>
                  <Button className="flex-1" size="sm" variant="outline" onClick={() => rejectDeliveryRequest(req.id)}>Skip</Button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* ACTIVE DELIVERY WORKFLOW */}
      {tab === "active" && (
        activeOrder ? (
          <div className="space-y-5">
            <TrackingMap
              restaurantName={activeOrder.restaurantName}
              destinationLabel={activeOrder.deliveryAddress}
              progress={activeOrder.routeProgress}
              etaMinutes={activeOrder.etaMinutes}
              partnerName={partner.name}
            />
            <div className="rounded-2xl border border-border bg-card p-5 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-lg font-extrabold">Order {activeOrder.id}</h2>
                  <p className="text-xs text-muted-foreground">{activeOrder.restaurantName} → {activeOrder.customerName}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => toast.info("Demo call to restaurant")}>
                    <Phone className="size-3.5" /> Restaurant
                  </Button>
                  <Button size="sm" variant="outline" className="gap-1 text-xs" onClick={() => toast.info(`Demo call to ${activeOrder.customerName}`)}>
                    <Phone className="size-3.5" /> Customer
                  </Button>
                </div>
              </div>

              <div className="grid gap-2 sm:grid-cols-7">
                {WORKFLOW_STEPS.map((st, idx) => {
                  const curIdx = WORKFLOW_STEPS.findIndex((x) => x.id === (activeOrder.deliveryStatus ?? "accepted"));
                  const done = curIdx >= idx;
                  return (
                    <button
                      key={st.id}
                      onClick={() => updateDeliveryStatus(activeOrder.id, st.id)}
                      className={`flex flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center transition-all ${
                        done ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"
                      }`}
                    >
                      <CheckCircle2 className={`size-4 ${done ? "text-primary" : "text-muted-foreground"}`} />
                      <span className="text-[10px] font-bold leading-tight">{st.label}</span>
                    </button>
                  );
                })}
              </div>
              <p className="text-[11px] text-muted-foreground">Tap any workflow step above to update the live delivery status (syncs with Customer & Order Tracking).</p>
            </div>
          </div>
        ) : (
          <p className="rounded-2xl border border-dashed border-border py-14 text-center text-sm text-muted-foreground">
            No active delivery. Accept a request from the Requests tab.
          </p>
        )
      )}

      {/* HISTORY */}
      {tab === "history" && (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
              <tr><th className="p-4">Order</th><th className="p-4">Restaurant</th><th className="p-4">Distance</th><th className="p-4">Payout</th><th className="p-4">Rating</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {historyOrders.map((o) => (
                <tr key={o.id}>
                  <td className="p-4 font-mono font-bold">{o.id}</td>
                  <td className="p-4">{o.restaurantName}</td>
                  <td className="p-4">{o.distanceKm} km</td>
                  <td className="p-4 font-bold text-emerald-600">₹{o.deliveryPayout}</td>
                  <td className="p-4">★ {o.rating ?? 5}.0</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* EARNINGS */}
      {tab === "earnings" && (
        <div className="space-y-5">
          <div className="grid gap-4 sm:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Today</p><p className="mt-1 text-2xl font-extrabold">₹{partner.todayEarnings}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">This Week</p><p className="mt-1 text-2xl font-extrabold">₹{partner.weeklyEarnings}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">This Month</p><p className="mt-1 text-2xl font-extrabold text-primary">₹{partner.monthlyEarnings}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Incentives & Bonus</p><p className="mt-1 text-2xl font-extrabold text-emerald-600">₹{partner.incentivesEarned}</p></div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold mb-4">Weekly Earnings Breakdown</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={DELIVERY_EARNINGS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="day" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v: number) => `₹${v}`} />
                  <Bar dataKey="earnings" fill="#9BE8C8" stroke="#111014" strokeWidth={1.5} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* PROFILE */}
      {tab === "profile" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5 text-sm">
            <p className="text-xs font-bold uppercase text-muted-foreground">Rider Details</p>
            <p className="font-bold">{partner.name}</p>
            <p className="text-xs text-muted-foreground">{partner.email}</p>
            <p className="text-xs text-muted-foreground">{partner.phone}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5 text-sm">
            <p className="text-xs font-bold uppercase text-muted-foreground">Vehicle Info</p>
            <p className="font-bold">{partner.vehicle}</p>
            <p className="text-xs text-muted-foreground">Plate: {partner.vehicleNumber}</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5 text-sm">
            <p className="text-xs font-bold uppercase text-muted-foreground">Performance</p>
            <p className="font-bold">{partner.acceptanceRate}% Acceptance Rate</p>
            <p className="text-xs text-muted-foreground">Avg drop time: {partner.avgDeliveryMins} min</p>
          </div>
        </div>
      )}
    </div>
  );
}

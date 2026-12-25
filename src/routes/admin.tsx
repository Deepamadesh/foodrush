import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  AlertCircle,
  BarChart3,
  Bike,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  LogOut,
  ShieldCheck,
  Store,
  Tag,
  Users,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { useFoodRush } from "@/context/foodrush-store";
import { OrderStatusBadge } from "@/components/common/status-badge";
import { MONTHLY_SERIES } from "@/data/mock-data";

export const Route = createFileRoute("/admin")({
  component: AdminPortalPage,
});

type AdminTab = "overview" | "users" | "restaurants" | "partners" | "orders" | "complaints" | "coupons" | "analytics";

function AdminPortalPage() {
  const {
    state,
    currentUser,
    logoutDemo,
    approveRestaurant,
    toggleUserStatus,
    togglePartnerStatus,
    updateComplaintStatus,
    toggleCoupon,
    deleteCoupon,
  } = useFoodRush();
  const navigate = useNavigate();

  const [tab, setTab] = useState<AdminTab>("overview");
  const [userSearch, setUserSearch] = useState("");

  if (currentUser?.role !== "admin") {
    return (
      <div className="mx-auto flex min-h-[calc(100vh-14rem)] max-w-md items-center px-4 py-16">
        <div className="w-full rounded-3xl border border-violet-200 bg-card p-8 text-center shadow-lg dark:border-violet-900/50 space-y-4">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-violet-100 text-violet-600 dark:bg-violet-950/60">
            <ShieldCheck className="size-7" />
          </div>
          <h1 className="text-2xl font-extrabold">Admin Access Required</h1>
          <p className="text-xs text-muted-foreground leading-relaxed">
            The Super Admin console is separated from customer, restaurant, and delivery portals. Please sign in through the dedicated admin login.
          </p>
          <Button asChild className="w-full rounded-xl bg-violet-600 hover:bg-violet-700 text-white">
            <Link to="/admin-login">Go to Admin Login</Link>
          </Button>
        </div>
      </div>
    );
  }

  const customers = state.users.filter((u) => u.role === "customer");
  const filteredCustomers = customers.filter(
    (u) => !userSearch.trim() || u.name.toLowerCase().includes(userSearch.toLowerCase()) || u.email.toLowerCase().includes(userSearch.toLowerCase()),
  );
  const pendingApprovals = state.restaurants.filter((r) => r.approvalStatus === "pending");
  const totalRevenue = state.restaurants.reduce((s, r) => s + r.monthlyRevenue, 0);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-600">
            <ShieldCheck className="size-6" />
          </div>
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-violet-600">Super Admin Portal</p>
            <h1 className="text-2xl font-extrabold tracking-tight">FoodRush Platform Control</h1>
            <p className="text-xs text-muted-foreground">Monitor users, restaurants, riders, orders, complaints & growth.</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {pendingApprovals.length > 0 && (
            <Button size="sm" variant="outline" onClick={() => setTab("restaurants")} className="border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100">
              {pendingApprovals.length} Pending Approval(s)
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              logoutDemo();
              navigate({ to: "/admin-login" });
            }}
            className="gap-1.5 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive"
          >
            <LogOut className="size-3.5" /> Sign Out
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide border-b border-border pb-3">
        {[
          { id: "overview", label: "Overview", icon: LayoutDashboard },
          { id: "users", label: "Users", icon: Users },
          { id: "restaurants", label: `Restaurants (${pendingApprovals.length} new)`, icon: Store },
          { id: "partners", label: "Delivery Partners", icon: Bike },
          { id: "orders", label: "Orders", icon: ClipboardList },
          { id: "complaints", label: "Complaints", icon: AlertCircle },
          { id: "coupons", label: "Coupons", icon: Tag },
          { id: "analytics", label: "Analytics", icon: BarChart3 },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as AdminTab)}
            className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
              tab === t.id ? "bg-violet-600 text-white shadow-sm" : "bg-card border border-border hover:bg-muted"
            }`}
          >
            <t.icon className="size-3.5" /> {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Total Users</p><p className="mt-1 text-2xl font-extrabold">{customers.length}</p></div>
            <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Restaurants</p><p className="mt-1 text-2xl font-extrabold">{state.restaurants.length}</p></div>
            <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Delivery Fleet</p><p className="mt-1 text-2xl font-extrabold">{state.deliveryPartners.length}</p></div>
            <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Total Orders</p><p className="mt-1 text-2xl font-extrabold">{state.orders.length}</p></div>
            <div className="rounded-2xl border border-border bg-card p-4"><p className="text-xs text-muted-foreground">Platform GMV/mo</p><p className="mt-1 text-2xl font-extrabold text-violet-600">₹{(totalRevenue / 100000).toFixed(1)}L</p></div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold mb-4">Platform Revenue Growth (6 Months)</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={MONTHLY_SERIES}>
                  <defs>
                    <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#7c3aed" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#7c3aed" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`} />
                  <Area type="monotone" dataKey="revenue" stroke="#7c3aed" strokeWidth={2.5} fill="url(#adminRev)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === "users" && (
        <div className="space-y-3">
          <Input value={userSearch} onChange={(e) => setUserSearch(e.target.value)} placeholder="Search users by name or email…" className="max-w-sm" />
          <div className="rounded-2xl border border-border bg-card overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
                <tr><th className="p-4">User</th><th className="p-4">City</th><th className="p-4">Orders</th><th className="p-4">Spent</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredCustomers.map((u) => (
                  <tr key={u.id}>
                    <td className="p-4"><p className="font-bold">{u.name}</p><p className="text-muted-foreground">{u.email}</p></td>
                    <td className="p-4">{u.city}</td>
                    <td className="p-4 font-semibold">{u.totalOrders}</td>
                    <td className="p-4 font-semibold">₹{u.totalSpent.toLocaleString("en-IN")}</td>
                    <td className="p-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${u.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                        {u.status}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => toggleUserStatus(u.id)}>
                        {u.status === "active" ? "Suspend" : "Activate"}
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RESTAURANTS */}
      {tab === "restaurants" && (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
              <tr><th className="p-4">Restaurant</th><th className="p-4">Cuisine</th><th className="p-4">Rating</th><th className="p-4">Approval</th><th className="p-4 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.restaurants.map((r) => (
                <tr key={r.id}>
                  <td className="p-4"><p className="font-bold">{r.name}</p><p className="text-muted-foreground">{r.ownerName} · {r.city}</p></td>
                  <td className="p-4">{r.cuisine}</td>
                  <td className="p-4 font-semibold">★ {r.rating}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                      r.approvalStatus === "approved" ? "bg-emerald-100 text-emerald-700" : r.approvalStatus === "pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                    }`}>{r.approvalStatus}</span>
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    {r.approvalStatus !== "approved" && (
                      <Button size="sm" className="h-7 text-xs gap-1" onClick={() => approveRestaurant(r.id, "approved")}>
                        <CheckCircle2 className="size-3" /> Approve
                      </Button>
                    )}
                    {r.approvalStatus === "pending" && (
                      <Button size="sm" variant="destructive" className="h-7 text-xs gap-1" onClick={() => approveRestaurant(r.id, "rejected")}>
                        <XCircle className="size-3" /> Reject
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* DELIVERY PARTNERS */}
      {tab === "partners" && (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
              <tr><th className="p-4">Partner</th><th className="p-4">Vehicle</th><th className="p-4">Trips</th><th className="p-4">Rating</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.deliveryPartners.map((p) => (
                <tr key={p.id}>
                  <td className="p-4"><p className="font-bold">{p.name}</p><p className="text-muted-foreground">{p.phone}</p></td>
                  <td className="p-4">{p.vehicle} · {p.vehicleNumber}</td>
                  <td className="p-4 font-semibold">{p.completedDeliveries}</td>
                  <td className="p-4 font-semibold">★ {p.rating}</td>
                  <td className="p-4">
                    <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${p.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>
                      {p.status}
                    </span>
                  </td>
                  <td className="p-4 text-right">
                    <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => togglePartnerStatus(p.id)}>
                      {p.status === "active" ? "Suspend" : "Reinstate"}
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-border bg-muted/40 uppercase text-muted-foreground">
              <tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Restaurant</th><th className="p-4">Total</th><th className="p-4">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-border">
              {state.orders.slice(0, 20).map((o) => (
                <tr key={o.id}>
                  <td className="p-4 font-mono font-bold">{o.id}</td>
                  <td className="p-4">{o.customerName}</td>
                  <td className="p-4">{o.restaurantName}</td>
                  <td className="p-4 font-bold">₹{o.total}</td>
                  <td className="p-4"><OrderStatusBadge status={o.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COMPLAINTS */}
      {tab === "complaints" && (
        <div className="space-y-3">
          {state.complaints.map((c) => (
            <div key={c.id} className="rounded-2xl border border-border bg-card p-5 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-bold">{c.subject}</p>
                  <p className="text-xs text-muted-foreground">{c.orderId} · {c.customerName} vs {c.restaurantName} · {c.createdAt}</p>
                </div>
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                  c.status === "resolved" ? "bg-emerald-100 text-emerald-700" : c.status === "in_progress" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"
                }`}>{c.status.replace("_", " ")}</span>
              </div>
              <p className="text-xs text-foreground/85">{c.description}</p>
              <div className="flex gap-2 pt-2">
                {c.status !== "in_progress" && c.status !== "resolved" && (
                  <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => updateComplaintStatus(c.id, "in_progress")}>Mark In Progress</Button>
                )}
                {c.status !== "resolved" && (
                  <Button size="sm" className="h-7 text-xs" onClick={() => updateComplaintStatus(c.id, "resolved")}>Resolve Ticket</Button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* COUPONS */}
      {tab === "coupons" && (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {state.coupons.map((cp) => (
            <div key={cp.id} className="rounded-2xl border border-border bg-card p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-sm font-bold text-primary">{cp.code}</span>
                <Switch checked={cp.isActive} onCheckedChange={() => toggleCoupon(cp.id)} />
              </div>
              <p className="text-xs font-bold">{cp.title}</p>
              <p className="text-[11px] text-muted-foreground">{cp.usageCount} uses · Min ₹{cp.minOrder}</p>
              <Button size="sm" variant="ghost" className="h-7 text-xs text-destructive px-0" onClick={() => deleteCoupon(cp.id)}>Delete</Button>
            </div>
          ))}
        </div>
      )}

      {/* ANALYTICS */}
      {tab === "analytics" && (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="text-base font-bold mb-4">Orders & User Acquisition Trend</h2>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MONTHLY_SERIES}>
                <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                <XAxis dataKey="month" fontSize={12} />
                <YAxis fontSize={12} />
                <Tooltip />
                <Bar dataKey="orders" fill="#7c3aed" radius={[6, 6, 0, 0]} name="Orders" />
                <Bar dataKey="users" fill="#ea580c" radius={[6, 6, 0, 0]} name="Users" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}

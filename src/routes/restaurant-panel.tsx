import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertTriangle,
  BarChart3,
  Boxes,
  ChefHat,
  ClipboardList,
  LayoutDashboard,
  MessageSquare,
  Plus,
  Settings,
  Star,
  Tag,
  Trash2,
  Users,
  UtensilsCrossed,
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
import { OrderStatusBadge, VegBadge } from "@/components/common/status-badge";
import { SALES_SERIES } from "@/data/mock-data";

export const Route = createFileRoute("/restaurant-panel")({
  component: RestaurantPanelPage,
});

type RestTab = "overview" | "orders" | "menu" | "inventory" | "analytics" | "coupons" | "reviews" | "settings";

const TABS: { id: RestTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Dashboard", icon: LayoutDashboard },
  { id: "orders", label: "Orders", icon: ClipboardList },
  { id: "menu", label: "Menu", icon: UtensilsCrossed },
  { id: "inventory", label: "Inventory", icon: Boxes },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "coupons", label: "Offers", icon: Tag },
  { id: "reviews", label: "Reviews", icon: MessageSquare },
  { id: "settings", label: "Settings & Staff", icon: Settings },
];

function RestaurantPanelPage() {
  const {
    state,
    activeRestaurant,
    updateOrderStatus,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    updateRestaurantSettings,
    restockInventory,
    addCoupon,
    toggleCoupon,
    deleteCoupon,
    replyToReview,
    addStaffMember,
    toggleStaffStatus,
  } = useFoodRush();

  const [tab, setTab] = useState<RestTab>("overview");
  const [orderFilter, setOrderFilter] = useState<string>("all");

  // Menu form
  const [newName, setNewName] = useState("");
  const [newPrice, setNewPrice] = useState("249");
  const [newCat, setNewCat] = useState("Biryani");
  const [newDesc, setNewDesc] = useState("");
  const [newPrep, setNewPrep] = useState("18");
  const [newVeg, setNewVeg] = useState(true);
  const [newImage, setNewImage] = useState(activeRestaurant.bannerImage);

  // Coupon form
  const [cpCode, setCpCode] = useState("");
  const [cpTitle, setCpTitle] = useState("");
  const [cpVal, setCpVal] = useState("20");

  // Reply state
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Staff form
  const [staffName, setStaffName] = useState("");
  const [staffRole, setStaffRole] = useState("Line Chef");

  // Settings form
  const [hours, setHours] = useState(activeRestaurant.openingHours);
  const [radius, setRadius] = useState(String(activeRestaurant.deliveryRadiusKm));
  const [minOrder, setMinOrder] = useState(String(activeRestaurant.minOrder));

  const restOrders = useMemo(
    () => state.orders.filter((o) => o.restaurantId === activeRestaurant.id),
    [state.orders, activeRestaurant.id],
  );
  const filteredOrders = restOrders.filter((o) => orderFilter === "all" || o.status === orderFilter);
  const menuItems = state.menuItems.filter((m) => m.restaurantId === activeRestaurant.id);
  const invItems = state.inventory.filter((i) => i.restaurantId === activeRestaurant.id);
  const lowStock = invItems.filter((i) => i.stockQty <= i.reorderLevel);
  const restReviews = state.reviews.filter((r) => r.restaurantId === activeRestaurant.id);
  const staffList = state.staff.filter((s) => s.restaurantId === activeRestaurant.id);
  const restCoupons = state.coupons.filter((c) => !c.restaurantId || c.restaurantId === activeRestaurant.id);

  const pendingOrders = restOrders.filter((o) => ["placed", "confirmed", "preparing"].includes(o.status)).length;
  const completedOrders = restOrders.filter((o) => o.status === "delivered").length;
  const todayRevenue = restOrders.filter((o) => o.status !== "rejected" && o.status !== "cancelled").reduce((s, o) => s + o.total, 0);

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setNewImage(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleAddMenu = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    addMenuItem({
      restaurantId: activeRestaurant.id,
      name: newName.trim(),
      description: newDesc.trim() || "Freshly prepared kitchen specialty.",
      category: newCat,
      price: Number(newPrice) || 199,
      prepMinutes: Number(newPrep) || 15,
      isVeg: newVeg,
      isAvailable: true,
      isEcoFriendly: activeRestaurant.isEcoCertified,
      portionSize: "1 serving",
      calories: 420,
      image: newImage,
      customizations: [],
    });
    setNewName("");
    setNewDesc("");
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 rounded-2xl border-[1.5px] border-[#111014] bg-[#E4F0FF] p-6 shadow-[5px_5px_0_#1B47F5] sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3.5">
          <div className="flex size-12 items-center justify-center rounded-xl border-[1.5px] border-[#111014] bg-[#1B47F5] text-white">
            <ChefHat className="size-6" />
          </div>
          <div>
            <p className="eyebrow text-[#1B47F5]">Kitchen Ops · Command Center</p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#111014]">{activeRestaurant.name}</h1>
            <p className="text-xs font-medium text-[#111014]/70">{activeRestaurant.address}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 rounded-full border border-border px-3.5 py-1.5 text-xs font-semibold">
            <span className={`size-2 rounded-full ${activeRestaurant.isOpen ? "bg-emerald-500" : "bg-red-500"}`} />
            {activeRestaurant.isOpen ? "Accepting Orders" : "Paused"}
            <Switch
              checked={activeRestaurant.isOpen}
              onCheckedChange={(v) => updateRestaurantSettings(activeRestaurant.id, { isOpen: v })}
            />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1.5 overflow-x-auto scrollbar-hide border-b border-border pb-3">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                tab === t.id ? "bg-primary text-white shadow-sm" : "bg-card border border-border hover:bg-muted"
              }`}
            >
              <Icon className="size-3.5" />
              {t.label}
              {t.id === "inventory" && lowStock.length > 0 && (
                <span className="rounded-full bg-red-500 px-1.5 text-[10px] text-white">{lowStock.length}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Total Orders</p><p className="mt-1 text-3xl font-extrabold">{activeRestaurant.totalOrders}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Active Order Value</p><p className="mt-1 text-3xl font-extrabold text-primary">₹{todayRevenue.toLocaleString("en-IN")}</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Monthly Revenue</p><p className="mt-1 text-3xl font-extrabold">₹{(activeRestaurant.monthlyRevenue / 100000).toFixed(1)}L</p></div>
            <div className="rounded-2xl border border-border bg-card p-5"><p className="text-xs text-muted-foreground">Pending / Completed</p><p className="mt-1 text-3xl font-extrabold">{pendingOrders} <span className="text-base text-muted-foreground">/ {completedOrders}</span></p></div>
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8 rounded-2xl border border-border bg-card p-5">
              <h2 className="text-base font-bold mb-4">Weekly Revenue Trend</h2>
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={SALES_SERIES}>
                    <defs>
                      <linearGradient id="restRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1B47F5" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#1B47F5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4F0FF" />
                    <XAxis dataKey="day" fontSize={12} stroke="#111014" />
                    <YAxis fontSize={12} stroke="#111014" />
                    <Tooltip formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`} />
                    <Area type="monotone" dataKey="revenue" stroke="#1B47F5" strokeWidth={2.5} fill="url(#restRev)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
            <div className="lg:col-span-4 rounded-2xl border border-border bg-card p-5 space-y-4">
              <h2 className="text-base font-bold">Kitchen Snapshot</h2>
              <div className="rounded-xl bg-amber-50 p-3.5 dark:bg-amber-950/30">
                <p className="text-[11px] font-bold uppercase text-amber-700">Average Rating</p>
                <p className="mt-1 flex items-center gap-1.5 text-2xl font-extrabold"><Star className="size-5 fill-amber-400 text-amber-400" /> {activeRestaurant.rating}</p>
              </div>
              <div className="rounded-xl bg-muted/60 p-3.5">
                <p className="text-[11px] font-bold uppercase text-muted-foreground">Best-Selling Dish</p>
                <p className="mt-1 text-sm font-bold">{menuItems[0]?.name ?? "Signature Biryani"}</p>
              </div>
              {lowStock.length > 0 && (
                <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950/40 dark:border-red-900 dark:text-red-300">
                  <AlertTriangle className="size-4 shrink-0 mt-0.5" />
                  <span>{lowStock.length} inventory item(s) running low. Check the Inventory tab.</span>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {["all", "placed", "confirmed", "preparing", "ready", "delivered", "rejected"].map((st) => (
              <button
                key={st}
                onClick={() => setOrderFilter(st)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold capitalize ${
                  orderFilter === st ? "bg-primary text-white" : "border border-border bg-card"
                }`}
              >
                {st}
              </button>
            ))}
          </div>
          <div className="space-y-3">
            {filteredOrders.map((order) => (
              <div key={order.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-bold">{order.id}</span>
                      <OrderStatusBadge status={order.status} />
                    </div>
                    <p className="mt-1 text-sm font-semibold">{order.customerName} · <span className="text-xs font-normal text-muted-foreground">{order.customerPhone}</span></p>
                    <p className="mt-1 text-xs text-muted-foreground">{order.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-extrabold">₹{order.total}</p>
                    <p className="text-[11px] uppercase text-muted-foreground">{order.paymentMethod}</p>
                  </div>
                </div>
                <div className="mt-3 flex flex-wrap gap-2 border-t border-border pt-3">
                  {order.status === "placed" && (
                    <>
                      <Button size="sm" onClick={() => updateOrderStatus(order.id, "confirmed")}>Accept Order</Button>
                      <Button size="sm" variant="destructive" onClick={() => updateOrderStatus(order.id, "rejected")}>Reject</Button>
                    </>
                  )}
                  {order.status === "confirmed" && (
                    <Button size="sm" onClick={() => updateOrderStatus(order.id, "preparing")}>Start Preparing</Button>
                  )}
                  {order.status === "preparing" && (
                    <Button size="sm" onClick={() => updateOrderStatus(order.id, "ready")}>Mark Ready for Pickup</Button>
                  )}
                  {order.status === "ready" && (
                    <Button size="sm" variant="outline" onClick={() => updateOrderStatus(order.id, "delivered")}>Mark Completed</Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MENU MANAGEMENT */}
      {tab === "menu" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form onSubmit={handleAddMenu} className="lg:col-span-4 rounded-2xl border border-border bg-card p-5 space-y-3 h-fit">
            <h2 className="text-base font-bold flex items-center gap-1.5"><Plus className="size-4 text-primary" /> Add Food Item</h2>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Dish name" required />
            <div className="grid grid-cols-2 gap-2">
              <Input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Price ₹" required />
              <Input type="number" value={newPrep} onChange={(e) => setNewPrep(e.target.value)} placeholder="Prep min" required />
            </div>
            <Input value={newCat} onChange={(e) => setNewCat(e.target.value)} placeholder="Category (e.g. Biryani)" />
            <textarea value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Short description" rows={2} className="w-full rounded-xl border border-input bg-background p-2.5 text-xs" />
            <div className="flex items-center justify-between text-xs">
              <span>Vegetarian dish</span>
              <Switch checked={newVeg} onCheckedChange={setNewVeg} />
            </div>
            <div className="space-y-1.5">
              <label className="text-[11px] font-semibold text-muted-foreground">Upload Image Preview (Frontend)</label>
              <input type="file" accept="image/*" onChange={handleImageFile} className="w-full text-[11px]" />
              <img src={newImage} alt="Preview" className="h-24 w-full rounded-xl object-cover" />
            </div>
            <Button type="submit" className="w-full">Add to Menu</Button>
          </form>

          <div className="lg:col-span-8 space-y-3">
            {menuItems.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-3.5">
                <div className="flex items-center gap-3 min-w-0">
                  <img src={m.image} alt={m.name} className="size-16 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <VegBadge isVeg={m.isVeg} />
                      <p className="truncate text-sm font-bold">{m.name}</p>
                    </div>
                    <p className="text-xs text-muted-foreground">{m.category} · ₹{m.price} · {m.prepMinutes} min</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5 text-xs">
                    <span className="text-muted-foreground">{m.isAvailable ? "In Stock" : "Off"}</span>
                    <Switch checked={m.isAvailable} onCheckedChange={(v) => updateMenuItem(m.id, { isAvailable: v })} />
                  </div>
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteMenuItem(m.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* INVENTORY */}
      {tab === "inventory" && (
        <div className="rounded-2xl border border-border bg-card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border bg-muted/40 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="p-4">Ingredient / Supply</th>
                <th className="p-4">Category</th>
                <th className="p-4">Stock Level</th>
                <th className="p-4">Status</th>
                <th className="p-4 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border text-xs">
              {invItems.map((item) => {
                const isLow = item.stockQty <= item.reorderLevel;
                return (
                  <tr key={item.id}>
                    <td className="p-4 font-semibold">{item.name}</td>
                    <td className="p-4 text-muted-foreground">{item.category}</td>
                    <td className="p-4 font-bold">{item.stockQty} {item.unit}</td>
                    <td className="p-4">
                      <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${isLow ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"}`}>
                        {isLow ? "Low Stock" : "Healthy"}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={() => restockInventory(item.id, 10)}>
                        + Restock 10 {item.unit}
                      </Button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* ANALYTICS */}
      {tab === "analytics" && (
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold mb-4">Daily Orders vs Cancellations</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={SALES_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.25} />
                  <XAxis dataKey="day" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#1B47F5" radius={[4, 4, 0, 0]} name="Orders" />
                  <Bar dataKey="cancelled" fill="#E63B2E" radius={[4, 4, 0, 0]} name="Cancelled" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h2 className="text-base font-bold mb-4">Popular Dishes Revenue Share</h2>
            <div className="space-y-3">
              {menuItems.slice(0, 5).map((m, i) => (
                <div key={m.id} className="space-y-1">
                  <div className="flex justify-between text-xs font-semibold">
                    <span>{m.name}</span>
                    <span>{m.reviewsCount} orders</span>
                  </div>
                  <div className="h-2 rounded-full bg-muted overflow-hidden">
                    <div className="h-full rounded-full bg-primary" style={{ width: `${Math.max(25, 92 - i * 15)}%` }} />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* COUPONS */}
      {tab === "coupons" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!cpCode.trim()) return;
              addCoupon({
                code: cpCode.toUpperCase(),
                title: cpTitle || `${cpVal}% Restaurant Offer`,
                description: `Save ${cpVal}% at ${activeRestaurant.name}.`,
                discountType: "percent",
                discountValue: Number(cpVal) || 15,
                minOrder: 249,
                maxDiscount: 120,
                validUntil: "2027-06-30",
                scope: "restaurant",
                restaurantId: activeRestaurant.id,
                restaurantName: activeRestaurant.name,
                isActive: true,
              });
              setCpCode("");
              setCpTitle("");
            }}
            className="lg:col-span-4 rounded-2xl border border-border bg-card p-5 space-y-3 h-fit"
          >
            <h2 className="text-base font-bold">Create Restaurant Coupon</h2>
            <Input value={cpCode} onChange={(e) => setCpCode(e.target.value)} placeholder="Code (e.g. DUM20)" className="uppercase" required />
            <Input value={cpTitle} onChange={(e) => setCpTitle(e.target.value)} placeholder="Offer title" />
            <Input type="number" value={cpVal} onChange={(e) => setCpVal(e.target.value)} placeholder="Discount %" />
            <Button type="submit" className="w-full">Launch Coupon</Button>
          </form>
          <div className="lg:col-span-8 space-y-3">
            {restCoupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
                <div>
                  <span className="font-mono text-sm font-bold text-primary">{c.code}</span>
                  <p className="text-xs font-semibold mt-0.5">{c.title}</p>
                  <p className="text-[11px] text-muted-foreground">{c.usageCount} uses · Valid till {c.validUntil}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Switch checked={c.isActive} onCheckedChange={() => toggleCoupon(c.id)} />
                  <Button size="icon" variant="ghost" className="text-destructive" onClick={() => deleteCoupon(c.id)}>
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REVIEWS */}
      {tab === "reviews" && (
        <div className="space-y-4">
          {restReviews.map((rev) => (
            <div key={rev.id} className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-bold">{rev.customerName}</p>
                  <p className="text-xs text-muted-foreground">{rev.dishName} · {rev.createdAt}</p>
                </div>
                <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">★ {rev.rating}</span>
              </div>
              <p className="text-sm">{rev.comment}</p>
              {rev.reply ? (
                <div className="rounded-xl bg-muted/60 p-3 text-xs"><span className="font-bold text-primary">Your Reply:</span> {rev.reply}</div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    value={replyDrafts[rev.id] ?? ""}
                    onChange={(e) => setReplyDrafts((p) => ({ ...p, [rev.id]: e.target.value }))}
                    placeholder="Write a reply to the customer…"
                    className="text-xs"
                  />
                  <Button size="sm" onClick={() => { if (replyDrafts[rev.id]) replyToReview(rev.id, replyDrafts[rev.id]!); }}>Reply</Button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* SETTINGS & STAFF */}
      {tab === "settings" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">Business Settings</h2>
            <div><label className="text-xs font-semibold">Opening Hours</label><Input value={hours} onChange={(e) => setHours(e.target.value)} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className="text-xs font-semibold">Delivery Radius (km)</label><Input value={radius} onChange={(e) => setRadius(e.target.value)} /></div>
              <div><label className="text-xs font-semibold">Min Order (₹)</label><Input value={minOrder} onChange={(e) => setMinOrder(e.target.value)} /></div>
            </div>
            <Button onClick={() => updateRestaurantSettings(activeRestaurant.id, { openingHours: hours, deliveryRadiusKm: Number(radius), minOrder: Number(minOrder) })}>
              Save Settings
            </Button>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold flex items-center gap-1.5"><Users className="size-4 text-primary" /> Staff Management</h2>
            <div className="space-y-2">
              {staffList.map((st) => (
                <div key={st.id} className="flex items-center justify-between rounded-xl border border-border p-3 text-xs">
                  <div><p className="font-bold">{st.name}</p><p className="text-muted-foreground">{st.role} · {st.shift}</p></div>
                  <button
                    onClick={() => toggleStaffStatus(st.id)}
                    className={`rounded-full px-2.5 py-0.5 font-bold ${st.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-muted text-muted-foreground"}`}
                  >
                    {st.status === "active" ? "Active" : "Off Duty"}
                  </button>
                </div>
              ))}
            </div>
            <div className="flex gap-2 pt-2">
              <Input value={staffName} onChange={(e) => setStaffName(e.target.value)} placeholder="Staff name" className="text-xs" />
              <Input value={staffRole} onChange={(e) => setStaffRole(e.target.value)} placeholder="Role" className="w-28 text-xs" />
              <Button size="sm" onClick={() => { if (!staffName.trim()) return; addStaffMember({ restaurantId: activeRestaurant.id, name: staffName, role: staffRole, shift: "Morning", phone: "+91 98000 11223", status: "active" }); setStaffName(""); }}>Add</Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

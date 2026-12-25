import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  Award,
  CalendarDays,
  Check,
  Copy,
  Heart,
  HelpCircle,
  LayoutDashboard,
  Leaf,
  MapPin,
  Package,
  Plus,
  RotateCcw,
  Scale,
  ShoppingBag,
  Sparkles,
  Trash2,
  UserRound,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";
import { OrderStatusBadge, VegBadge } from "@/components/common/status-badge";
import { REWARD_CATALOG } from "@/data/mock-data";

export const Route = createFileRoute("/customer")({
  component: CustomerPortalPage,
});

type CustomerTab =
  | "overview"
  | "orders"
  | "favorites"
  | "planner"
  | "group"
  | "compare"
  | "sustainability"
  | "rewards"
  | "profile";

const TABS: { id: CustomerTab; label: string; icon: typeof LayoutDashboard }[] = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "orders", label: "My Orders", icon: Package },
  { id: "favorites", label: "Favorites", icon: Heart },
  { id: "planner", label: "Meal Planner", icon: CalendarDays },
  { id: "group", label: "Group Order", icon: Users },
  { id: "compare", label: "Compare", icon: Scale },
  { id: "sustainability", label: "Eco Impact", icon: Leaf },
  { id: "rewards", label: "Rewards", icon: Award },
  { id: "profile", label: "Profile", icon: UserRound },
];

const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

function CustomerPortalPage() {
  const {
    state,
    currentUser,
    loyaltyTier,
    addToCart,
    reorder,
    toggleFavoriteDish,
    toggleCompareDish,
    clearCompare,
    redeemReward,
    addMealPlanEntry,
    removeMealPlanEntry,
    createGroupOrder,
    addGroupParticipant,
    addItemToGroupParticipant,
    updateProfile,
    addAddress,
    removeAddress,
  } = useFoodRush();

  const [tab, setTab] = useState<CustomerTab>("overview");
  const [planDay, setPlanDay] = useState("Monday");
  const [planSlot, setPlanSlot] = useState<"Breakfast" | "Lunch" | "Dinner">("Lunch");
  const [planDishId, setPlanDishId] = useState(state.menuItems[0]?.id ?? "");

  const [groupName, setGroupName] = useState("");
  const [groupRestId, setGroupRestId] = useState(state.restaurants[0]?.id ?? "rest-1");
  const [newParticipant, setNewParticipant] = useState("");
  const [activeGroupId, setActiveGroupId] = useState(state.groupOrders[0]?.id ?? "");
  const [copiedInvite, setCopiedInvite] = useState(false);

  const [profileName, setProfileName] = useState(currentUser?.name ?? "");
  const [profilePhone, setProfilePhone] = useState(currentUser?.phone ?? "");
  const [addrLabel, setAddrLabel] = useState("Gym");
  const [addrLine, setAddrLine] = useState("");

  const myOrders = state.orders.filter((o) => !currentUser || o.customerId === currentUser.id);
  const activeOrder = myOrders.find((o) => !["delivered", "rejected", "cancelled"].includes(o.status));
  const favDishes = state.menuItems.filter((m) => state.favorites.includes(m.id));
  const comparedDishes = state.menuItems.filter((m) => state.compareIds.includes(m.id));

  // Simulated smart recommendation engine
  const recommended = useMemo(() => {
    const favCuisines = currentUser?.favoriteCuisines ?? ["Biryani", "South Indian"];
    return [...state.menuItems]
      .filter((m) => m.isAvailable)
      .sort((a, b) => {
        const aBoost = favCuisines.includes(a.category) ? 1 : 0;
        const bBoost = favCuisines.includes(b.category) ? 1 : 0;
        return bBoost + b.rating - (aBoost + a.rating);
      })
      .slice(0, 4);
  }, [state.menuItems, currentUser]);

  const weeklyBudget = state.mealPlan.reduce((s, m) => s + m.price, 0);
  const ecoOrdersCount = myOrders.filter((o) => o.isEcoPacked).length;
  const activeGroup = state.groupOrders.find((g) => g.id === activeGroupId) ?? state.groupOrders[0];

  return (
    <div className="bg-[#FFF4F1] min-h-screen pb-16">
      <div className="border-b-[1.5px] border-[#111014] bg-[#FF8A7A] px-4 py-8 sm:px-6 text-[#111014]">
        <div className="mx-auto max-w-7xl flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="eyebrow text-[#111014]/75">Customer Hub · Playful Dining</p>
            <h1 className="font-display text-4xl sm:text-5xl font-extrabold tracking-tight mt-1">
              Hey {(currentUser?.name ?? "Foodie").split(" ")[0]},{" "}
              <span className="font-serif-editorial italic font-normal">what’s good?</span>
            </h1>
            <p className="text-xs font-semibold mt-1.5 flex items-center gap-1">
              <MapPin className="size-3.5" /> {state.activeCity} · {loyaltyTier} Member
            </p>
          </div>
          <Button asChild className="rounded-full border-[1.5px] border-[#111014] bg-[#FDE067] text-[#111014] hover:bg-white font-bold">
            <Link to="/explore">Order Food</Link>
          </Button>
        </div>
      </div>
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">

      {/* Tab Navigation */}
      <div className="mb-6 flex gap-1.5 overflow-x-auto scrollbar-hide border-b border-border pb-3">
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
              {t.id === "compare" && state.compareIds.length > 0 && (
                <span className="rounded-full bg-white/25 px-1.5 text-[10px]">{state.compareIds.length}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {tab === "overview" && (
        <div className="space-y-6">
          {activeOrder && (
            <div className="flex flex-col justify-between gap-4 rounded-2xl border-[1.5px] border-[#111014] bg-[#1B47F5] p-6 text-white shadow-[5px_5px_0_#111014] sm:flex-row sm:items-center">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/25 px-2.5 py-0.5 text-[10px] font-bold text-emerald-300">
                  <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" /> ACTIVE ORDER · {activeOrder.id}
                </span>
                <h2 className="mt-2 text-lg font-bold">{activeOrder.restaurantName}</h2>
                <p className="text-xs text-white/70">Status: {activeOrder.status.replace(/_/g, " ")} · ETA ~{activeOrder.etaMinutes} min</p>
              </div>
              <Button asChild className="rounded-full bg-primary hover:bg-primary/90">
                <Link to="/orders/$id" params={{ id: activeOrder.id }}>Track Live</Link>
              </Button>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">Total Orders</p>
              <p className="mt-1 text-3xl font-extrabold">{currentUser?.totalOrders ?? myOrders.length}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">RushPoints Balance</p>
              <p className="mt-1 text-3xl font-extrabold text-primary">{currentUser?.loyaltyPoints ?? 0}</p>
              <p className="text-[11px] font-semibold text-amber-600">{loyaltyTier} Tier</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">Saved Favorites</p>
              <p className="mt-1 text-3xl font-extrabold">{favDishes.length}</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5">
              <p className="text-xs text-muted-foreground">Eco-Packed Orders</p>
              <p className="mt-1 text-3xl font-extrabold text-emerald-600">{ecoOrdersCount}</p>
              <p className="text-[11px] text-muted-foreground">Illustrative badge count</p>
            </div>
          </div>

          {/* Smart Recommendation Engine */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="flex items-center gap-2 text-lg font-extrabold">
                <Sparkles className="size-4.5 text-primary" /> Recommended For You
              </h2>
              <span className="text-[11px] text-muted-foreground">Simulated based on favorite cuisines & ratings</span>
            </div>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {recommended.map((dish) => (
                <div key={dish.id} className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
                  <img src={dish.image} alt={dish.name} className="h-32 w-full object-cover" />
                  <div className="p-3 space-y-2">
                    <div className="flex items-center gap-1.5">
                      <VegBadge isVeg={dish.isVeg} />
                      <p className="truncate text-xs font-bold">{dish.name}</p>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-extrabold">₹{dish.price}</span>
                      <Button size="sm" className="h-7 text-xs gap-1" onClick={() => addToCart(dish)}>
                        <ShoppingBag className="size-3" /> Add
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === "orders" && (
        <div className="space-y-3">
          {myOrders.map((o) => (
            <div key={o.id} className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-sm">{o.restaurantName}</p>
                  <span className="font-mono text-xs text-muted-foreground">{o.id}</span>
                  <OrderStatusBadge status={o.status} />
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{o.items.map((i) => `${i.name} ×${i.quantity}`).join(", ")} · ₹{o.total}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => reorder(o)} className="gap-1 text-xs"><RotateCcw className="size-3" /> Reorder</Button>
                <Button asChild size="sm" className="text-xs"><Link to="/orders/$id" params={{ id: o.id }}>Track</Link></Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* FAVORITES */}
      {tab === "favorites" && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {favDishes.length === 0 ? (
            <p className="col-span-full text-sm text-muted-foreground py-12 text-center">No favorite dishes yet. Tap the heart icon on any dish!</p>
          ) : (
            favDishes.map((dish) => (
              <div key={dish.id} className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
                <img src={dish.image} alt={dish.name} className="h-36 w-full object-cover" />
                <div className="p-3 space-y-2">
                  <div className="flex items-center gap-1.5">
                    <VegBadge isVeg={dish.isVeg} />
                    <p className="truncate text-sm font-bold">{dish.name}</p>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold">₹{dish.price}</span>
                    <div className="flex gap-1">
                      <Button size="sm" variant="ghost" onClick={() => toggleFavoriteDish(dish.id)} className="text-red-500 px-2"><Trash2 className="size-3.5" /></Button>
                      <Button size="sm" onClick={() => addToCart(dish)} className="h-8 text-xs">Add</Button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SMART MEAL PLANNER */}
      {tab === "planner" && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5">
            <div>
              <h2 className="text-lg font-extrabold">Smart Weekly Meal Planner</h2>
              <p className="text-xs text-muted-foreground">Plan breakfast, lunch & dinner and estimate your weekly food budget.</p>
            </div>
            <div className="rounded-xl bg-primary/10 px-4 py-2 text-right">
              <p className="text-[11px] font-semibold text-primary">Estimated Weekly Budget</p>
              <p className="text-xl font-extrabold text-primary">₹{weeklyBudget}</p>
            </div>
          </div>

          <div className="grid gap-3 rounded-2xl border border-dashed border-primary/40 bg-card p-4 sm:grid-cols-4">
            <select value={planDay} onChange={(e) => setPlanDay(e.target.value)} className="rounded-xl border border-input bg-background px-3 py-2 text-xs">
              {DAYS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
            <select value={planSlot} onChange={(e) => setPlanSlot(e.target.value as typeof planSlot)} className="rounded-xl border border-input bg-background px-3 py-2 text-xs">
              <option>Breakfast</option><option>Lunch</option><option>Dinner</option>
            </select>
            <select value={planDishId} onChange={(e) => setPlanDishId(e.target.value)} className="rounded-xl border border-input bg-background px-3 py-2 text-xs">
              {state.menuItems.slice(0, 30).map((m) => <option key={m.id} value={m.id}>{m.name} (₹{m.price})</option>)}
            </select>
            <Button
              size="sm"
              onClick={() => {
                const dish = state.menuItems.find((m) => m.id === planDishId);
                const rest = state.restaurants.find((r) => r.id === dish?.restaurantId);
                if (!dish) return;
                addMealPlanEntry({ day: planDay, slot: planSlot, menuItemId: dish.id, itemName: dish.name, restaurantName: rest?.name ?? "FoodRush", price: dish.price, isVeg: dish.isVeg });
              }}
              className="gap-1"
            >
              <Plus className="size-3.5" /> Add to Plan
            </Button>
          </div>

          <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
            {state.mealPlan.map((entry) => (
              <div key={entry.id} className="flex items-center justify-between rounded-2xl border border-border bg-card p-4">
                <div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] font-bold">{entry.day} · {entry.slot}</span>
                  <div className="mt-1.5 flex items-center gap-1.5">
                    <VegBadge isVeg={entry.isVeg} />
                    <p className="text-sm font-bold">{entry.itemName}</p>
                  </div>
                  <p className="text-xs text-muted-foreground">{entry.restaurantName} · ₹{entry.price}</p>
                </div>
                <button onClick={() => removeMealPlanEntry(entry.id)} className="text-muted-foreground hover:text-destructive p-1">
                  <Trash2 className="size-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GROUP ORDERING */}
      {tab === "group" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
              <h2 className="text-base font-bold">Create a Group Order</h2>
              <Input value={groupName} onChange={(e) => setGroupName(e.target.value)} placeholder="e.g. Friday Office Lunch" />
              <select value={groupRestId} onChange={(e) => setGroupRestId(e.target.value)} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-xs">
                {state.restaurants.slice(0, 10).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select>
              <Button
                className="w-full"
                onClick={() => {
                  const grp = createGroupOrder(groupName, groupRestId);
                  setActiveGroupId(grp.id);
                  setGroupName("");
                }}
              >
                Start Group Room
              </Button>
            </div>
            <div className="space-y-2">
              {state.groupOrders.map((g) => (
                <button
                  key={g.id}
                  onClick={() => setActiveGroupId(g.id)}
                  className={`w-full rounded-xl border p-3.5 text-left ${activeGroup?.id === g.id ? "border-primary bg-primary/5" : "border-border bg-card"}`}
                >
                  <p className="text-sm font-bold">{g.name}</p>
                  <p className="text-xs text-muted-foreground">{g.restaurantName} · {g.participants.length} participants</p>
                </button>
              ))}
            </div>
          </div>

          {activeGroup && (
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border pb-3">
                <div>
                  <h3 className="text-lg font-extrabold">{activeGroup.name}</h3>
                  <p className="text-xs text-muted-foreground">{activeGroup.restaurantName}</p>
                </div>
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(`https://foodrush.demo/group/${activeGroup.inviteCode}`).catch(() => {});
                    setCopiedInvite(true);
                    toast.success("Demo invite link copied!");
                    setTimeout(() => setCopiedInvite(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1.5 text-xs font-bold text-primary"
                >
                  {copiedInvite ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                  {activeGroup.inviteCode}
                </button>
              </div>

              <div className="flex gap-2">
                <Input value={newParticipant} onChange={(e) => setNewParticipant(e.target.value)} placeholder="Add participant name…" className="text-xs" />
                <Button size="sm" onClick={() => { addGroupParticipant(activeGroup.id, newParticipant); setNewParticipant(""); }}>Add</Button>
              </div>

              <div className="space-y-3">
                {activeGroup.participants.map((p) => {
                  const sub = p.items.reduce((s, i) => s + i.price * i.qty, 0);
                  return (
                    <div key={p.id} className="rounded-xl border border-border p-3.5 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold">{p.name}</span>
                        <span className="text-xs font-bold text-primary">₹{sub}</span>
                      </div>
                      <p className="text-xs text-muted-foreground">
                        {p.items.length ? p.items.map((i) => `${i.name} ×${i.qty}`).join(", ") : "No items added yet"}
                      </p>
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-[11px]"
                        onClick={() => {
                          const sample = state.menuItems.find((m) => m.restaurantId === activeGroup.restaurantId) ?? state.menuItems[0]!;
                          addItemToGroupParticipant(activeGroup.id, p.id, sample);
                        }}
                      >
                        + Add Dish
                      </Button>
                    </div>
                  );
                })}
              </div>

              <div className="flex items-center justify-between border-t border-border pt-3 text-base font-extrabold">
                <span>Combined Group Total</span>
                <span>
                  ₹{activeGroup.participants.reduce((s, p) => s + p.items.reduce((ps, i) => ps + i.price * i.qty, 0), 0)}
                </span>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FOOD COMPARISON */}
      {tab === "compare" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-extrabold">Compare Dishes Side-by-Side</h2>
            {comparedDishes.length > 0 && <Button variant="outline" size="sm" onClick={clearCompare}>Clear All</Button>}
          </div>
          {comparedDishes.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border py-16 text-center space-y-3">
              <Scale className="mx-auto size-10 text-muted-foreground/40" />
              <p className="text-sm font-semibold">No dishes selected yet</p>
              <p className="text-xs text-muted-foreground">Click the scale icon on up to 3 dishes in Explore Food to compare them.</p>
              <Button asChild size="sm"><Link to="/explore">Browse Dishes</Link></Button>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-3">
              {comparedDishes.map((d) => {
                const rest = state.restaurants.find((r) => r.id === d.restaurantId);
                return (
                  <div key={d.id} className="rounded-2xl border border-border bg-card overflow-hidden shadow-sm">
                    <img src={d.image} alt={d.name} className="h-40 w-full object-cover" />
                    <div className="p-4 space-y-2 text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-sm">{d.name}</span>
                        <button onClick={() => toggleCompareDish(d.id)} className="text-muted-foreground hover:text-destructive">✕</button>
                      </div>
                      <div className="flex justify-between border-t border-border pt-2"><span className="text-muted-foreground">Restaurant</span><span className="font-semibold">{rest?.name}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Price</span><span className="font-bold text-primary">₹{d.price}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Rating</span><span className="font-semibold">★ {d.rating}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Portion</span><span>{d.portionSize}</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Prep Time</span><span>{d.prepMinutes} min</span></div>
                      <div className="flex justify-between"><span className="text-muted-foreground">Calories</span><span>{d.calories} kcal</span></div>
                      <Button size="sm" className="w-full mt-2" onClick={() => addToCart(d)}>Add to Cart</Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUSTAINABILITY */}
      {tab === "sustainability" && (
        <div className="space-y-5">
          <div className="rounded-3xl bg-gradient-to-br from-emerald-900 to-teal-800 p-7 text-white">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-emerald-200">
              <Leaf className="size-3.5" /> Illustrative Environmental Impact
            </span>
            <h2 className="mt-3 text-3xl font-extrabold">Your Green Dining Footprint</h2>
            <p className="mt-1 text-sm text-white/75">Values below are illustrative estimates based on your eco-certified orders.</p>
            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-white/10 p-4"><p className="text-3xl font-extrabold">{ecoOrdersCount * 140}g</p><p className="text-xs text-white/75">Est. plastic avoided</p></div>
              <div className="rounded-2xl bg-white/10 p-4"><p className="text-3xl font-extrabold">{ecoOrdersCount}</p><p className="text-xs text-white/75">Eco-certified meals</p></div>
              <div className="rounded-2xl bg-white/10 p-4"><p className="text-3xl font-extrabold">{(ecoOrdersCount * 0.42).toFixed(1)} kg</p><p className="text-xs text-white/75">Est. CO₂ saved</p></div>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {["Plastic-Free Pioneer", "Green Kitchen Supporter", "Low-Carbon Foodie"].map((badge) => (
              <div key={badge} className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 dark:bg-emerald-950/30 dark:border-emerald-800">
                <Leaf className="size-6 text-emerald-600 mb-2" />
                <p className="text-sm font-bold">{badge}</p>
                <p className="text-xs text-muted-foreground mt-0.5">Illustrative achievement unlocked</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REWARDS */}
      {tab === "rewards" && (
        <div className="space-y-6">
          <div className="rounded-3xl bg-gradient-to-r from-navy-deep to-amber-950 p-7 text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-amber-300">{loyaltyTier} Tier Member</p>
              <h2 className="mt-1 text-4xl font-extrabold">{currentUser?.loyaltyPoints ?? 0} RushPoints</h2>
              <p className="text-xs text-white/70 mt-1">Earn points on every order & eco-friendly packaging bonus.</p>
            </div>
            <Award className="size-16 text-amber-400/80" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {REWARD_CATALOG.map((rw) => (
              <div key={rw.id} className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5">
                <div>
                  <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold text-primary">{rw.badge}</span>
                  <h3 className="mt-2.5 text-base font-extrabold">{rw.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground">{rw.description}</p>
                </div>
                <Button size="sm" className="mt-4 w-full" onClick={() => redeemReward(rw)}>
                  Redeem · {rw.pointsCost} pts
                </Button>
              </div>
            ))}
          </div>
          <div className="rounded-2xl border border-border bg-card p-5">
            <h3 className="text-sm font-bold mb-3">Reward History</h3>
            <div className="divide-y divide-border">
              {state.loyaltyHistory.map((tx) => (
                <div key={tx.id} className="flex items-center justify-between py-2.5 text-xs">
                  <div>
                    <p className="font-semibold">{tx.title}</p>
                    <p className="text-muted-foreground">{tx.date}</p>
                  </div>
                  <span className={`font-extrabold ${tx.type === "earned" ? "text-emerald-600" : "text-primary"}`}>
                    {tx.type === "earned" ? `+${tx.points}` : tx.points} pts
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PROFILE */}
      {tab === "profile" && (
        <div className="grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <h2 className="text-base font-bold">Profile Settings</h2>
            <Input value={profileName} onChange={(e) => setProfileName(e.target.value)} placeholder="Full name" />
            <Input value={profilePhone} onChange={(e) => setProfilePhone(e.target.value)} placeholder="Phone number" />
            <Button onClick={() => updateProfile({ name: profileName, phone: profilePhone })}>Save Profile</Button>
            <div className="border-t border-border pt-3 text-xs text-muted-foreground flex items-center gap-2">
              <HelpCircle className="size-4 text-primary" /> Need help? Demo support responds in-app via RushBot.
            </div>
          </div>

          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">Saved Addresses</h2>
            {(currentUser?.addresses ?? []).map((a) => (
              <div key={a.id} className="flex items-start justify-between rounded-xl border border-border p-3 text-xs">
                <div>
                  <p className="font-bold text-primary">{a.label}</p>
                  <p>{a.line1}, {a.area}</p>
                </div>
                <button onClick={() => removeAddress(a.id)} className="text-muted-foreground hover:text-destructive"><Trash2 className="size-3.5" /></button>
              </div>
            ))}
            <div className="flex gap-2 pt-2">
              <Input value={addrLabel} onChange={(e) => setAddrLabel(e.target.value)} placeholder="Label" className="w-24 text-xs" />
              <Input value={addrLine} onChange={(e) => setAddrLine(e.target.value)} placeholder="Street address" className="flex-1 text-xs" />
              <Button size="sm" onClick={() => { if (!addrLine.trim()) return; addAddress({ label: addrLabel, line1: addrLine, area: "Central", city: state.activeCity, pincode: "560001" }); setAddrLine(""); }}>Add</Button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

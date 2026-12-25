import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowLeft,
  Clock,
  Heart,
  Leaf,
  MapPin,
  Phone,
  Plus,
  Scale,
  ShoppingBag,
  Star,
  Truck,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useFoodRush } from "@/context/foodrush-store";
import { VegBadge } from "@/components/common/status-badge";
import type { FoodCustomization, MenuItem } from "@/types/foodrush";

export const Route = createFileRoute("/restaurants/$id")({
  component: RestaurantDetailPage,
});

function RestaurantDetailPage() {
  const { id } = Route.useParams();
  const {
    state,
    currentUser,
    addToCart,
    toggleFavoriteDish,
    toggleFavoriteRestaurant,
    toggleCompareDish,
    addReview,
  } = useFoodRush();

  const restaurant = state.restaurants.find((r) => r.id === id) ?? state.restaurants[0]!;
  const items = useMemo(
    () => state.menuItems.filter((m) => m.restaurantId === restaurant.id),
    [state.menuItems, restaurant.id],
  );
  const categories = useMemo(() => ["All", ...Array.from(new Set(items.map((i) => i.category)))], [items]);
  const restReviews = state.reviews.filter((r) => r.restaurantId === restaurant.id);

  const [tab, setTab] = useState<"menu" | "reviews" | "info">("menu");
  const [catFilter, setCatFilter] = useState("All");
  const [vegOnly, setVegOnly] = useState(false);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);
  const [selectedCustoms, setSelectedCustoms] = useState<FoodCustomization[]>([]);
  const [qty, setQty] = useState(1);

  const [revRating, setRevRating] = useState(5);
  const [revComment, setRevComment] = useState("");

  const filteredItems = items.filter((i) => {
    const mC = catFilter === "All" || i.category === catFilter;
    const mV = !vegOnly || i.isVeg;
    return mC && mV;
  });

  const openCustomize = (dish: MenuItem) => {
    setSelectedDish(dish);
    setSelectedCustoms([]);
    setQty(1);
  };

  const toggleCustom = (c: FoodCustomization) => {
    setSelectedCustoms((prev) =>
      prev.some((x) => x.id === c.id) ? prev.filter((x) => x.id !== c.id) : [...prev, c],
    );
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revComment.trim()) return;
    addReview({
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      customerName: currentUser?.name ?? "Guest Foodie",
      rating: revRating,
      comment: revComment.trim(),
    });
    setRevComment("");
  };

  const isRestFav = state.favoriteRestaurants.includes(restaurant.id);

  return (
    <div className="pb-16">
      {/* Banner */}
      <div className="relative h-64 sm:h-80 overflow-hidden bg-navy-deep">
        <img src={restaurant.bannerImage} alt={restaurant.name} className="h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/45 to-transparent" />
        <div className="absolute left-4 top-4 sm:left-6">
          <Button asChild size="sm" variant="secondary" className="rounded-full bg-white/90 text-slate-900">
            <Link to="/restaurants"><ArrowLeft className="mr-1.5 size-4" /> Back</Link>
          </Button>
        </div>
        <button
          onClick={() => toggleFavoriteRestaurant(restaurant.id)}
          className="absolute right-4 top-4 flex size-10 items-center justify-center rounded-full bg-white/90 text-slate-800 shadow-md hover:text-red-500 sm:right-6"
          aria-label="Favorite restaurant"
        >
          <Heart className={`size-5 ${isRestFav ? "fill-red-500 text-red-500" : ""}`} />
        </button>

        <div className="absolute inset-x-0 bottom-0 mx-auto flex max-w-7xl flex-col gap-3 px-4 pb-6 text-white sm:flex-row sm:items-end sm:justify-between sm:px-6">
          <div className="flex items-end gap-4">
            <div
              className="flex size-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-xl ring-2 ring-white/30"
              style={{ backgroundColor: restaurant.logoColor }}
            >
              {restaurant.logoText}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${restaurant.isOpen ? "bg-emerald-500 text-white" : "bg-red-500 text-white"}`}>
                  {restaurant.isOpen ? "Open Now" : "Closed"}
                </span>
                {restaurant.isEcoCertified && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/25 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
                    <Leaf className="size-3" /> Eco-Certified
                  </span>
                )}
              </div>
              <h1 className="mt-1 text-2xl font-extrabold sm:text-4xl">{restaurant.name}</h1>
              <p className="text-xs text-white/80 sm:text-sm">
                {restaurant.cuisine} · {restaurant.secondaryCuisines.join(", ")} · {restaurant.address}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3 text-xs">
            <div className="rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm">
              <p className="flex items-center gap-1 font-bold text-amber-300"><Star className="size-3.5 fill-amber-300" /> {restaurant.rating}</p>
              <p className="text-white/70">{restaurant.reviewsCount} reviews</p>
            </div>
            <div className="rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm">
              <p className="flex items-center gap-1 font-bold"><Clock className="size-3.5 text-orange-300" /> {restaurant.deliveryMinutes} min</p>
              <p className="text-white/70">Delivery ETA</p>
            </div>
            <div className="rounded-xl bg-white/15 px-3 py-2 backdrop-blur-sm">
              <p className="flex items-center gap-1 font-bold"><Truck className="size-3.5 text-orange-300" /> ₹{restaurant.deliveryFee}</p>
              <p className="text-white/70">Min ₹{restaurant.minOrder}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mx-auto max-w-7xl px-4 pt-6 sm:px-6 space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-3 gap-4 flex-wrap">
          <div className="flex gap-2">
            {(["menu", "reviews", "info"] as const).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold capitalize transition-colors ${
                  tab === t ? "bg-primary text-white" : "bg-muted hover:bg-muted/80"
                }`}
              >
                {t === "reviews" ? `Reviews (${restReviews.length})` : t}
              </button>
            ))}
          </div>
          {tab === "menu" && (
            <button
              onClick={() => setVegOnly((v) => !v)}
              className={`rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                vegOnly ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground"
              }`}
            >
              Veg Only
            </button>
          )}
        </div>

        {tab === "menu" && (
          <div className="space-y-5">
            <div className="flex gap-2 overflow-x-auto scrollbar-hide">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCatFilter(cat)}
                  className={`shrink-0 rounded-full px-3.5 py-1 text-xs font-semibold ${
                    catFilter === cat ? "bg-navy-deep text-white dark:bg-primary" : "border border-border bg-card"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-2">
              {filteredItems.map((dish) => {
                const isFav = state.favorites.includes(dish.id);
                return (
                  <div key={dish.id} className="flex gap-4 rounded-2xl border border-border bg-card p-3.5 shadow-sm hover:border-primary/30 transition-all">
                    <div className="relative size-28 shrink-0 overflow-hidden rounded-xl">
                      <img src={dish.image} alt={dish.name} className="h-full w-full object-cover" />
                      {dish.isEcoFriendly && (
                        <span className="absolute bottom-1 left-1 rounded bg-emerald-600/90 px-1.5 py-0.5 text-[9px] font-bold text-white">ECO</span>
                      )}
                    </div>
                    <div className="flex min-w-0 flex-1 flex-col">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <VegBadge isVeg={dish.isVeg} />
                          <h3 className="truncate text-sm font-bold">{dish.name}</h3>
                        </div>
                        <div className="flex items-center gap-1">
                          <button onClick={() => toggleCompareDish(dish.id)} className="text-muted-foreground hover:text-primary p-1" title="Compare">
                            <Scale className="size-3.5" />
                          </button>
                          <button onClick={() => toggleFavoriteDish(dish.id)} className="text-muted-foreground hover:text-red-500 p-1" aria-label="Favorite">
                            <Heart className={`size-3.5 ${isFav ? "fill-red-500 text-red-500" : ""}`} />
                          </button>
                        </div>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{dish.description}</p>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        ★ {dish.rating} · {dish.prepMinutes} min · {dish.portionSize} · {dish.calories} kcal
                      </p>
                      <div className="mt-auto flex items-center justify-between pt-2">
                        <div>
                          <span className="text-base font-extrabold">₹{dish.price}</span>
                          {dish.originalPrice && (
                            <span className="ml-1.5 text-xs text-muted-foreground line-through">₹{dish.originalPrice}</span>
                          )}
                        </div>
                        {dish.isAvailable ? (
                          <div className="flex gap-1.5">
                            {dish.customizations.length > 0 && (
                              <Button size="sm" variant="outline" className="h-8 text-xs" onClick={() => openCustomize(dish)}>
                                Customize
                              </Button>
                            )}
                            <Button size="sm" className="h-8 text-xs gap-1" onClick={() => addToCart(dish)}>
                              <Plus className="size-3.5" /> Add
                            </Button>
                          </div>
                        ) : (
                          <span className="rounded-md bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">Sold Out</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === "reviews" && (
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-3">
              {restReviews.length === 0 ? (
                <p className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
                  No reviews yet. Be the first to review {restaurant.name}!
                </p>
              ) : (
                restReviews.map((rev) => (
                  <div key={rev.id} className="rounded-2xl border border-border bg-card p-4 space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-bold">{rev.customerName}</p>
                        {rev.dishName && <p className="text-[11px] text-primary">{rev.dishName}</p>}
                      </div>
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-700">
                        <Star className="size-3 fill-amber-400 text-amber-400" /> {rev.rating}
                      </span>
                    </div>
                    <p className="text-sm text-foreground/85">{rev.comment}</p>
                    <p className="text-[11px] text-muted-foreground">{rev.createdAt}</p>
                    {rev.reply && (
                      <div className="mt-2 rounded-xl bg-muted/60 p-3 text-xs">
                        <p className="font-bold text-primary">Restaurant Reply:</p>
                        <p className="text-muted-foreground mt-0.5">{rev.reply}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
            <form onSubmit={handleReviewSubmit} className="rounded-2xl border border-border bg-card p-5 space-y-3 h-fit">
              <h3 className="text-base font-bold">Write a Review</h3>
              <select value={revRating} onChange={(e) => setRevRating(Number(e.target.value))} className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm">
                <option value={5}>5 Stars — Loved it</option>
                <option value={4}>4 Stars — Really good</option>
                <option value={3}>3 Stars — Decent</option>
                <option value={2}>2 Stars — Below average</option>
              </select>
              <textarea
                value={revComment}
                onChange={(e) => setRevComment(e.target.value)}
                rows={3}
                placeholder="Share your food experience…"
                className="w-full rounded-xl border border-input bg-background p-3 text-sm"
                required
              />
              <Button type="submit" className="w-full">Submit Review</Button>
            </form>
          </div>
        )}

        {tab === "info" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5">
              <p className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5"><MapPin className="size-3.5 text-primary" /> Address</p>
              <p className="text-sm font-semibold">{restaurant.address}</p>
              <p className="text-xs text-muted-foreground">Delivery radius: {restaurant.deliveryRadiusKm} km</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5">
              <p className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5"><Clock className="size-3.5 text-primary" /> Opening Hours</p>
              <p className="text-sm font-semibold">{restaurant.openingHours}</p>
              <p className="text-xs text-muted-foreground">Open 7 days a week</p>
            </div>
            <div className="rounded-2xl border border-border bg-card p-5 space-y-1.5">
              <p className="text-xs font-bold uppercase text-muted-foreground flex items-center gap-1.5"><Phone className="size-3.5 text-primary" /> Contact</p>
              <p className="text-sm font-semibold">{restaurant.phone}</p>
              <p className="text-xs text-muted-foreground">Owner: {restaurant.ownerName}</p>
            </div>
          </div>
        )}
      </div>

      {/* Customization Modal */}
      {selectedDish && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/55 backdrop-blur-xs" onClick={() => setSelectedDish(null)} />
          <div className="relative z-10 w-full max-w-md overflow-hidden rounded-3xl bg-card shadow-2xl">
            <div className="relative h-44">
              <img src={selectedDish.image} alt={selectedDish.name} className="h-full w-full object-cover" />
              <button
                onClick={() => setSelectedDish(null)}
                className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-800"
              >
                <X className="size-4" />
              </button>
            </div>
            <div className="p-5 space-y-4">
              <div>
                <div className="flex items-center gap-2">
                  <VegBadge isVeg={selectedDish.isVeg} />
                  <h3 className="text-lg font-extrabold">{selectedDish.name}</h3>
                </div>
                <p className="mt-1 text-xs text-muted-foreground">{selectedDish.description}</p>
              </div>
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Customize Add-Ons</p>
                {selectedDish.customizations.map((c) => {
                  const checked = selectedCustoms.some((x) => x.id === c.id);
                  return (
                    <label
                      key={c.id}
                      className={`flex cursor-pointer items-center justify-between rounded-xl border px-3 py-2.5 text-sm transition-colors ${
                        checked ? "border-primary bg-primary/5" : "border-border"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <input type="checkbox" checked={checked} onChange={() => toggleCustom(c)} className="accent-primary" />
                        {c.name}
                      </span>
                      <span className="text-xs font-bold">+₹{c.price}</span>
                    </label>
                  );
                })}
              </div>
              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center gap-3 rounded-xl border border-border px-2 py-1">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="px-2 font-bold">−</button>
                  <span className="text-sm font-bold">{qty}</span>
                  <button onClick={() => setQty((q) => q + 1)} className="px-2 font-bold">+</button>
                </div>
                <Button
                  onClick={() => {
                    addToCart(selectedDish, selectedCustoms, qty);
                    setSelectedDish(null);
                  }}
                  className="gap-2 rounded-xl px-5"
                >
                  <ShoppingBag className="size-4" />
                  Add ₹{(selectedDish.price + selectedCustoms.reduce((s, c) => s + c.price, 0)) * qty}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Heart, Leaf, Scale, Search, ShoppingBag, SlidersHorizontal, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";
import { VegBadge } from "@/components/common/status-badge";
import { Link } from "@tanstack/react-router";

export const Route = createFileRoute("/explore")({
  component: ExplorePage,
});

function ExplorePage() {
  const { state, addToCart, toggleFavoriteDish, toggleCompareDish, clearCompare } = useFoodRush();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState<string>("All");
  const [diet, setDiet] = useState<"all" | "veg" | "nonveg">("all");
  const [maxPrice, setMaxPrice] = useState<number>(600);
  const [minRating, setMinRating] = useState<number>(0);
  const [ecoOnly, setEcoOnly] = useState(false);
  const [sortBy, setSortBy] = useState<"popular" | "price_asc" | "price_desc" | "rating">("popular");

  const categories = useMemo(
    () => ["All", ...Array.from(new Set(state.menuItems.map((m) => m.category)))],
    [state.menuItems],
  );

  const restaurantMap = useMemo(
    () => new Map(state.restaurants.map((r) => [r.id, r])),
    [state.restaurants],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.menuItems.filter((m) => {
      if (!m.isAvailable) return false;
      const restName = restaurantMap.get(m.restaurantId)?.name.toLowerCase() ?? "";
      const matchQ = !q || m.name.toLowerCase().includes(q) || m.description.toLowerCase().includes(q) || restName.includes(q);
      const matchCat = category === "All" || m.category === category;
      const matchDiet = diet === "all" || (diet === "veg" ? m.isVeg : !m.isVeg);
      const matchPrice = m.price <= maxPrice;
      const matchRating = m.rating >= minRating;
      const matchEco = !ecoOnly || m.isEcoFriendly;
      return matchQ && matchCat && matchDiet && matchPrice && matchRating && matchEco;
    });
    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return a.price - b.price;
      if (sortBy === "price_desc") return b.price - a.price;
      if (sortBy === "rating") return b.rating - a.rating;
      return b.reviewsCount - a.reviewsCount;
    });
  }, [state.menuItems, restaurantMap, search, category, diet, maxPrice, minRating, ecoOnly, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Food Discovery</p>
          <h1 className="text-3xl font-extrabold tracking-tight">Explore Dishes</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Filter {state.menuItems.length} curated dishes by diet, price, rating, and sustainability.
          </p>
        </div>
        {state.compareIds.length > 0 && (
          <div className="flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs font-semibold text-primary">
            <Scale className="size-3.5" />
            {state.compareIds.length} selected to compare
            <Link to="/customer" className="underline ml-1">Compare</Link>
            <button onClick={clearCompare} className="ml-1 text-foreground/60 hover:text-destructive">✕</button>
          </div>
        )}
      </div>

      {/* Filters bar */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-sm space-y-4">
        <div className="grid gap-3 md:grid-cols-12">
          <div className="relative md:col-span-5">
            <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search dishes, ingredients, or restaurants…"
              className="pl-10 rounded-xl"
            />
          </div>
          <div className="flex gap-1.5 md:col-span-3">
            {(["all", "veg", "nonveg"] as const).map((d) => (
              <button
                key={d}
                onClick={() => setDiet(d)}
                className={`flex-1 rounded-xl border px-2 py-2 text-xs font-semibold transition-colors ${
                  diet === d ? "border-primary bg-primary text-white" : "border-border hover:bg-muted"
                }`}
              >
                {d === "all" ? "All" : d === "veg" ? "Veg" : "Non-Veg"}
              </button>
            ))}
          </div>
          <select
            value={minRating}
            onChange={(e) => setMinRating(Number(e.target.value))}
            className="rounded-xl border border-input bg-background px-3 py-2 text-xs font-semibold md:col-span-2"
            aria-label="Filter by rating"
          >
            <option value={0}>Any Rating</option>
            <option value={4.5}>4.5★ & up</option>
            <option value={4.7}>4.7★ & up</option>
          </select>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
            className="rounded-xl border border-input bg-background px-3 py-2 text-xs font-semibold md:col-span-2"
            aria-label="Sort dishes"
          >
            <option value="popular">Popular</option>
            <option value="rating">Top Rated</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-border pt-3">
          <div className="flex gap-1.5 overflow-x-auto scrollbar-hide pb-0.5">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                  category === cat ? "bg-navy-deep text-white dark:bg-primary" : "bg-muted text-foreground/80 hover:bg-muted/80"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
          <div className="flex items-center gap-4 text-xs">
            <label className="flex items-center gap-2 font-medium">
              <SlidersHorizontal className="size-3.5 text-primary" />
              Max ₹{maxPrice}
              <input
                type="range"
                min={100}
                max={600}
                step={25}
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                className="w-24 accent-primary"
              />
            </label>
            <button
              onClick={() => setEcoOnly((v) => !v)}
              className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 font-semibold transition-colors ${
                ecoOnly ? "border-emerald-600 bg-emerald-50 text-emerald-700" : "border-border text-muted-foreground"
              }`}
            >
              <Leaf className="size-3" /> Eco-Packed
            </button>
          </div>
        </div>
      </div>

      {/* Results count */}
      <p className="text-xs text-muted-foreground">
        Showing <span className="font-bold text-foreground">{filtered.length}</span> dish(es)
      </p>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-16 text-center">
          <p className="font-semibold">No dishes match your filters</p>
          <Button variant="outline" size="sm" className="mt-3" onClick={() => { setSearch(""); setCategory("All"); setDiet("all"); setMaxPrice(600); setMinRating(0); setEcoOnly(false); }}>
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((dish) => {
            const rest = restaurantMap.get(dish.restaurantId);
            const isFav = state.favorites.includes(dish.id);
            const isCompared = state.compareIds.includes(dish.id);
            return (
              <div key={dish.id} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-lg transition-all">
                <div className="relative h-44 overflow-hidden">
                  <img src={dish.image} alt={dish.name} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute right-2.5 top-2.5 flex flex-col gap-1.5">
                    <button
                      onClick={() => toggleFavoriteDish(dish.id)}
                      className="flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:text-red-500"
                      aria-label="Toggle favorite"
                    >
                      <Heart className={`size-3.5 ${isFav ? "fill-red-500 text-red-500" : ""}`} />
                    </button>
                    <button
                      onClick={() => toggleCompareDish(dish.id)}
                      className={`flex size-8 items-center justify-center rounded-full shadow-sm ${
                        isCompared ? "bg-primary text-white" : "bg-white/90 text-slate-700 hover:text-primary"
                      }`}
                      aria-label="Compare dish"
                      title="Compare dish"
                    >
                      <Scale className="size-3.5" />
                    </button>
                  </div>
                  {dish.isEcoFriendly && (
                    <span className="absolute left-2.5 top-2.5 inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Leaf className="size-2.5" /> Eco
                    </span>
                  )}
                </div>
                <div className="flex flex-1 flex-col p-3.5">
                  <div className="flex items-center gap-1.5">
                    <VegBadge isVeg={dish.isVeg} />
                    <h3 className="truncate text-sm font-bold">{dish.name}</h3>
                  </div>
                  {rest && (
                    <Link to="/restaurants/$id" params={{ id: rest.id }} className="mt-0.5 text-[11px] font-medium text-primary hover:underline truncate">
                      {rest.name}
                    </Link>
                  )}
                  <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{dish.description}</p>
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-0.5 font-semibold text-foreground"><Star className="size-3 fill-amber-400 text-amber-400" /> {dish.rating}</span>
                    <span>·</span>
                    <span>{dish.prepMinutes} min</span>
                    <span>·</span>
                    <span>{dish.calories} kcal</span>
                  </div>
                  <div className="mt-auto flex items-center justify-between pt-3">
                    <span className="text-base font-extrabold">₹{dish.price}</span>
                    <Button size="sm" onClick={() => addToCart(dish)} className="h-8 rounded-lg gap-1 text-xs">
                      <ShoppingBag className="size-3.5" /> Add
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Clock, Heart, Leaf, Search, Star, Truck } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";

export const Route = createFileRoute("/restaurants")({
  component: RestaurantsDirectoryPage,
});

function RestaurantsDirectoryPage() {
  const { state, toggleFavoriteRestaurant } = useFoodRush();
  const [search, setSearch] = useState("");
  const [cuisine, setCuisine] = useState("All");
  const [sort, setSort] = useState<"rating" | "time" | "price">("rating");

  const cuisines = useMemo(
    () => ["All", ...Array.from(new Set(state.restaurants.filter((r) => r.approvalStatus === "approved").map((r) => r.cuisine)))],
    [state.restaurants],
  );

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = state.restaurants.filter((r) => {
      if (r.approvalStatus !== "approved") return false;
      const mQ = !q || r.name.toLowerCase().includes(q) || r.cuisine.toLowerCase().includes(q) || r.address.toLowerCase().includes(q);
      const mC = cuisine === "All" || r.cuisine === cuisine;
      return mQ && mC;
    });
    return [...list].sort((a, b) => {
      if (sort === "time") return a.deliveryMinutes - b.deliveryMinutes;
      if (sort === "price") return a.priceForTwo - b.priceForTwo;
      return b.rating - a.rating;
    });
  }, [state.restaurants, search, cuisine, sort]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-primary">Local Kitchens</p>
        <h1 className="text-3xl font-extrabold tracking-tight">All Restaurants in {state.activeCity}</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Discover top-rated restaurants, eco-certified kitchens, and speedy neighborhood favorites.
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search restaurants or areas…"
            className="pl-10 rounded-xl"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as typeof sort)}
          className="rounded-xl border border-input bg-card px-3 py-2 text-xs font-semibold w-fit"
        >
          <option value="rating">Top Rated</option>
          <option value="time">Fastest Delivery</option>
          <option value="price">Price for Two (Low → High)</option>
        </select>
      </div>

      <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1">
        {cuisines.map((c) => (
          <button
            key={c}
            onClick={() => setCuisine(c)}
            className={`shrink-0 rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              cuisine === c ? "bg-primary text-white shadow-sm" : "bg-card border border-border hover:bg-muted"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {visible.map((r) => {
          const isFav = state.favoriteRestaurants.includes(r.id);
          return (
            <div key={r.id} className="group relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:-translate-y-1 hover:shadow-xl transition-all">
              <button
                onClick={() => toggleFavoriteRestaurant(r.id)}
                className="absolute right-3 top-3 z-10 flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:text-red-500"
                aria-label="Favorite restaurant"
              >
                <Heart className={`size-4 ${isFav ? "fill-red-500 text-red-500" : ""}`} />
              </button>
              <Link to="/restaurants/$id" params={{ id: r.id }}>
                <div className="relative h-48 overflow-hidden">
                  <img src={r.bannerImage} alt={r.name} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-slate-900">
                      <Star className="size-3 fill-amber-400 text-amber-400" /> {r.rating}
                    </span>
                    {r.isEcoCertified && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                        <Leaf className="size-2.5" /> Eco
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold group-hover:text-primary transition-colors">{r.name}</h3>
                      <p className="text-xs text-muted-foreground">{r.cuisine} · {r.address}</p>
                    </div>
                  </div>
                  <p className="mt-2 line-clamp-2 text-xs text-muted-foreground leading-relaxed">{r.description}</p>
                  <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Clock className="size-3.5 text-primary" /> {r.deliveryMinutes} min</span>
                    <span className="flex items-center gap-1"><Truck className="size-3.5 text-primary" /> ₹{r.deliveryFee}</span>
                    <span className="font-semibold text-foreground">₹{r.priceForTwo} for two</span>
                  </div>
                </div>
              </Link>
            </div>
          );
        })}
      </div>
    </div>
  );
}

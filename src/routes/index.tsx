import { useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin, Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { useFoodRush } from "@/context/foodrush-store";
import { FOOD_CATEGORIES, HERO_IMAGE } from "@/data/mock-data";
import { VegBadge } from "@/components/common/status-badge";

export const Route = createFileRoute("/")({
  component: MinimalLandingPage,
});

const CITIES = ["Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Pune", "Chennai"];

const PREFERENCES = [
  { id: "all", label: "Featured", filter: () => true },
  { id: "biryani", label: "Regional Rice", filter: (m: { category: string }) => m.category === "Biryani" || m.category === "North Indian" },
  { id: "tiffin", label: "Morning Tiffin", filter: (m: { category: string }) => m.category === "South Indian" || m.category === "Beverages" },
  { id: "light", label: "Light & Fresh", filter: (m: { category: string }) => m.category === "Healthy" || m.category === "Chaat" },
  { id: "pastry", label: "Patisserie", filter: (m: { category: string }) => m.category === "Desserts" },
] as const;

const TESTIMONIALS = [
  {
    quote: "Quietly the most thoughtful ordering experience I use. Clear pricing, dependable kitchens, zero visual noise.",
    author: "Ananya Deshmukh",
    role: "Bengaluru",
  },
  {
    quote: "Our team relies on Group Ordering every Friday. Everything arrives together, warm, and accounted for.",
    author: "Vikramaditya Rao",
    role: "Hyderabad",
  },
  {
    quote: "You can tell the restaurants are selected for consistency rather than sheer volume.",
    author: "Priya Menon",
    role: "Kochi",
  },
];

function MinimalLandingPage() {
  const { state, addToCart, setActiveCity } = useFoodRush();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [pref, setPref] = useState<string>("all");
  const [email, setEmail] = useState("");

  const approved = useMemo(
    () => state.restaurants.filter((r) => r.approvalStatus === "approved"),
    [state.restaurants],
  );
  const featuredRest = approved[0]!;
  const secondaryRests = approved.slice(1, 5);
  const activePref = PREFERENCES.find((p) => p.id === pref) ?? PREFERENCES[0];
  const horizontalDishes = useMemo(
    () => state.menuItems.filter((m) => m.isAvailable && activePref.filter(m)).slice(0, 6),
    [state.menuItems, activePref],
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/explore", search: searchText ? { q: searchText } : undefined } as never);
  };

  return (
    <div className="bg-background text-foreground">
      {/* 1. SPLIT-SCREEN HOSPITALITY HERO */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 lg:pb-28 lg:pt-14">
        <div className="grid items-center gap-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-7 animate-fade-up">
            <p className="eyebrow">Curated Food Delivery · {state.activeCity}</p>

            <h1 className="font-editorial text-[2.9rem] font-normal leading-[1.06] tracking-tight text-foreground sm:text-[4rem] lg:text-[4.5rem]">
              Thoughtfully sourced food, delivered calmly.
            </h1>

            <p className="max-w-md text-[15px] leading-relaxed text-muted-foreground">
              Explore independent kitchens across the city, order with transparent pricing, and follow every preparation step from pass to doorstep.
            </p>

            {/* Clean Search Field */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 rounded-md border border-border bg-card p-1.5 sm:flex-row sm:items-center max-w-lg focus-within:border-[#874F56] transition-colors"
            >
              <div className="flex items-center gap-1.5 px-3 py-1.5 sm:border-r border-border shrink-0">
                <MapPin className="size-3.5 text-[#874F56]" />
                <select
                  value={state.activeCity}
                  onChange={(e) => setActiveCity(e.target.value)}
                  aria-label="City"
                  className="bg-transparent text-xs font-medium text-foreground focus:outline-none cursor-pointer"
                >
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="size-3.5 text-muted-foreground shrink-0" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search dishes or restaurants…"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-sm bg-[#874F56] px-5 py-2 text-xs font-medium text-white transition-opacity hover:opacity-90 cursor-pointer shrink-0"
              >
                Search
              </button>
            </form>

            {/* Minimal Stats Row */}
            <div className="grid max-w-md grid-cols-3 gap-6 border-t border-border pt-6">
              <div>
                <p className="text-xl font-semibold tabular-nums text-foreground">{approved.length}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Partner kitchens</p>
              </div>
              <div>
                <p className="text-xl font-semibold tabular-nums text-foreground">24 min</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Avg. delivery</p>
              </div>
              <div>
                <p className="text-xl font-semibold tabular-nums text-foreground">4.8</p>
                <p className="mt-0.5 text-xs text-muted-foreground">Average rating</p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="group overflow-hidden rounded-md bg-secondary">
              <img
                src={HERO_IMAGE}
                alt="Curated FoodRush dishes"
                className="h-[360px] w-full object-cover sm:h-[490px] img-hover"
              />
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
              <span>Selected kitchens in {state.activeCity}</span>
              <span>First order offer: <strong className="font-medium text-foreground">WELCOME50</strong></span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HORIZONTAL DISH COLLECTION */}
      <section className="border-y border-border bg-secondary py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Signature Menu</p>
              <h2 className="mt-1.5 font-editorial text-3xl font-normal sm:text-4xl">Selected Dishes</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PREFERENCES.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setPref(p.id)}
                  className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    pref === p.id
                      ? "border-[#874F56] bg-[#874F56] text-white"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex gap-6 overflow-x-auto scrollbar-hide pb-2 snap-x">
            {horizontalDishes.map((dish) => (
              <div key={dish.id} className="group w-72 shrink-0 snap-start flex flex-col">
                <div className="overflow-hidden rounded-md bg-card border border-border">
                  <img src={dish.image} alt={dish.name} loading="lazy" className="h-48 w-full object-cover img-hover" />
                </div>
                <div className="mt-3 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <VegBadge isVeg={dish.isVeg} />
                      <h3 className="truncate text-sm font-medium text-foreground">{dish.name}</h3>
                    </div>
                    <p className="mt-0.5 text-xs text-muted-foreground">{dish.category} · {dish.prepMinutes} min</p>
                  </div>
                  <span className="text-sm font-medium tabular-nums shrink-0">₹{dish.price}</span>
                </div>
                <button
                  onClick={() => addToCart(dish)}
                  className="mt-3 inline-flex w-fit items-center gap-1 text-xs font-medium text-[#874F56] hover:underline underline-offset-4 cursor-pointer"
                >
                  <Plus className="size-3.5" /> Add to bag
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. ASYMMETRIC FEATURED RESTAURANT + GRID */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="mb-10 flex items-end justify-between border-b border-border pb-4">
          <div>
            <p className="eyebrow">Featured Kitchen</p>
            <h2 className="mt-1.5 font-editorial text-3xl font-normal sm:text-4xl">Restaurant Discovery</h2>
          </div>
          <Link to="/restaurants" className="inline-flex items-center gap-1 text-xs font-medium text-foreground hover:text-[#874F56]">
            View all ({approved.length}) <ArrowUpRight className="size-3.5" />
          </Link>
        </div>

        <div className="grid gap-10 lg:grid-cols-12">
          {/* Lead image-led feature */}
          <Link
            to="/restaurants/$id"
            params={{ id: featuredRest.id }}
            className="group lg:col-span-7 flex flex-col"
          >
            <div className="overflow-hidden rounded-md bg-secondary">
              <img src={featuredRest.bannerImage} alt={featuredRest.name} className="h-[320px] w-full object-cover sm:h-[420px] img-hover" />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
              <h3 className="font-editorial text-2xl font-normal group-hover:text-[#874F56] transition-colors">
                {featuredRest.name}
              </h3>
              <span className="inline-flex items-center gap-1 text-xs tabular-nums text-muted-foreground shrink-0">
                <Star className="size-3 fill-[#874F56] text-[#874F56]" /> {featuredRest.rating}
              </span>
            </div>
            <p className="mt-1.5 max-w-xl text-sm text-muted-foreground leading-relaxed">{featuredRest.description}</p>
            <p className="mt-2 text-xs text-muted-foreground">
              {featuredRest.cuisine} · {featuredRest.deliveryMinutes} min · ₹{featuredRest.priceForTwo} for two
            </p>
          </Link>

          {/* Compact editorial list */}
          <div className="lg:col-span-5 divide-y divide-border border-t border-border lg:border-t-0">
            {secondaryRests.map((r) => (
              <Link
                key={r.id}
                to="/restaurants/$id"
                params={{ id: r.id }}
                className="group flex items-center gap-4 py-5 first:lg:pt-0"
              >
                <div className="size-20 shrink-0 overflow-hidden rounded-md bg-secondary">
                  <img src={r.bannerImage} alt={r.name} loading="lazy" className="h-full w-full object-cover img-hover" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-sm font-medium text-foreground group-hover:text-[#874F56] transition-colors">{r.name}</h3>
                    <span className="text-xs tabular-nums text-muted-foreground shrink-0">★ {r.rating}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">{r.cuisine} · {r.deliveryMinutes} min</p>
                  <p className="mt-1 line-clamp-1 text-xs text-muted-foreground/80">{r.address}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 4. CATEGORY INDEX STRIP */}
      <section className="border-y border-border bg-secondary py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <p className="eyebrow">Browse by Category</p>
            <Link to="/explore" className="text-xs font-medium text-muted-foreground hover:text-foreground">Explore full menu →</Link>
          </div>
          <div className="grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-9">
            {FOOD_CATEGORIES.map((cat) => (
              <Link key={cat.id} to="/explore" className="group flex flex-col gap-2">
                <div className="overflow-hidden rounded-md border border-border bg-card">
                  <img src={cat.image} alt={cat.label} loading="lazy" className="h-20 w-full object-cover img-hover" />
                </div>
                <span className="text-xs font-medium text-foreground/85 group-hover:text-[#874F56] transition-colors">{cat.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 5. RESTAURANT DIRECTORY TABLE */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="mb-8">
          <p className="eyebrow">Directory</p>
          <h2 className="mt-1.5 font-editorial text-3xl font-normal sm:text-4xl">Local Kitchen Index</h2>
        </div>
        <div className="overflow-x-auto border-t border-border">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-border text-[11px] uppercase tracking-[0.12em] text-muted-foreground">
              <tr>
                <th className="py-3.5 pr-4 font-medium">Restaurant</th>
                <th className="py-3.5 pr-4 font-medium">Cuisine</th>
                <th className="py-3.5 pr-4 font-medium">Delivery</th>
                <th className="py-3.5 pr-4 font-medium">Avg. for Two</th>
                <th className="py-3.5 pr-4 font-medium">Rating</th>
                <th className="py-3.5 text-right font-medium" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {approved.slice(0, 7).map((r) => (
                <tr key={r.id} className="group hover:bg-secondary/60 transition-colors">
                  <td className="py-4 pr-4 font-medium text-foreground">{r.name}</td>
                  <td className="py-4 pr-4 text-muted-foreground">{r.cuisine}</td>
                  <td className="py-4 pr-4 tabular-nums text-muted-foreground">{r.deliveryMinutes} min</td>
                  <td className="py-4 pr-4 tabular-nums text-muted-foreground">₹{r.priceForTwo}</td>
                  <td className="py-4 pr-4 tabular-nums text-foreground">{r.rating}</td>
                  <td className="py-4 text-right">
                    <Link to="/restaurants/$id" params={{ id: r.id }} className="inline-flex items-center gap-1 text-xs font-medium text-[#874F56] hover:underline underline-offset-4">
                      Menu <ArrowRight className="size-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* 6. STANDARDS & TESTIMONIALS */}
      <section className="border-t border-border bg-secondary py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8 space-y-20">
          <div className="grid gap-10 md:grid-cols-3">
            {[
              { step: "01", title: "Curated Partners", desc: "Independent restaurants vetted for ingredient quality, kitchen hygiene, and consistent execution." },
              { step: "02", title: "Transparent Pricing", desc: "Exact subtotals, GST, delivery fees, and discounts shown clearly before checkout." },
              { step: "03", title: "Live Coordination", desc: "Connected customer, restaurant, and delivery workflows keep every order status aligned." },
            ].map((item) => (
              <div key={item.step} className="border-t border-foreground/20 pt-5 space-y-2">
                <span className="text-xs tabular-nums text-[#874F56] font-medium">{item.step}</span>
                <h3 className="text-base font-medium text-foreground">{item.title}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-10 border-t border-border pt-16 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <blockquote key={t.author} className="flex flex-col justify-between gap-6">
                <p className="font-editorial text-xl leading-snug text-foreground">“{t.quote}”</p>
                <footer className="text-xs text-muted-foreground">
                  <span className="font-medium text-foreground">{t.author}</span> · {t.role}
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* 7. CLOSING CTA + DISPATCH */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <div className="grid items-end gap-10 rounded-lg border border-border bg-[#EAE8E4]/55 p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="eyebrow">Start Ordering</p>
            <h2 className="font-editorial text-3xl font-normal sm:text-5xl">
              Your next meal, ready when you are.
            </h2>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/explore" className="rounded-md bg-[#874F56] px-5 py-2.5 text-xs font-medium text-white hover:opacity-90 transition-opacity">
                Browse Menu
              </Link>
              <Link to="/customer" className="rounded-md border border-border bg-background px-5 py-2.5 text-xs font-medium text-foreground hover:bg-secondary transition-colors">
                Open Customer Portal
              </Link>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes("@")) { toast.error("Please enter a valid email address"); return; }
              toast.success("Subscribed to FoodRush updates.");
              setEmail("");
            }}
            className="lg:col-span-5 space-y-2.5"
          >
            <label className="eyebrow block">Seasonal Dispatch</label>
            <p className="text-xs text-muted-foreground">Occasional notes on new restaurant openings and offers.</p>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="flex-1 rounded-md border border-border bg-background px-3.5 py-2 text-sm focus:border-[#874F56] focus:outline-none"
              />
              <button type="submit" className="rounded-md bg-[#242424] px-4 py-2 text-xs font-medium text-white hover:opacity-90 cursor-pointer">
                Subscribe
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

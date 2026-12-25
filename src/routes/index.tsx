import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Check,
  Clock,
  Copy,
  Flame,
  Heart,
  Leaf,
  MapPin,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";
import { FOOD_CATEGORIES, HERO_IMAGE } from "@/data/mock-data";
import { VegBadge } from "@/components/common/status-badge";

export const Route = createFileRoute("/")({
  component: LandingPage,
});

const CITIES = ["Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Pune", "Chennai"];

const TESTIMONIALS = [
  { name: "Ananya Deshmukh", role: "Product Designer · Bengaluru", rating: 5, text: "FoodRush feels miles ahead of ordinary delivery apps. Eco-packaging filters and RushBot suggestions are genuinely useful." },
  { name: "Vikramaditya Rao", role: "Software Engineer · Hyderabad", rating: 5, text: "Our Friday team lunch became effortless with Group Ordering. Everyone adds their own biryani and the bill stays crystal clear." },
  { name: "Priya Menon", role: "Nutrition Coach · Kochi", rating: 5, text: "I love the Smart Meal Planner and High-Protein filters. Plus earning RushPoints on every eco-certified order feels awesome!" },
];

function LandingPage() {
  const { state, addToCart, toggleFavoriteDish, setActiveCity, applyCoupon } = useFoodRush();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const featuredRestaurants = state.restaurants
    .filter((r) => r.approvalStatus === "approved")
    .slice(0, 6);
  const trendingDishes = state.menuItems.filter((m) => m.isTrending).slice(0, 4);
  const bestSellers = state.menuItems.filter((m) => m.isBestSeller).slice(0, 4);
  const activeOffers = state.coupons.filter((c) => c.isActive).slice(0, 3);

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/explore", search: searchText ? { q: searchText } : undefined } as never);
  };

  const handleCopyCoupon = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    applyCoupon(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed! Watch your inbox for exclusive FoodRush deals.");
    setNewsletterEmail("");
  };

  return (
    <div className="space-y-20 pb-20">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden bg-navy-deep text-white">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(234,88,12,0.28),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(251,146,60,0.16),transparent_45%)]" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-orange-200 backdrop-blur-sm">
              <Sparkles className="size-3.5 text-primary" />
              Cravings Delivered. Happiness Unlocked.
            </div>
            <h1 className="text-4xl font-extrabold tracking-tight leading-[1.08] sm:text-6xl">
              Your Cravings.{" "}
              <span className="bg-gradient-to-r from-orange-400 to-amber-300 bg-clip-text text-transparent">
                Our Priority.
              </span>
            </h1>
            <p className="max-w-xl text-base text-white/75 leading-relaxed sm:text-lg">
              Discover amazing food, explore local restaurants, and enjoy every bite delivered to your doorstep.
            </p>

            {/* Location + Food Search */}
            <form
              onSubmit={handleHeroSearch}
              className="flex flex-col gap-2 rounded-2xl bg-white p-2 shadow-2xl sm:flex-row sm:items-center"
            >
              <div className="flex items-center gap-2 border-b border-slate-200 px-3 py-2 sm:w-44 sm:border-b-0 sm:border-r">
                <MapPin className="size-4 shrink-0 text-primary" />
                <select
                  value={state.activeCity}
                  onChange={(e) => setActiveCity(e.target.value)}
                  className="w-full bg-transparent text-sm font-semibold text-slate-800 focus:outline-none cursor-pointer"
                  aria-label="Select delivery city"
                >
                  {CITIES.map((city) => (
                    <option key={city} value={city}>{city}</option>
                  ))}
                </select>
              </div>
              <div className="relative flex flex-1 items-center px-3 py-1">
                <Search className="mr-2 size-4 shrink-0 text-slate-400" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search biryani, dosa, woodfire pizza…"
                  className="w-full bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
                />
              </div>
              <Button type="submit" size="lg" className="rounded-xl px-6 shadow-md shadow-primary/25">
                Order Now
              </Button>
            </form>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <Button asChild size="lg" variant="secondary" className="rounded-full bg-white/15 text-white hover:bg-white/25 border border-white/15">
                <Link to="/restaurants">
                  Explore Restaurants <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>
              <Button asChild size="lg" variant="ghost" className="rounded-full text-white/85 hover:bg-white/10 hover:text-white">
                <Link to="/offers">View Exclusive Offers</Link>
              </Button>
            </div>

            {/* Animated Stats */}
            <div className="grid grid-cols-3 gap-4 border-t border-white/10 pt-6 max-w-lg">
              <div>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">12+</p>
                <p className="text-xs text-white/60">Partner Kitchens</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">60+</p>
                <p className="text-xs text-white/60">Curated Dishes</p>
              </div>
              <div>
                <p className="text-2xl font-extrabold text-white sm:text-3xl">24 min</p>
                <p className="text-xs text-white/60">Avg Delivery</p>
              </div>
            </div>
          </div>

          {/* Right Hero Image + Floating Cards */}
          <div className="relative lg:col-span-5">
            <div className="relative overflow-hidden rounded-3xl border border-white/15 shadow-2xl">
              <img
                src={HERO_IMAGE}
                alt="Curated spread of Indian and global dishes on FoodRush"
                className="h-[340px] w-full object-cover sm:h-[420px]"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-deep/50 via-transparent to-transparent" />
            </div>
            {/* Floating Promo Card 1 */}
            <div className="absolute -bottom-5 left-4 rounded-2xl border border-white/20 bg-white p-3.5 text-slate-900 shadow-xl sm:-left-6 animate-fade-up">
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                  <Leaf className="size-5" />
                </div>
                <div>
                  <p className="text-xs font-bold">80% Eco-Packed</p>
                  <p className="text-[11px] text-slate-500">Green certified kitchens</p>
                </div>
              </div>
            </div>
            {/* Floating Promo Card 2 */}
            <div className="absolute -top-4 right-4 rounded-2xl border border-white/20 bg-white p-3 text-slate-900 shadow-xl sm:-right-4 animate-fade-up">
              <div className="flex items-center gap-2.5">
                <span className="flex size-9 items-center justify-center rounded-xl bg-orange-100 text-primary">
                  <Zap className="size-4.5" />
                </span>
                <div>
                  <p className="text-xs font-bold">50% OFF First Order</p>
                  <p className="text-[11px] font-semibold text-primary">Code: WELCOME50</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. POPULAR CATEGORIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Browse Cravings</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Popular Food Categories</h2>
          </div>
          <Link to="/explore" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            See all <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-5 lg:grid-cols-9">
          {FOOD_CATEGORIES.map((cat) => (
            <Link
              key={cat.id}
              to="/explore"
              className="group flex flex-col items-center gap-2 rounded-2xl border border-border bg-card p-3 text-center transition-all hover:-translate-y-1 hover:border-primary/40 hover:shadow-md"
            >
              <img
                src={cat.image}
                alt={cat.label}
                loading="lazy"
                className="size-14 rounded-full object-cover ring-2 ring-muted group-hover:ring-primary/40 transition-all"
              />
              <span className="text-xs font-semibold text-foreground leading-tight">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. FEATURED RESTAURANTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-primary">Top Picks Near You</p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Featured Restaurants</h2>
          </div>
          <Link to="/restaurants" className="text-sm font-semibold text-primary hover:underline flex items-center gap-1">
            View all ({state.restaurants.filter((r) => r.approvalStatus === "approved").length}) <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {featuredRestaurants.map((r) => (
            <Link
              key={r.id}
              to="/restaurants/$id"
              params={{ id: r.id }}
              className="group overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-primary/30 hover:shadow-xl"
            >
              <div className="relative h-48 overflow-hidden">
                <img
                  src={r.bannerImage}
                  alt={r.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                <div className="absolute left-3 top-3 flex items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-0.5 text-xs font-bold text-slate-900 shadow-sm">
                    <Star className="size-3 fill-amber-400 text-amber-400" /> {r.rating}
                  </span>
                  {r.isEcoCertified && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600/90 px-2 py-0.5 text-[10px] font-bold text-white">
                      <Leaf className="size-2.5" /> Eco
                    </span>
                  )}
                </div>
                <span className="absolute bottom-3 right-3 rounded-full bg-black/65 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm">
                  {r.deliveryMinutes} min
                </span>
              </div>
              <div className="p-4">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">{r.name}</h3>
                  <span className="rounded-md bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{r.cuisine}</span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-xs text-muted-foreground leading-relaxed">{r.description}</p>
                <div className="mt-3 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1"><Truck className="size-3.5 text-primary" /> ₹{r.deliveryFee} fee</span>
                  <span>Min ₹{r.minOrder}</span>
                  <span className="font-semibold text-foreground">₹{r.priceForTwo} for two</span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* 4. TRENDING DISHES & BEST SELLERS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-14">
        <div>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary flex items-center gap-1">
                <Flame className="size-3.5" /> Hot Right Now
              </p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Trending Dishes</h2>
            </div>
            <Link to="/explore" className="text-sm font-semibold text-primary hover:underline">Browse menu →</Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {trendingDishes.map((dish) => {
              const isFav = state.favorites.includes(dish.id);
              return (
                <div key={dish.id} className="group flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm hover:shadow-lg transition-all">
                  <div className="relative h-40 overflow-hidden">
                    <img src={dish.image} alt={dish.name} loading="lazy" className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-500" />
                    <button
                      onClick={() => toggleFavoriteDish(dish.id)}
                      className="absolute right-2.5 top-2.5 flex size-8 items-center justify-center rounded-full bg-white/90 text-slate-700 shadow-sm hover:text-red-500 transition-colors"
                      aria-label="Favorite dish"
                    >
                      <Heart className={`size-4 ${isFav ? "fill-red-500 text-red-500" : ""}`} />
                    </button>
                    {dish.offerTag && (
                      <span className="absolute left-2.5 top-2.5 rounded-full bg-primary px-2.5 py-0.5 text-[10px] font-bold text-white shadow">
                        {dish.offerTag}
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-3.5">
                    <div className="flex items-center gap-1.5">
                      <VegBadge isVeg={dish.isVeg} />
                      <h3 className="truncate text-sm font-bold">{dish.name}</h3>
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{dish.description}</p>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div>
                        <span className="text-base font-extrabold">₹{dish.price}</span>
                        {dish.originalPrice && (
                          <span className="ml-1.5 text-xs text-muted-foreground line-through">₹{dish.originalPrice}</span>
                        )}
                      </div>
                      <Button size="sm" onClick={() => addToCart(dish)} className="h-8 rounded-lg gap-1 text-xs">
                        <ShoppingBag className="size-3.5" /> Add
                      </Button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-end justify-between mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">Customer Favorites</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Best-Selling Meals</h2>
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {bestSellers.map((dish) => (
              <div key={dish.id} className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3 hover:border-primary/40 hover:shadow-md transition-all">
                <img src={dish.image} alt={dish.name} loading="lazy" className="size-20 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1">
                    <VegBadge isVeg={dish.isVeg} />
                    <p className="truncate text-sm font-bold">{dish.name}</p>
                  </div>
                  <p className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                    <Star className="size-3 fill-amber-400 text-amber-400" /> {dish.rating} · {dish.prepMinutes}m
                  </p>
                  <div className="mt-2 flex items-center justify-between">
                    <span className="text-sm font-extrabold">₹{dish.price}</span>
                    <button
                      onClick={() => addToCart(dish)}
                      className="rounded-lg bg-primary/10 px-2.5 py-1 text-xs font-bold text-primary hover:bg-primary hover:text-white transition-colors"
                    >
                      + Add
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 5. EXCLUSIVE OFFERS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="rounded-3xl bg-gradient-to-br from-orange-50 via-amber-50/60 to-white p-6 border border-orange-200/70 dark:from-orange-950/30 dark:via-card dark:to-card dark:border-orange-900/40 sm:p-10">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end mb-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-primary">Smart Offers</p>
              <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">Exclusive Coupons & Deals</h2>
            </div>
            <Link to="/offers" className="text-sm font-semibold text-primary hover:underline">See all offers →</Link>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {activeOffers.map((cp) => (
              <div key={cp.id} className="flex flex-col justify-between rounded-2xl border border-dashed border-primary/40 bg-card p-5 shadow-sm">
                <div>
                  <span className="inline-block rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary">
                    {cp.scope.replace("_", " ")}
                  </span>
                  <h3 className="mt-2.5 text-lg font-extrabold">{cp.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground leading-relaxed">{cp.description}</p>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-muted/70 px-3 py-2">
                  <span className="font-mono text-sm font-bold tracking-wider text-foreground">{cp.code}</span>
                  <button
                    onClick={() => handleCopyCoupon(cp.code)}
                    className="inline-flex items-center gap-1 rounded-lg bg-primary px-3 py-1 text-xs font-semibold text-white hover:bg-primary/90 transition-colors"
                  >
                    {copiedCode === cp.code ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                    {copiedCode === cp.code ? "Applied" : "Copy"}
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. HOW FOODRUSH WORKS & WHY CHOOSE US */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 space-y-14">
        <div className="text-center max-w-2xl mx-auto">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Simple & Seamless</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">How FoodRush Works</h2>
        </div>
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { step: "01", icon: Search, title: "Discover & Customize", desc: "Browse 12+ local kitchens, filter by veg/non-veg, price, or ask RushBot for instant meal ideas." },
            { step: "02", icon: ShoppingBag, title: "Smart Checkout", desc: "Apply coupons, build group orders with friends, and view transparent tax & delivery fees." },
            { step: "03", icon: Truck, title: "Track Every Bite", desc: "Follow your order across 7 live demo stages from kitchen confirmation right to your doorstep." },
          ].map((item) => (
            <div key={item.step} className="relative rounded-2xl border border-border bg-card p-6 shadow-sm">
              <span className="absolute right-5 top-5 text-3xl font-extrabold text-muted/80">{item.step}</span>
              <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-4">
                <item.icon className="size-6" />
              </div>
              <h3 className="text-lg font-bold">{item.title}</h3>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Zap, title: "Lightning Fast", desc: "24-min average delivery across core city zones." },
            { icon: Leaf, title: "Eco-Conscious", desc: "Green badges and packaging savings tracking." },
            { icon: ShieldCheck, title: "4 Integrated Portals", desc: "Seamless sync between customer, kitchen, rider & admin." },
            { icon: Award, title: "RushPoints Rewards", desc: "Silver, Gold & Platinum perks on every order." },
          ].map((f) => (
            <div key={f.title} className="flex items-start gap-3 rounded-2xl bg-muted/40 p-4 border border-border/60">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-background text-primary shadow-sm">
                <f.icon className="size-4.5" />
              </div>
              <div>
                <h4 className="text-sm font-bold">{f.title}</h4>
                <p className="mt-0.5 text-xs text-muted-foreground">{f.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 7. TESTIMONIALS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-8">
          <p className="text-xs font-bold uppercase tracking-wider text-primary">Loved By Foodies</p>
          <h2 className="mt-1 text-2xl font-extrabold tracking-tight sm:text-3xl">What Our Customers Say</h2>
        </div>
        <div className="grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <div key={t.name} className="rounded-2xl border border-border bg-card p-6 shadow-sm">
              <div className="flex gap-0.5 text-amber-400 mb-3">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} className="size-4 fill-amber-400" />
                ))}
              </div>
              <p className="text-sm text-foreground/85 leading-relaxed">"{t.text}"</p>
              <div className="mt-4 border-t border-border pt-3">
                <p className="text-sm font-bold">{t.name}</p>
                <p className="text-xs text-muted-foreground">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 8. LOYALTY PROGRAM & MOBILE APP PROMO */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 grid gap-6 lg:grid-cols-2">
        <div className="rounded-3xl bg-gradient-to-br from-navy-deep to-slate-800 p-8 text-white shadow-xl flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 px-3 py-1 text-xs font-bold text-amber-300">
              <Award className="size-3.5" /> FoodRush Rewards
            </span>
            <h3 className="mt-4 text-3xl font-extrabold tracking-tight">Unlock Silver, Gold & Platinum Perks</h3>
            <p className="mt-2 text-sm text-white/75 leading-relaxed">
              Earn RushPoints on every meal, score bonus points for eco-packed restaurants, and redeem instant vouchers or free dessert treats.
            </p>
            <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
              <span className="rounded-full bg-white/10 px-3 py-1">Silver · 0+ pts</span>
              <span className="rounded-full bg-amber-500/25 text-amber-200 px-3 py-1">Gold · 1,000+ pts</span>
              <span className="rounded-full bg-violet-500/25 text-violet-200 px-3 py-1">Platinum · 2,500+ pts</span>
            </div>
          </div>
          <Button asChild size="lg" className="mt-7 w-fit rounded-full bg-primary hover:bg-primary/90">
            <Link to="/customer">Explore My Rewards <ArrowRight className="ml-2 size-4" /></Link>
          </Button>
        </div>

        <div className="rounded-3xl border border-border bg-card p-8 shadow-sm flex flex-col justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
              <Smartphone className="size-3.5" /> Get the Experience
            </span>
            <h3 className="mt-4 text-3xl font-extrabold tracking-tight">Order Anywhere on FoodRush Mobile</h3>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
              Responsive on every screen with live cart sync, smart meal planning, and instant order notifications right in your browser.
            </p>
          </div>
          <form onSubmit={handleNewsletter} className="mt-7 space-y-2">
            <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Subscribe for Weekly Deals</label>
            <div className="flex gap-2">
              <Input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="h-11 rounded-xl"
              />
              <Button type="submit" size="lg" className="rounded-xl px-6 shrink-0">Join</Button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

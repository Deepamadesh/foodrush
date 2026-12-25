import { useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Heart,
  Leaf,
  MapPin,
  Plus,
  Search,
  Sparkles,
  Star,
} from "lucide-react";
import { toast } from "sonner";
import { useFoodRush } from "@/context/foodrush-store";
import { FOOD_CATEGORIES, HERO_IMAGE } from "@/data/mock-data";
import { VegBadge } from "@/components/common/status-badge";
import { Reveal } from "@/components/common/reveal";

export const Route = createFileRoute("/")({
  component: FoodRushHomePage,
});

const CITIES = ["Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Pune", "Chennai"];

const DISH_FILTERS = ["All", "Biryani", "North Indian", "South Indian", "Pizza", "Desserts"] as const;

const TESTIMONIALS = [
  {
    quote: "Every kitchen actually feels handpicked. The warm ivory aesthetic and clean checkout make ordering dinner feel like a ritual.",
    author: "Ananya Deshmukh",
    city: "Bengaluru",
    tint: "bg-[#FAF0EA]",
  },
  {
    quote: "Group Ordering saved our Friday team lunches. Everyone picks their own bowl and we split cleanly without a single spreadsheet.",
    author: "Vikramaditya Rao",
    city: "Hyderabad",
    tint: "bg-[#EDF1EA]",
  },
  {
    quote: "Eco-packed badges and accurate delivery times mean food arrives looking just as thoughtful as it did leaving the kitchen.",
    author: "Priya Menon",
    city: "Kochi",
    tint: "bg-[#F2EFF7]",
  },
];

function FoodRushHomePage() {
  const { state, addToCart, toggleFavoriteDish, setActiveCity, applyCoupon } = useFoodRush();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [dishFilter, setDishFilter] = useState<(typeof DISH_FILTERS)[number]>("All");
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [addedId, setAddedId] = useState<string | null>(null);
  const [email, setEmail] = useState("");

  const approved = useMemo(
    () => state.restaurants.filter((r) => r.approvalStatus === "approved"),
    [state.restaurants],
  );
  const dishes = useMemo(() => {
    const base = state.menuItems.filter((m) => m.isAvailable);
    if (dishFilter === "All") return base.slice(0, 6);
    return base.filter((m) => m.category === dishFilter).slice(0, 6);
  }, [state.menuItems, dishFilter]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/explore", search: searchText ? { q: searchText } : undefined } as never);
  };

  const handleCopyOffer = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopiedCode(code);
    applyCoupon(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleAdd = (dish: (typeof state.menuItems)[number]) => {
    addToCart(dish);
    setAddedId(dish.id);
    setTimeout(() => setAddedId(null), 900);
  };

  return (
    <div className="bg-[#FBF9F5] text-[#2C2A27]">
      {/* 1. HERO — Warm Ivory with Arched Photography & Overlapping Accents */}
      <section className="relative overflow-hidden">
        <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 pb-20 pt-10 sm:px-8 lg:grid-cols-12 lg:pb-28 lg:pt-14">
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-[#FAF0EA] border border-[#F0C9B5]/80 px-3.5 py-1.5 text-xs font-medium text-[#2C2A27]">
              <Sparkles className="size-3.5 text-[#C98A73]" />
              Thoughtful food, delivered to {state.activeCity}
            </div>

            <h1 className="font-display text-[2.85rem] leading-[1.06] tracking-tight text-[#2C2A27] sm:text-[3.9rem] lg:text-[4.4rem]">
              Good meals deserve a{" "}
              <span className="italic text-[#C98A73]">calm</span> arrival.
            </h1>

            <p className="max-w-md text-[15px] leading-relaxed text-[#726E66]">
              Discover independent kitchens, seasonal plates, and neighbourhood staples crafted with care and brought warm to your table.
            </p>

            {/* Refined Dual Search Bar */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 rounded-2xl border border-[#E7E2D9] bg-white p-2 shadow-[0_8px_30px_-16px_rgba(44,42,39,0.16)] sm:flex-row sm:items-center max-w-lg"
            >
              <div className="flex items-center gap-1.5 px-3 py-1.5 sm:border-r border-[#E7E2D9] shrink-0">
                <MapPin className="size-4 text-[#C98A73]" />
                <select
                  value={state.activeCity}
                  onChange={(e) => setActiveCity(e.target.value)}
                  className="bg-transparent text-xs font-semibold text-[#2C2A27] focus:outline-none cursor-pointer"
                  aria-label="City"
                >
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="size-4 text-[#726E66]" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Craving biryani, dosa, pastry…"
                  className="w-full bg-transparent text-sm placeholder:text-[#726E66] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="btn-press rounded-xl bg-[#2C2A27] px-5 py-2.5 text-xs font-semibold text-[#FBF9F5] hover:bg-[#C98A73] cursor-pointer shrink-0"
              >
                Discover
              </button>
            </form>

            {/* Quiet Quick Stats */}
            <div className="flex flex-wrap items-center gap-6 pt-2 text-xs text-[#726E66]">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-[#A3B19B]" />
                {approved.length} kitchens open
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-3.5 text-[#C98A73]" />
                24 min avg. delivery
              </span>
              <span className="flex items-center gap-1.5">
                <Leaf className="size-3.5 text-[#6F8665]" />
                Eco-packed options
              </span>
            </div>
          </div>

          {/* Right Overlapping Arched Image Composition */}
          <div className="relative lg:col-span-6 flex justify-center lg:justify-end">
            <div className="relative w-full max-w-md">
              <div className="overflow-hidden rounded-t-full rounded-b-[28px] border border-[#E7E2D9] bg-[#F4F0E8] p-2 shadow-[0_24px_50px_-24px_rgba(44,42,39,0.2)]">
                <img
                  src={HERO_IMAGE}
                  alt="Curated spread of dishes from FoodRush kitchens"
                  className="h-[400px] w-full rounded-t-full rounded-b-[22px] object-cover sm:h-[490px]"
                />
              </div>
              {/* Floating Sage Eco Badge */}
              <div className="animate-float-gentle absolute -left-5 bottom-12 rounded-2xl border border-[#A3B19B]/50 bg-[#EDF1EA] px-4 py-3 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <div className="flex size-8 items-center justify-center rounded-full bg-white text-[#6F8665]">
                    <Leaf className="size-4" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-[#2C2A27]">80% Eco-Packed</p>
                    <p className="text-[11px] text-[#726E66]">Green certified</p>
                  </div>
                </div>
              </div>
              {/* Floating Butter Promo Tag */}
              <div className="animate-float-gentle absolute -right-3 top-14 rounded-2xl border border-[#EDE0B2] bg-[#FAF6E6] px-4 py-2.5 shadow-sm" style={{ animationDelay: "1.4s" }}>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#726E66]">First Order</p>
                <p className="font-display text-lg text-[#2C2A27] leading-tight">50% Off</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. CATEGORIES — Soft Sage Band (#EDF1EA) with Varied Oval/Circle Crops */}
      <section className="border-y border-[#E7E2D9] bg-[#EDF1EA] py-16">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="flex flex-wrap items-end justify-between gap-4 mb-10">
            <div>
              <p className="eyebrow">Explore by Craving</p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl">From morning tiffin to midnight sweet</h2>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2C2A27] hover:text-[#C98A73]">
              View all <ArrowRight className="size-3.5" />
            </Link>
          </Reveal>
          <div className="flex gap-5 overflow-x-auto scrollbar-hide pb-2">
            {FOOD_CATEGORIES.map((cat, idx) => (
              <Reveal key={cat.id} delayMs={idx * 45}>
                <Link to="/explore" className={`group flex shrink-0 flex-col items-center gap-2.5 text-center ${idx % 2 === 1 ? "mt-3" : ""}`}>
                  <div className={`overflow-hidden border border-[#2C2A27]/10 bg-white p-1.5 shadow-sm ${idx % 2 === 0 ? "size-24 rounded-full" : "h-28 w-24 rounded-[38px]"}`}>
                    <img src={cat.image} alt={cat.label} loading="lazy" className="h-full w-full object-cover img-zoom rounded-[inherit]" />
                  </div>
                  <span className="text-xs font-medium text-[#2C2A27] group-hover:text-[#6F8665]">{cat.label}</span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 3. SPECIAL OFFERS — Butter Yellow Ticket & Dusty Rose Feature Card */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <Reveal className="grid gap-6 lg:grid-cols-12">
          <div className="lg:col-span-8 flex flex-col justify-between gap-6 rounded-[24px] border border-[#EDE0B2] bg-[#FAF6E6] p-8 sm:flex-row sm:items-center sm:p-10">
            <div className="space-y-3 max-w-md">
              <span className="inline-block rounded-full bg-[#EDE0B2] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#2C2A27]">
                Welcome Offer
              </span>
              <h2 className="font-display text-3xl sm:text-4xl leading-tight">
                Half off your very first feast.
              </h2>
              <p className="text-sm text-[#726E66]">
                Enjoy 50% off up to ₹150 across participating kitchens when ordering above ₹199.
              </p>
            </div>
            <div className="flex flex-col items-start gap-2 rounded-2xl border border-dashed border-[#2C2A27]/30 bg-white/80 p-5 sm:items-center shrink-0">
              <span className="eyebrow">Use Code</span>
              <span className="font-mono text-lg font-bold tracking-wider">WELCOME50</span>
              <button
                onClick={() => handleCopyOffer("WELCOME50")}
                className="btn-press mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#2C2A27] px-4 py-2 text-xs font-semibold text-white hover:bg-[#C98A73] cursor-pointer"
              >
                {copiedCode === "WELCOME50" ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copiedCode === "WELCOME50" ? "Applied" : "Apply Offer"}
              </button>
            </div>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-between rounded-[24px] border border-[#D4A5A5]/60 bg-[#F7ECEC] p-8">
            <div className="space-y-2.5">
              <span className="inline-block rounded-full bg-white px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[#9A6363]">
                Weekend Table
              </span>
              <h3 className="font-display text-2xl leading-snug">Flat ₹100 off orders above ₹449</h3>
              <p className="text-xs text-[#726E66]">Code <strong className="text-[#2C2A27]">RUSH100</strong></p>
            </div>
            <button
              onClick={() => handleCopyOffer("RUSH100")}
              className="btn-press mt-6 inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-[#2C2A27] underline underline-offset-4 hover:text-[#9A6363] cursor-pointer"
            >
              {copiedCode === "RUSH100" ? "Applied to bag" : "Copy & apply"} <ArrowRight className="size-3.5" />
            </button>
          </div>
        </Reveal>
      </section>

      {/* 4. FEATURED RESTAURANTS — Asymmetric Editorial Collage */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <Reveal className="mb-10 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow">Curated Kitchens</p>
            <h2 className="mt-1 font-display text-3xl sm:text-4xl">Featured Restaurants</h2>
          </div>
          <Link to="/restaurants" className="inline-flex items-center gap-1 text-xs font-semibold text-[#2C2A27] hover:text-[#C98A73]">
            Directory ({approved.length}) <ArrowUpRight className="size-3.5" />
          </Link>
        </Reveal>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Large Arched Lead Kitchen */}
          {approved[0] && (
            <Reveal className="lg:col-span-5">
              <Link to="/restaurants/$id" params={{ id: approved[0].id }} className="group block h-full rounded-[24px] border border-[#E7E2D9] bg-white p-3 shadow-sm">
                <div className="relative overflow-hidden rounded-[18px]">
                  <img src={approved[0].bannerImage} alt={approved[0].name} className="h-80 w-full object-cover img-zoom lg:h-[400px]" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold shadow-sm">
                    <Star className="size-3 fill-[#C98A73] text-[#C98A73]" /> {approved[0].rating}
                  </span>
                </div>
                <div className="p-3">
                  <p className="eyebrow text-[#C98A73]">{approved[0].cuisine} · {approved[0].deliveryMinutes} min</p>
                  <h3 className="mt-1 font-display text-2xl">{approved[0].name}</h3>
                  <p className="mt-1.5 text-xs text-[#726E66] leading-relaxed">{approved[0].description}</p>
                </div>
              </Link>
            </Reveal>
          )}

          {/* Stacked Horizontal + Two Portrait Cards */}
          <div className="lg:col-span-7 grid gap-6 sm:grid-cols-2">
            {approved.slice(1, 5).map((r, i) => (
              <Reveal key={r.id} delayMs={i * 60}>
                <Link
                  to="/restaurants/$id"
                  params={{ id: r.id }}
                  className="group flex h-full flex-col overflow-hidden rounded-[22px] border border-[#E7E2D9] bg-white shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className="relative overflow-hidden">
                    <img src={r.bannerImage} alt={r.name} loading="lazy" className={`w-full object-cover img-zoom ${i < 2 ? "h-44" : "h-36"}`} />
                    <span className="absolute bottom-2.5 right-2.5 rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-semibold">
                      {r.deliveryMinutes} min
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-lg leading-snug group-hover:text-[#C98A73] transition-colors">{r.name}</h3>
                      <span className="text-xs font-semibold shrink-0">★ {r.rating}</span>
                    </div>
                    <p className="mt-1 text-xs text-[#726E66]">{r.cuisine} · ₹{r.priceForTwo} for two</p>
                  </div>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* 5. POPULAR DISHES — Muted Lavender Band (#F2EFF7) */}
      <section className="border-y border-[#E7E2D9] bg-[#F2EFF7] py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal className="mb-10 flex flex-col justify-between gap-5 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">Crowd Favourites</p>
              <h2 className="mt-1 font-display text-3xl sm:text-4xl">Popular Dishes</h2>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {DISH_FILTERS.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setDishFilter(cat)}
                  className={`btn-press rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    dishFilter === cat
                      ? "bg-[#2C2A27] text-white"
                      : "bg-white/80 text-[#726E66] border border-[#C7BED9]/70 hover:text-[#2C2A27]"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </Reveal>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {dishes.map((dish, idx) => {
              const isFav = state.favorites.includes(dish.id);
              const isAdded = addedId === dish.id;
              return (
                <Reveal key={dish.id} delayMs={idx * 50}>
                  <div className="group flex flex-col overflow-hidden rounded-[22px] border border-[#E7E2D9] bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="relative h-52 overflow-hidden">
                      <img src={dish.image} alt={dish.name} loading="lazy" className="h-full w-full object-cover img-zoom" />
                      <button
                        onClick={() => toggleFavoriteDish(dish.id)}
                        aria-label="Favorite"
                        className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full bg-white/95 text-[#2C2A27] shadow-sm hover:text-[#C4746F] cursor-pointer"
                      >
                        <Heart className={`size-4 ${isFav ? "fill-[#C4746F] text-[#C4746F]" : ""}`} />
                      </button>
                      <span className="absolute bottom-3 left-3 rounded-full bg-white/95 px-3 py-1 text-xs font-bold shadow-sm tabular-nums">
                        ₹{dish.price}
                      </span>
                    </div>
                    <div className="p-4 flex flex-1 flex-col">
                      <div className="flex items-center gap-1.5">
                        <VegBadge isVeg={dish.isVeg} />
                        <h3 className="truncate font-display text-lg">{dish.name}</h3>
                      </div>
                      <p className="mt-1 line-clamp-2 text-xs text-[#726E66] leading-relaxed">{dish.description}</p>
                      <div className="mt-auto flex items-center justify-between pt-4">
                        <span className="text-[11px] text-[#726E66]">★ {dish.rating} · {dish.prepMinutes} min</span>
                        <button
                          onClick={() => handleAdd(dish)}
                          className={`btn-press inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-semibold cursor-pointer ${
                            isAdded ? "bg-[#6F8665] text-white" : "bg-[#FAF0EA] text-[#2C2A27] hover:bg-[#2C2A27] hover:text-white"
                          }`}
                        >
                          {isAdded ? <Check className="size-3.5" /> : <Plus className="size-3.5" />}
                          {isAdded ? "Added" : "Add"}
                        </button>
                      </div>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. SOFT PEACH STORY PANEL (#FAF0EA) */}
      <section className="mx-auto max-w-7xl px-5 py-24 sm:px-8">
        <Reveal className="grid items-center gap-10 rounded-[28px] border border-[#F0C9B5]/80 bg-[#FAF0EA] p-8 sm:p-12 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-5">
            <p className="eyebrow text-[#C98A73]">How FoodRush Feels</p>
            <h2 className="font-display text-3xl sm:text-4xl leading-tight">
              Built for people who care about what’s on the table.
            </h2>
            <div className="space-y-4 pt-2">
              {[
                ["01", "Independent kitchens", "Vetted neighbourhood partners rather than crowded menus."],
                ["02", "Honest checkout", "Taxes, discounts, and fees calculated transparently before you tap."],
                ["03", "Connected live tracking", "Customer, kitchen, and courier updates in harmony."],
              ].map(([n, title, desc]) => (
                <div key={n} className="flex gap-4 border-t border-[#2C2A27]/10 pt-3">
                  <span className="font-display text-xl text-[#C98A73]">{n}</span>
                  <div>
                    <p className="text-sm font-semibold">{title}</p>
                    <p className="text-xs text-[#726E66]">{desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
          <div className="lg:col-span-6 grid grid-cols-2 gap-4">
            <img src={approved[2]?.bannerImage ?? HERO_IMAGE} alt="South Indian dish" loading="lazy" className="h-56 w-full rounded-[22px] object-cover mt-6 shadow-sm" />
            <img src={approved[3]?.bannerImage ?? HERO_IMAGE} alt="Woodfire pizza" loading="lazy" className="h-56 w-full rounded-[22px] object-cover shadow-sm" />
          </div>
        </Reveal>
      </section>

      {/* 7. TESTIMONIALS — Soft Tinted Quote Cards */}
      <section className="mx-auto max-w-7xl px-5 pb-24 sm:px-8">
        <Reveal className="mb-10">
          <p className="eyebrow">Kind Words</p>
          <h2 className="mt-1 font-display text-3xl sm:text-4xl">From our diners</h2>
        </Reveal>
        <div className="grid gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.author} delayMs={i * 70}>
              <blockquote className={`flex h-full flex-col justify-between rounded-[22px] border border-[#E7E2D9] p-7 ${t.tint} ${i === 1 ? "md:translate-y-4" : ""}`}>
                <p className="font-display text-lg leading-relaxed text-[#2C2A27]">“{t.quote}”</p>
                <footer className="mt-6 text-xs text-[#726E66]">
                  <span className="font-semibold text-[#2C2A27]">{t.author}</span> · {t.city}
                </footer>
              </blockquote>
            </Reveal>
          ))}
        </div>
      </section>

      {/* 8. CLOSING INVITATION — Warm Cream Band */}
      <section className="border-t border-[#E7E2D9] bg-[#F4F0E8] py-20">
        <div className="mx-auto grid max-w-7xl items-center gap-8 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-3">
            <h2 className="font-display text-3xl sm:text-5xl">Ready for something delicious?</h2>
            <p className="text-sm text-[#726E66]">Explore seasonal dishes or join our quiet Friday note for new kitchen drops.</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes("@")) { toast.error("Enter a valid email"); return; }
              toast.success("Subscribed to FoodRush notes!");
              setEmail("");
            }}
            className="lg:col-span-5 flex gap-2"
          >
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@example.com"
              className="flex-1 rounded-full border border-[#E7E2D9] bg-white px-4 py-2.5 text-sm focus:border-[#C98A73] focus:outline-none"
            />
            <button type="submit" className="btn-press rounded-full bg-[#2C2A27] px-6 py-2.5 text-xs font-semibold text-white hover:bg-[#C98A73] cursor-pointer">
              Join
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}

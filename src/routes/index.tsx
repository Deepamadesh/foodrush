import { useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin, Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { useFoodRush } from "@/context/foodrush-store";
import { FOOD_CATEGORIES, HERO_IMAGE } from "@/data/mock-data";
import { VegBadge } from "@/components/common/status-badge";

export const Route = createFileRoute("/")({
  component: MulticolorLandingPage,
});

const CITIES = ["Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Pune", "Chennai"];

const MOODS = [
  { id: "spice", label: "Spice Hit", bg: "bg-[#FF8A7A]", match: (m: { category: string }) => m.category === "Biryani" || m.category === "North Indian" },
  { id: "slow", label: "Morning Crisp", bg: "bg-[#FDE067]", match: (m: { category: string }) => m.category === "South Indian" || m.category === "Beverages" },
  { id: "green", label: "Fresh & Light", bg: "bg-[#9BE8C8]", match: (m: { category: string }) => m.category === "Healthy" || m.category === "Chaat" },
  { id: "share", label: "Share Table", bg: "bg-[#E4F0FF]", match: (m: { category: string }) => m.category === "Pizza" || m.category === "Chinese" || m.category === "Pasta" },
  { id: "sweet", label: "Sweet Tooth", bg: "bg-white", match: (m: { category: string }) => m.category === "Desserts" },
] as const;

const TICKER_ITEMS = [
  "HYDERABADI DUM BIRYANI",
  "•",
  "WOODFIRE SOURDOUGH",
  "•",
  "GHEE ROAST DOSA",
  "•",
  "24 MIN AVG DELIVERY",
  "•",
  "CODE WELCOME50 FOR 50% OFF",
  "•",
  "12+ LOCAL KITCHENS",
  "•",
];

function MulticolorLandingPage() {
  const { state, addToCart, setActiveCity } = useFoodRush();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [mood, setMood] = useState<string>("spice");
  const [email, setEmail] = useState("");

  const approved = useMemo(
    () => state.restaurants.filter((r) => r.approvalStatus === "approved"),
    [state.restaurants],
  );
  const trending = useMemo(() => state.menuItems.filter((m) => m.isTrending).slice(0, 7), [state.menuItems]);
  const activeMood = MOODS.find((m) => m.id === mood) ?? MOODS[0];
  const moodDishes = useMemo(() => state.menuItems.filter((m) => activeMood.match(m)).slice(0, 4), [state.menuItems, activeMood]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/explore", search: searchText ? { q: searchText } : undefined } as never);
  };

  return (
    <div className="bg-[#F8F7F4] text-[#111014]">
      {/* 1. FULL-BLEED COBALT BLUE SPLIT HERO */}
      <section className="relative overflow-hidden border-b-[1.5px] border-[#111014] bg-[#1B47F5] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-14 sm:px-8 lg:grid-cols-12 lg:py-20">
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-[#111014] bg-[#FDE067] px-3.5 py-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#111014]">
              <span className="size-2 rounded-full bg-[#E63B2E]" />
              Live in {state.activeCity}
            </div>

            <h1 className="font-display text-[3.3rem] font-extrabold leading-[0.94] tracking-tight sm:text-[5rem] lg:text-[5.8rem]">
              LOUD{" "}
              <span className="font-serif-editorial italic font-normal text-[#FDE067]">
                flavours.
              </span>
              <br />
              FAST{" "}
              <span className="font-serif-editorial italic font-normal text-[#9BE8C8]">
                drops.
              </span>
            </h1>

            <p className="max-w-lg text-base text-white/85 leading-relaxed">
              Skip predictable food apps. Explore handpicked Indian kitchens, build group feasts, and track every bite with zero clutter.
            </p>

            {/* Bold Stark Search */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-2 rounded-xl border-[1.5px] border-[#111014] bg-white p-2 text-[#111014] shadow-[6px_6px_0_#111014] sm:flex-row sm:items-center max-w-xl"
            >
              <div className="flex items-center gap-1.5 border-b border-slate-200 px-3 py-1.5 sm:border-b-0 sm:border-r">
                <MapPin className="size-4 text-[#1B47F5]" />
                <select
                  value={state.activeCity}
                  onChange={(e) => setActiveCity(e.target.value)}
                  className="bg-transparent text-xs font-bold uppercase tracking-wider focus:outline-none cursor-pointer"
                >
                  {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div className="flex flex-1 items-center gap-2 px-3">
                <Search className="size-4 text-slate-400" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Biryani, dosa, smash burger…"
                  className="w-full bg-transparent text-sm focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="rounded-lg border-[1.5px] border-[#111014] bg-[#E63B2E] px-5 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white hover:bg-[#c92e22] transition-colors cursor-pointer"
              >
                Feed Me
              </button>
            </form>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                to="/restaurants"
                className="inline-flex items-center gap-2 rounded-full border-[1.5px] border-white px-5 py-2 text-xs font-bold uppercase tracking-wider text-white hover:bg-white hover:text-[#1B47F5] transition-colors"
              >
                Browse Kitchens <ArrowRight className="size-3.5" />
              </Link>
              <Link
                to="/offers"
                className="inline-flex items-center gap-2 rounded-full bg-[#C9B8FF] px-5 py-2 text-xs font-bold uppercase tracking-wider text-[#111014] hover:bg-[#FDE067] transition-colors"
              >
                Code: WELCOME50
              </Link>
            </div>
          </div>

          {/* Right Offset Graphic Image */}
          <div className="relative lg:col-span-5">
            <div className="overflow-hidden rounded-2xl border-[2px] border-[#111014] bg-[#FDE067] shadow-[10px_10px_0_#111014] fr-mask-reveal">
              <img
                src={HERO_IMAGE}
                alt="Curated FoodRush spread"
                className="h-[340px] w-full object-cover sm:h-[440px]"
              />
            </div>
            <div className="absolute -bottom-5 -left-4 rounded-xl border-[1.5px] border-[#111014] bg-[#FDE067] px-4 py-2.5 text-[#111014] shadow-[4px_4px_0_#111014]">
              <p className="font-display text-2xl font-extrabold leading-none">24 min</p>
              <p className="text-[10px] font-bold uppercase tracking-widest">Avg Drop Time</p>
            </div>
            <div className="absolute -right-3 -top-4 rounded-full border-[1.5px] border-[#111014] bg-[#FF8A7A] px-3.5 py-2 text-[11px] font-extrabold uppercase tracking-wider text-[#111014] shadow-[3px_3px_0_#111014]">
              {approved.length} Open Now
            </div>
          </div>
        </div>
      </section>

      {/* 2. KINETIC BUTTER YELLOW TICKER */}
      <div className="overflow-hidden border-b-[1.5px] border-[#111014] bg-[#FDE067] py-3 text-[#111014]">
        <div className="fr-marquee gap-8 text-xs font-extrabold uppercase tracking-[0.2em]">
          {[...TICKER_ITEMS, ...TICKER_ITEMS, ...TICKER_ITEMS].map((item, i) => (
            <span key={i} className="shrink-0">{item}</span>
          ))}
        </div>
      </div>

      {/* 3. TOMATO RED HORIZONTAL CRAVING REEL */}
      <section className="border-b-[1.5px] border-[#111014] bg-[#E63B2E] py-16 text-white">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow text-[#FDE067]">Scroll Sideways →</p>
              <h2 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">
                Trending <span className="font-serif-editorial italic font-normal">Cravings</span>
              </h2>
            </div>
            <Link to="/explore" className="rounded-full border-[1.5px] border-white px-4 py-1.5 text-xs font-bold uppercase tracking-wider hover:bg-white hover:text-[#E63B2E]">
              See All 60+ Dishes
            </Link>
          </div>
        </div>
        <div className="flex gap-5 overflow-x-auto scrollbar-hide px-5 pb-3 sm:px-8 snap-x snap-mandatory">
          {trending.map((dish) => (
            <div
              key={dish.id}
              className="w-72 shrink-0 snap-start overflow-hidden rounded-xl border-[1.5px] border-[#111014] bg-white text-[#111014] fr-pop"
            >
              <div className="relative h-44 overflow-hidden border-b-[1.5px] border-[#111014]">
                <img src={dish.image} alt={dish.name} loading="lazy" className="h-full w-full object-cover" />
                <span className="absolute left-2.5 top-2.5 rounded-full border border-[#111014] bg-[#FDE067] px-2.5 py-0.5 text-[10px] font-extrabold">
                  ★ {dish.rating}
                </span>
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center gap-1.5">
                  <VegBadge isVeg={dish.isVeg} />
                  <h3 className="truncate font-display text-base font-bold">{dish.name}</h3>
                </div>
                <p className="line-clamp-1 text-xs text-slate-500">{dish.category} · {dish.prepMinutes} min</p>
                <div className="flex items-center justify-between pt-2">
                  <span className="font-display text-xl font-extrabold">₹{dish.price}</span>
                  <button
                    onClick={() => addToCart(dish)}
                    className="inline-flex items-center gap-1 rounded-full border-[1.5px] border-[#111014] bg-[#9BE8C8] px-3 py-1 text-xs font-extrabold hover:bg-[#FDE067] cursor-pointer"
                  >
                    <Plus className="size-3" /> Add
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. WARM WHITE ASYMMETRIC KITCHEN COLLAGE */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4 border-b-[1.5px] border-[#111014] pb-5">
          <div>
            <p className="eyebrow text-[#1B47F5]">Pick a Kitchen</p>
            <h2 className="mt-1 font-display text-4xl font-extrabold sm:text-6xl">
              Local <span className="font-serif-editorial italic font-normal text-[#E63B2E]">Legends</span>
            </h2>
          </div>
          <Link to="/restaurants" className="text-xs font-extrabold uppercase tracking-wider underline underline-offset-4 hover:text-[#1B47F5]">
            Full Directory ({approved.length}) →
          </Link>
        </div>

        <div className="grid gap-6 lg:grid-cols-12">
          {approved.slice(0, 5).map((r, i) => {
            const span = i === 0 ? "lg:col-span-7" : i === 1 ? "lg:col-span-5" : "lg:col-span-4";
            const accentBg = ["bg-[#E4F0FF]", "bg-[#FF8A7A]/35", "bg-[#FDE067]/50", "bg-[#C9B8FF]/45", "bg-[#9BE8C8]/50"][i];
            return (
              <Link
                key={r.id}
                to="/restaurants/$id"
                params={{ id: r.id }}
                className={`${span} group flex flex-col overflow-hidden rounded-2xl border-[1.5px] border-[#111014] ${accentBg} fr-pop`}
              >
                <div className="relative overflow-hidden border-b-[1.5px] border-[#111014]">
                  <img src={r.bannerImage} alt={r.name} loading="lazy" className={`w-full object-cover transition-transform duration-500 group-hover:scale-105 ${i < 2 ? "h-64" : "h-44"}`} />
                  <span className="absolute right-3 top-3 rounded-full border border-[#111014] bg-white px-2.5 py-0.5 text-[11px] font-bold">
                    {r.deliveryMinutes} min
                  </span>
                </div>
                <div className="flex items-start justify-between gap-2 p-5">
                  <div>
                    <p className="eyebrow text-[#111014]/60">{r.cuisine} · ₹{r.priceForTwo} for two</p>
                    <h3 className="mt-1 font-display text-2xl font-extrabold">{r.name}</h3>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-[#111014] bg-white px-2.5 py-1 text-xs font-extrabold">
                    <Star className="size-3 fill-[#FDE067] text-[#111014]" /> {r.rating}
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 5. LAVENDER INTERACTIVE MOOD LAB */}
      <section className="border-y-[1.5px] border-[#111014] bg-[#C9B8FF] py-18">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between mb-10">
            <div>
              <p className="eyebrow text-[#230F2B]">Interactive Filter</p>
              <h2 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl text-[#230F2B]">
                Eat by <span className="font-serif-editorial italic font-normal">Mood</span>
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {MOODS.map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMood(m.id)}
                  className={`rounded-full border-[1.5px] border-[#111014] px-4 py-2 text-xs font-extrabold uppercase tracking-wider transition-all cursor-pointer ${
                    mood === m.id ? `${m.bg} shadow-[3px_3px_0_#111014] -translate-y-0.5` : "bg-white/70 hover:bg-white"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {moodDishes.map((dish) => (
              <div key={dish.id} className="overflow-hidden rounded-xl border-[1.5px] border-[#111014] bg-white fr-pop">
                <img src={dish.image} alt={dish.name} loading="lazy" className="h-44 w-full object-cover border-b-[1.5px] border-[#111014]" />
                <div className="p-4 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <VegBadge isVeg={dish.isVeg} />
                      <p className="truncate text-sm font-bold">{dish.name}</p>
                    </div>
                    <p className="text-xs font-semibold text-slate-500 mt-0.5">₹{dish.price}</p>
                  </div>
                  <button onClick={() => addToCart(dish)} className="shrink-0 rounded-full border-[1.5px] border-[#111014] bg-[#1B47F5] p-2 text-white hover:bg-[#111014] cursor-pointer">
                    <Plus className="size-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 6. DEEP PLUM NUMBERS BANNER */}
      <section className="border-b-[1.5px] border-[#111014] bg-[#230F2B] py-16 text-white">
        <div className="mx-auto grid max-w-7xl gap-8 px-5 sm:grid-cols-2 lg:grid-cols-4 sm:px-8">
          {[
            ["12+", "Partner Kitchens", "text-[#FDE067]"],
            ["60+", "Curated Dishes", "text-[#FF8A7A]"],
            ["24m", "Avg. Delivery", "text-[#9BE8C8]"],
            ["3x", "Connected Portals", "text-[#C9B8FF]"],
          ].map(([num, label, color]) => (
            <div key={label} className="border-l-2 border-white/20 pl-5">
              <p className={`font-display text-5xl font-extrabold sm:text-6xl ${color}`}>{num}</p>
              <p className="mt-1 text-xs font-bold uppercase tracking-[0.15em] text-white/70">{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 7. MINT CATEGORY STRIP */}
      <section className="border-b-[1.5px] border-[#111014] bg-[#9BE8C8] py-14">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap gap-3">
            {FOOD_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to="/explore"
                className="group inline-flex items-center gap-2.5 rounded-full border-[1.5px] border-[#111014] bg-white py-1.5 pl-1.5 pr-4 text-xs font-extrabold uppercase tracking-wider fr-pop"
              >
                <img src={cat.image} alt={cat.label} className="size-8 rounded-full object-cover border border-[#111014]" />
                {cat.label}
                <ArrowUpRight className="size-3.5 text-[#1B47F5]" />
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. BUTTER YELLOW CLOSING POSTER */}
      <section className="bg-[#FDE067] py-20 text-[#111014]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="font-display text-5xl font-extrabold leading-[0.95] sm:text-7xl">
              HUNGRY{" "}
              <span className="font-serif-editorial italic font-normal text-[#1B47F5]">yet?</span>
            </h2>
            <p className="max-w-md text-sm font-medium text-[#111014]/80">
              Jump into your personalized Customer Hub, build a Group Order, or ask RushBot what to eat tonight.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link to="/explore" className="rounded-full border-[1.5px] border-[#111014] bg-[#111014] px-6 py-3 text-xs font-extrabold uppercase tracking-wider text-[#FDE067] fr-pop">
                Order Now
              </Link>
              <Link to="/customer" className="rounded-full border-[1.5px] border-[#111014] bg-white px-6 py-3 text-xs font-extrabold uppercase tracking-wider fr-pop">
                Customer Hub
              </Link>
            </div>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!email.includes("@")) { toast.error("Enter a valid email"); return; }
              toast.success("You're on the FoodRush drop list!");
              setEmail("");
            }}
            className="lg:col-span-5 rounded-2xl border-[1.5px] border-[#111014] bg-white p-6 shadow-[6px_6px_0_#111014] space-y-3"
          >
            <p className="eyebrow text-[#E63B2E]">Weekly Drop List</p>
            <p className="text-sm font-bold">New kitchens & secret coupon codes every Friday.</p>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                className="flex-1 rounded-lg border-[1.5px] border-[#111014] px-3 py-2 text-sm focus:outline-none"
              />
              <button type="submit" className="rounded-lg border-[1.5px] border-[#111014] bg-[#1B47F5] px-4 py-2 text-xs font-extrabold uppercase text-white cursor-pointer">
                Join
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

import { useMemo, useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowRight, ArrowUpRight, MapPin, Plus, Search, Star } from "lucide-react";
import { toast } from "sonner";
import { useFoodRush } from "@/context/foodrush-store";
import { FOOD_CATEGORIES, HERO_IMAGE } from "@/data/mock-data";
import { VegBadge } from "@/components/common/status-badge";

export const Route = createFileRoute("/")({
  component: EditorialLandingPage,
});

const CITIES = ["Bengaluru", "Hyderabad", "Mumbai", "Delhi", "Pune", "Chennai"];

const MOODS = [
  { id: "comfort", label: "Warm & Comforting", note: "Slow-simmered gravies, broths & rice bowls", match: (m: { category: string }) => m.category === "Biryani" || m.category === "North Indian" },
  { id: "morning", label: "Slow Morning", note: "Crisp dosas, idlis & freshly brewed coffee", match: (m: { category: string }) => m.category === "South Indian" || m.category === "Beverages" },
  { id: "light", label: "Fresh & Light", note: "Balanced grain bowls & vibrant greens", match: (m: { category: string }) => m.category === "Healthy" || m.category === "Chaat" },
  { id: "evening", label: "Evening Table", note: "Woodfire crusts, wok noodles & sharing plates", match: (m: { category: string }) => m.category === "Pizza" || m.category === "Chinese" || m.category === "Pasta" },
  { id: "sweet", label: "Sweet Pause", note: "Small-batch pastries, chocolate & gelato", match: (m: { category: string }) => m.category === "Desserts" },
] as const;

const QUOTES = [
  {
    text: "It doesn't feel like scrolling an app — it feels like choosing from a thoughtfully edited dining guide.",
    author: "Ananya Deshmukh",
    meta: "Product Designer, Bengaluru",
  },
  {
    text: "Friday office lunches went from chaotic spreadsheets to one calm, shared table with Group Ordering.",
    author: "Vikramaditya Rao",
    meta: "Engineering Lead, Hyderabad",
  },
  {
    text: "Eco-certified kitchens and crisp packaging mean the food arrives with the same care it left the pan.",
    author: "Priya Menon",
    meta: "Culinary Writer, Kochi",
  },
];

function EditorialLandingPage() {
  const { state, addToCart, setActiveCity } = useFoodRush();
  const navigate = useNavigate();
  const [searchText, setSearchText] = useState("");
  const [activeMood, setActiveMood] = useState<string>("comfort");
  const [newsletterEmail, setNewsletterEmail] = useState("");

  const approvedRestaurants = useMemo(
    () => state.restaurants.filter((r) => r.approvalStatus === "approved"),
    [state.restaurants],
  );

  const leadDish = state.menuItems[0]!;
  const sideDishes = useMemo(() => state.menuItems.filter((m) => m.isTrending).slice(0, 3), [state.menuItems]);
  const moodObj = MOODS.find((m) => m.id === activeMood) ?? MOODS[0];
  const moodDishes = useMemo(
    () => state.menuItems.filter((m) => moodObj.match(m)).slice(0, 4),
    [state.menuItems, moodObj],
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    navigate({ to: "/explore", search: searchText ? { q: searchText } : undefined } as never);
  };

  const handleNewsletter = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.includes("@")) {
      toast.error("Please enter a valid email address");
      return;
    }
    toast.success("Subscribed to the FoodRush Journal.");
    setNewsletterEmail("");
  };

  return (
    <div className="bg-background text-foreground">
      {/* HERO — Magazine Cover Asymmetrical Layout */}
      <section className="mx-auto max-w-7xl px-5 pb-20 pt-10 sm:px-8 lg:pb-28 lg:pt-14">
        <div className="grid items-end gap-12 lg:grid-cols-12">
          {/* Left Typographic Column */}
          <div className="lg:col-span-6 space-y-8 animate-editorial">
            <p className="eyebrow flex items-center gap-2">
              <span className="h-px w-8 bg-[#CB917C]" />
              Issue 01 · {state.activeCity}
            </p>

            <h1 className="font-display text-[3.4rem] leading-[0.98] tracking-tight text-foreground sm:text-[4.8rem] lg:text-[5.5rem]">
              Good food.
              <br />
              Good mood.
              <br />
              <span className="italic text-[#77736B]">Everywhere.</span>
            </h1>

            <p className="max-w-md text-base leading-relaxed text-muted-foreground">
              Discover exceptional flavours, neighbourhood favourites, and memorable meals delivered with care.
            </p>

            {/* Refined Minimal Search Bar */}
            <form
              onSubmit={handleSearch}
              className="flex flex-col gap-3 border-b border-foreground/25 pb-3 sm:flex-row sm:items-center max-w-lg"
            >
              <div className="flex items-center gap-1.5 shrink-0 pr-3 sm:border-r border-border">
                <MapPin className="size-3.5 text-[#CB917C]" />
                <select
                  value={state.activeCity}
                  onChange={(e) => setActiveCity(e.target.value)}
                  className="bg-transparent text-xs font-semibold uppercase tracking-[0.08em] text-foreground focus:outline-none cursor-pointer"
                  aria-label="Select city"
                >
                  {CITIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>
              <div className="flex flex-1 items-center gap-2">
                <Search className="size-3.5 text-muted-foreground shrink-0" />
                <input
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search dishes or kitchens…"
                  className="w-full bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="shrink-0 inline-flex items-center gap-1.5 rounded-full bg-foreground px-5 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] text-background transition-opacity hover:opacity-85"
              >
                Explore <ArrowRight className="size-3" />
              </button>
            </form>

            {/* Quiet Hero Links */}
            <div className="flex flex-wrap items-center gap-6 pt-1 text-xs font-medium text-muted-foreground">
              <Link to="/restaurants" className="text-foreground underline underline-offset-4 hover:opacity-75">
                Browse {approvedRestaurants.length} kitchens
              </Link>
              <Link to="/offers" className="hover:text-foreground transition-colors">
                Seasonal offers
              </Link>
              <span>Avg. 24 min · Eco-packed</span>
            </div>
          </div>

          {/* Right Photographic Composition */}
          <div className="relative lg:col-span-6">
            <div className="overflow-hidden rounded-[6px] bg-secondary animate-clip-reveal">
              <img
                src={HERO_IMAGE}
                alt="Editorial food spread curated on FoodRush"
                className="h-[380px] w-full object-cover sm:h-[520px] editorial-image"
              />
            </div>
            {/* Quiet Editorial Caption Element */}
            <div className="mt-4 flex items-center justify-between border-t border-border pt-3 text-xs text-muted-foreground sm:absolute sm:-left-10 sm:bottom-8 sm:mt-0 sm:w-64 sm:flex-col sm:items-start sm:gap-1 sm:border sm:border-border sm:bg-card sm:p-4 sm:shadow-sm">
              <span className="eyebrow text-[#819578]">Now Delivering</span>
              <p className="font-display text-lg text-foreground leading-snug">
                {approvedRestaurants.length} neighbourhood kitchens open today.
              </p>
              <span className="text-[11px] text-muted-foreground">Estimated arrival 20–32 min</span>
            </div>
          </div>
        </div>
      </section>

      {/* A. THE DAILY CRAVING — Asymmetrical Editorial Showcase */}
      <section className="border-t border-border bg-secondary/50 py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="eyebrow">A · Featured Today</p>
              <h2 className="mt-2 font-display text-4xl sm:text-5xl">The Daily Craving</h2>
            </div>
            <Link to="/explore" className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-[0.12em] text-foreground underline underline-offset-4">
              All Dishes <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <div className="grid gap-10 lg:grid-cols-12">
            {/* Large Hero Feature Dish */}
            <div className="group lg:col-span-7 flex flex-col">
              <div className="overflow-hidden rounded-[6px] bg-card">
                <img
                  src={leadDish.image}
                  alt={leadDish.name}
                  className="h-[340px] w-full object-cover sm:h-[460px] editorial-image"
                />
              </div>
              <div className="mt-5 flex flex-wrap items-start justify-between gap-4 border-b border-border pb-5">
                <div className="max-w-lg">
                  <div className="flex items-center gap-2 mb-1.5">
                    <VegBadge isVeg={leadDish.isVeg} />
                    <span className="eyebrow">Chef's Selection · {leadDish.prepMinutes} min</span>
                  </div>
                  <h3 className="font-display text-3xl text-foreground">{leadDish.name}</h3>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{leadDish.description}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className="font-display text-2xl">₹{leadDish.price}</span>
                  <button
                    onClick={() => addToCart(leadDish)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-foreground px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.1em] text-background transition-opacity hover:opacity-85"
                  >
                    <Plus className="size-3" /> Add to Basket
                  </button>
                </div>
              </div>
            </div>

            {/* Stacked Editorial Side Picks */}
            <div className="lg:col-span-5 flex flex-col divide-y divide-border">
              {sideDishes.map((dish, idx) => (
                <div key={dish.id} className="group flex gap-5 py-6 first:pt-0">
                  <div className="size-28 shrink-0 overflow-hidden rounded-[6px] bg-card">
                    <img src={dish.image} alt={dish.name} loading="lazy" className="h-full w-full object-cover editorial-image" />
                  </div>
                  <div className="flex flex-1 flex-col justify-between min-w-0">
                    <div>
                      <span className="eyebrow">0{idx + 2} · {dish.category}</span>
                      <h3 className="mt-1 font-display text-xl leading-snug">{dish.name}</h3>
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{dish.description}</p>
                    </div>
                    <div className="mt-2 flex items-center justify-between">
                      <span className="text-sm font-semibold">₹{dish.price}</span>
                      <button
                        onClick={() => addToCart(dish)}
                        className="text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground underline underline-offset-4 hover:text-[#CB917C] transition-colors"
                      >
                        Add +
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* B. DISCOVER YOUR TABLE — Staggered Photographic Composition */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="grid items-start gap-12 lg:grid-cols-12">
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-28">
            <p className="eyebrow">B · Curated Kitchens</p>
            <h2 className="font-display text-4xl sm:text-5xl leading-[1.05]">Discover Your Table</h2>
            <p className="text-sm leading-relaxed text-muted-foreground">
              Independent kitchens chosen for craft, regional honesty, and packaging that honours the dish inside.
            </p>
            <Link
              to="/restaurants"
              className="inline-flex items-center gap-2 rounded-full border border-foreground px-5 py-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors hover:bg-foreground hover:text-background"
            >
              View Directory <ArrowRight className="size-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-8 grid gap-8 sm:grid-cols-2">
            {approvedRestaurants.slice(0, 4).map((rest, idx) => (
              <Link
                key={rest.id}
                to="/restaurants/$id"
                params={{ id: rest.id }}
                className={`group block ${idx % 2 === 1 ? "sm:mt-12" : ""}`}
              >
                <div className="overflow-hidden rounded-[6px] bg-secondary">
                  <img
                    src={rest.bannerImage}
                    alt={rest.name}
                    loading="lazy"
                    className={`w-full object-cover editorial-image ${idx % 2 === 0 ? "h-72" : "h-64"}`}
                  />
                </div>
                <div className="mt-3.5 flex items-baseline justify-between gap-2">
                  <h3 className="font-display text-2xl group-hover:underline underline-offset-4">{rest.name}</h3>
                  <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground shrink-0">
                    <Star className="size-3 fill-[#CB917C] text-[#CB917C]" /> {rest.rating}
                  </span>
                </div>
                <p className="mt-1 text-xs uppercase tracking-[0.1em] text-muted-foreground">
                  {rest.cuisine} · {rest.deliveryMinutes} min · ₹{rest.priceForTwo} for two
                </p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* C. MADE FOR YOUR MOOD — Interactive Editorial Selector */}
      <section className="border-y border-border bg-card py-20 lg:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="mb-10 max-w-2xl">
            <p className="eyebrow">C · Mood Pairing</p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl">Made for Your Mood</h2>
            <p className="mt-2 text-sm text-muted-foreground">{moodObj.note}</p>
          </div>

          <div className="mb-10 flex flex-wrap gap-2">
            {MOODS.map((m) => (
              <button
                key={m.id}
                onClick={() => setActiveMood(m.id)}
                className={`rounded-full px-5 py-2 text-xs font-medium tracking-wide transition-all cursor-pointer ${
                  activeMood === m.id
                    ? "bg-[#A6B49A]/35 text-foreground border border-[#819578]"
                    : "border border-border text-muted-foreground hover:border-foreground/40 hover:text-foreground"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {moodDishes.map((dish) => (
              <div key={dish.id} className="group flex flex-col">
                <div className="overflow-hidden rounded-[6px] bg-secondary">
                  <img src={dish.image} alt={dish.name} loading="lazy" className="h-52 w-full object-cover editorial-image" />
                </div>
                <div className="mt-3 flex items-center gap-1.5">
                  <VegBadge isVeg={dish.isVeg} />
                  <span className="truncate font-display text-xl">{dish.name}</span>
                </div>
                <div className="mt-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span>₹{dish.price} · {dish.prepMinutes} min</span>
                  <button
                    onClick={() => addToCart(dish)}
                    className="font-semibold text-foreground underline underline-offset-4 hover:text-[#CB917C]"
                  >
                    Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* D. THE NEIGHBOURHOOD EDIT — Hairline Magazine Index */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-24">
        <div className="mb-10 flex items-end justify-between gap-4">
          <div>
            <p className="eyebrow">D · Index</p>
            <h2 className="mt-2 font-display text-4xl sm:text-5xl">The Neighbourhood Edit</h2>
          </div>
          <span className="hidden eyebrow sm:block">{state.activeCity} Edition</span>
        </div>

        <div className="divide-y divide-border border-y border-border">
          {approvedRestaurants.slice(0, 6).map((rest, idx) => (
            <Link
              key={rest.id}
              to="/restaurants/$id"
              params={{ id: rest.id }}
              className="group grid items-center gap-4 py-5 transition-colors hover:bg-secondary/50 sm:grid-cols-12 px-2"
            >
              <span className="hidden text-xs font-medium text-muted-foreground sm:col-span-1 sm:block">
                0{idx + 1}
              </span>
              <span className="font-display text-2xl sm:col-span-4 group-hover:translate-x-1 transition-transform">
                {rest.name}
              </span>
              <span className="text-xs uppercase tracking-[0.12em] text-muted-foreground sm:col-span-3">
                {rest.cuisine}
              </span>
              <span className="text-xs text-muted-foreground sm:col-span-2">
                {rest.deliveryMinutes} min · ★ {rest.rating}
              </span>
              <span className="flex justify-end text-xs font-semibold sm:col-span-2">
                <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-foreground transition-colors" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* E. LITTLE THINGS, BIG FLAVOURS — Horizontal Categories */}
      <section className="bg-secondary/60 py-16 border-t border-border">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-2">E · Pantry & Plates</p>
          <h2 className="font-display text-3xl sm:text-4xl mb-8">Little Things, Big Flavours</h2>
          <div className="flex gap-6 overflow-x-auto scrollbar-hide pb-2">
            {FOOD_CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to="/explore"
                className="group flex shrink-0 flex-col items-center gap-3 text-center"
              >
                <div className="size-24 overflow-hidden rounded-full border border-border bg-card p-1">
                  <img src={cat.image} alt={cat.label} loading="lazy" className="h-full w-full rounded-full object-cover editorial-image" />
                </div>
                <span className="text-xs font-medium tracking-wide text-foreground/85 group-hover:underline underline-offset-4">
                  {cat.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* F. THE FOODRUSH PROMISE — Minimal Numbered Manifesto */}
      <section className="mx-auto max-w-7xl px-5 py-20 sm:px-8 lg:py-28">
        <div className="mb-12">
          <p className="eyebrow">F · Our Standards</p>
          <h2 className="mt-2 font-display text-4xl sm:text-5xl">The FoodRush Promise</h2>
        </div>
        <div className="grid gap-10 md:grid-cols-3 border-t border-border pt-10">
          {[
            { num: "I", title: "Craft Over Speed", desc: "We partner with kitchens that cook to order — no shortcuts, no ghost-kitchen sprawl." },
            { num: "II", title: "Thoughtful Packaging", desc: "Eco-certified partners marked clearly, with illustrative packaging savings tracked in your account." },
            { num: "III", title: "Calm Transparency", desc: "Clear taxes, honest ETAs, and live step-by-step order visibility across every stage." },
          ].map((item) => (
            <div key={item.num} className="space-y-3">
              <span className="font-display text-3xl text-[#CB917C]">{item.num}</span>
              <h3 className="font-display text-2xl">{item.title}</h3>
              <p className="text-sm leading-relaxed text-muted-foreground">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* G. A TASTE WORTH REMEMBERING — Editorial Pull-Quotes */}
      <section className="border-t border-border bg-card py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-2">G · Notes from Diners</p>
          <h2 className="font-display text-4xl sm:text-5xl mb-12">A Taste Worth Remembering</h2>
          <div className="grid gap-10 md:grid-cols-3">
            {QUOTES.map((q) => (
              <blockquote key={q.author} className="flex flex-col justify-between border-l border-[#E9DDAF] pl-6">
                <p className="font-display text-xl leading-snug text-foreground">“{q.text}”</p>
                <footer className="mt-6 text-xs">
                  <p className="font-semibold text-foreground">{q.author}</p>
                  <p className="text-muted-foreground">{q.meta}</p>
                </footer>
              </blockquote>
            ))}
          </div>
        </div>
      </section>

      {/* H. YOUR NEXT FAVOURITE MEAL — Soft Oat Closing Invitation */}
      <section className="border-t border-border bg-[#E9DDAF]/35 py-20 lg:py-24">
        <div className="mx-auto grid max-w-7xl items-end gap-10 px-5 sm:px-8 lg:grid-cols-12">
          <div className="lg:col-span-7 space-y-4">
            <p className="eyebrow">H · Closing Note</p>
            <h2 className="font-display text-4xl sm:text-6xl leading-[1.02]">
              Your next favourite meal is one calm tap away.
            </h2>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 rounded-full bg-foreground px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-background hover:opacity-85 transition-opacity"
              >
                Explore the Menu <ArrowRight className="size-3.5" />
              </Link>
              <Link
                to="/customer"
                className="inline-flex items-center gap-2 rounded-full border border-foreground/30 bg-card px-6 py-3 text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:bg-background transition-colors"
              >
                Open My Journal
              </Link>
            </div>
          </div>

          <form onSubmit={handleNewsletter} className="lg:col-span-5 space-y-3">
            <p className="eyebrow">Weekly Dispatch</p>
            <p className="text-sm text-muted-foreground">Seasonal menus, quiet offers, and new kitchen openings.</p>
            <div className="flex items-center gap-3 border-b border-foreground/35 pb-2">
              <input
                type="email"
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="your@email.com"
                className="flex-1 bg-transparent text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
              />
              <button type="submit" className="text-xs font-semibold uppercase tracking-[0.12em] text-foreground hover:text-[#CB917C]">
                Subscribe
              </button>
            </div>
          </form>
        </div>
      </section>
    </div>
  );
}

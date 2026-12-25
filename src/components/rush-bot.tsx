import { useMemo, useState } from "react";
import { Bot, Send, ShoppingBag, Sparkles, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { useFoodRush } from "@/context/foodrush-store";
import type { MenuItem } from "@/types/foodrush";
import { VegBadge } from "@/components/common/status-badge";

interface ChatMsg {
  id: string;
  sender: "bot" | "user";
  text: string;
  suggestions?: MenuItem[];
}

const QUICK_PROMPTS = [
  "Suggest veg meals under ₹250",
  "Best biryani nearby?",
  "High-protein dinner ideas",
  "Sweet dessert cravings",
  "How do RushPoints work?",
];

export function RushBot() {
  const { state, addToCart } = useFoodRush();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: "welcome",
      sender: "bot",
      text: "Hi! I'm RushBot, your FoodRush demo assistant. Tell me what you're craving, your budget, or dietary preference and I'll pick dishes for you!",
    },
  ]);

  const topDishes = useMemo(() => state.menuItems.slice(0, 40), [state.menuItems]);

  const respond = (rawText: string) => {
    const q = rawText.trim().toLowerCase();
    let reply = "Here are a few top-rated picks trending right now on FoodRush:";
    let picks: MenuItem[] = [];

    if (q.includes("veg") && (q.includes("250") || q.includes("budget") || q.includes("cheap"))) {
      reply = "Great choice! Here are delicious vegetarian dishes under ₹250:";
      picks = topDishes.filter((m) => m.isVeg && m.price <= 250).slice(0, 3);
    } else if (q.includes("veg")) {
      reply = "Here are our highest-rated vegetarian favorites:";
      picks = topDishes.filter((m) => m.isVeg).sort((a, b) => b.rating - a.rating).slice(0, 3);
    } else if (q.includes("biryani")) {
      reply = "Nothing beats a saffron dum biryani! Check out these crowd favorites:";
      picks = topDishes.filter((m) => m.category === "Biryani" || m.name.toLowerCase().includes("biryani")).slice(0, 3);
    } else if (q.includes("protein") || q.includes("healthy") || q.includes("gym") || q.includes("diet")) {
      reply = "Fuel up smart with these lighter, high-protein bowls and dishes:";
      picks = topDishes.filter((m) => m.category === "Healthy" || m.calories < 450).slice(0, 3);
    } else if (q.includes("dessert") || q.includes("sweet") || q.includes("cake") || q.includes("chocolate")) {
      reply = "Sweet tooth calling! Here are our top-rated desserts:";
      picks = topDishes.filter((m) => m.category === "Desserts").slice(0, 3);
    } else if (q.includes("pizza") || q.includes("italian") || q.includes("pasta")) {
      reply = "Fresh out of the woodfire oven — here are top Italian picks:";
      picks = topDishes.filter((m) => m.category === "Pizza" || m.category === "Pasta").slice(0, 3);
    } else if (q.includes("loyalty") || q.includes("point") || q.includes("reward")) {
      reply = "You earn RushPoints on every order (plus +25 bonus points for eco-packed restaurants!). Unlock Silver, Gold (1,000+ pts), and Platinum (2,500+ pts) tiers for exclusive vouchers. Visit your Customer Portal → Rewards tab to redeem.";
    } else if (q.includes("coupon") || q.includes("offer") || q.includes("discount")) {
      reply = "Try code WELCOME50 (50% off up to ₹150) or FESTIVE20 (20% off orders above ₹349). Head to the Offers page to copy more!";
    } else if (q.includes("track") || q.includes("order")) {
      reply = "You can track live delivery steps with our simulated route map under My Orders. Click any active order to advance demo stages!";
    } else {
      picks = [...topDishes].sort((a, b) => b.rating - a.rating).slice(0, 3);
    }

    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, sender: "user", text: rawText },
      { id: `b-${Date.now() + 1}`, sender: "bot", text: reply, ...(picks.length > 0 ? { suggestions: picks } : {}) },
    ]);
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;
    respond(input.trim());
    setInput("");
  };

  return (
    <>
      {open && (
        <div className="fixed bottom-20 right-4 z-50 flex w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl animate-in slide-in-from-bottom-4 duration-200 sm:right-6">
          {/* Header */}
          <div className="flex items-center justify-between bg-[#302E2A] px-4 py-3 text-[#FAF9F6]">
            <div className="flex items-center gap-2.5">
              <div className="flex size-8 items-center justify-center rounded-full bg-[#A6B49A] text-[#302E2A]">
                <Bot className="size-4" />
              </div>
              <div>
                <p className="text-sm font-semibold leading-tight flex items-center gap-1.5">
                  RushBot <Sparkles className="size-3 text-[#E9DDAF]" />
                </p>
                <p className="text-[10px] uppercase tracking-widest text-[#FAF9F6]/65">Taste Concierge · Demo</p>
              </div>
            </div>
            <button onClick={() => setOpen(false)} className="rounded-lg p-1 text-white/70 hover:bg-white/10 hover:text-white" aria-label="Close RushBot">
              <X className="size-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex max-h-80 flex-col gap-3 overflow-y-auto p-4 bg-muted/20">
            {messages.map((m) => (
              <div key={m.id} className={`flex flex-col ${m.sender === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
                    m.sender === "user"
                      ? "bg-primary text-primary-foreground rounded-br-sm"
                      : "bg-card border border-border text-foreground rounded-bl-sm shadow-sm"
                  }`}
                >
                  {m.text}
                </div>
                {m.suggestions && m.suggestions.length > 0 && (
                  <div className="mt-2 flex w-full flex-col gap-2">
                    {m.suggestions.map((dish) => (
                      <div key={dish.id} className="flex items-center gap-2.5 rounded-xl border border-border bg-card p-2 shadow-sm">
                        <img src={dish.image} alt={dish.name} className="size-11 rounded-lg object-cover shrink-0" />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1">
                            <VegBadge isVeg={dish.isVeg} />
                            <p className="truncate text-xs font-semibold">{dish.name}</p>
                          </div>
                          <p className="text-[11px] text-muted-foreground">₹{dish.price} · ★ {dish.rating}</p>
                        </div>
                        <button
                          onClick={() => addToCart(dish)}
                          className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary hover:bg-primary hover:text-white transition-colors"
                          aria-label={`Add ${dish.name} to cart`}
                        >
                          <ShoppingBag className="size-3.5" />
                        </button>
                      </div>
                    ))}
                    <Link to="/explore" onClick={() => setOpen(false)} className="text-[11px] font-medium text-primary hover:underline pl-1">
                      Explore full menu →
                    </Link>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Quick prompts */}
          <div className="flex gap-1.5 overflow-x-auto border-t border-border bg-card px-3 py-2 scrollbar-hide">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                onClick={() => respond(prompt)}
                className="shrink-0 rounded-full border border-border bg-muted/50 px-2.5 py-1 text-[11px] font-medium text-foreground/80 hover:border-primary/40 hover:bg-primary/5 hover:text-primary transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>

          {/* Input */}
          <form onSubmit={handleSend} className="flex items-center gap-2 border-t border-border bg-card p-2.5">
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for veg meals, biryani, offers…"
              className="flex-1 rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
            />
            <button
              type="submit"
              className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground hover:bg-primary/90 transition-colors"
              aria-label="Send message"
            >
              <Send className="size-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-4 z-40 flex items-center gap-2 rounded-full border border-[#302E2A]/15 bg-[#302E2A] px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.12em] text-[#FAF9F6] shadow-lg transition-all duration-300 hover:bg-[#46433E] sm:right-6"
        aria-label="Toggle RushBot food assistant"
      >
        {open ? <X className="size-3.5" /> : <Bot className="size-3.5 text-[#E9DDAF]" />}
        <span className="hidden sm:inline">{open ? "Close" : "Concierge"}</span>
      </button>
    </>
  );
}

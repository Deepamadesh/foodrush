import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Check, Copy, Sparkles, Tag } from "lucide-react";
import { useFoodRush } from "@/context/foodrush-store";

export const Route = createFileRoute("/offers")({
  component: OffersPage,
});

function OffersPage() {
  const { state, applyCoupon } = useFoodRush();
  const [copied, setCopied] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("all");

  const offers = state.coupons.filter(
    (c) => c.isActive && (filter === "all" || c.scope === filter),
  );

  const handleApply = (code: string) => {
    navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(code);
    applyCoupon(code);
    setTimeout(() => setCopied(null), 2000);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 space-y-6">
      <div className="rounded-3xl bg-gradient-to-r from-navy-deep to-orange-950 p-8 text-white">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-xs font-bold text-orange-200">
          <Sparkles className="size-3.5" /> Smart Offer Engine
        </span>
        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Exclusive FoodRush Offers</h1>
        <p className="mt-2 max-w-xl text-sm text-white/75">
          Save big on your next craving with first-order specials, festival discounts, restaurant promos, and member-only rewards.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {[
          ["all", "All Offers"],
          ["first_order", "First Order"],
          ["platform", "Platform Deals"],
          ["restaurant", "Restaurant Specific"],
          ["loyalty", "Member Exclusive"],
        ].map(([id, label]) => (
          <button
            key={id}
            onClick={() => setFilter(id!)}
            className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-colors ${
              filter === id ? "bg-primary text-white" : "border border-border bg-card hover:bg-muted"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {offers.map((cp) => (
          <div key={cp.id} className="flex flex-col justify-between rounded-2xl border border-dashed border-primary/40 bg-card p-5 shadow-sm hover:shadow-md transition-shadow">
            <div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-2.5 py-0.5 text-[10px] font-bold uppercase text-primary">
                  <Tag className="size-3" /> {cp.scope.replace("_", " ")}
                </span>
                <span className="text-[11px] text-muted-foreground">Valid till {cp.validUntil}</span>
              </div>
              <h2 className="mt-3 text-xl font-extrabold">{cp.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground leading-relaxed">{cp.description}</p>
              <div className="mt-3 flex flex-wrap gap-2 text-xs text-muted-foreground">
                <span className="rounded-md bg-muted px-2 py-0.5">Min order ₹{cp.minOrder}</span>
                <span className="rounded-md bg-muted px-2 py-0.5">Max save ₹{cp.maxDiscount}</span>
                {cp.restaurantName && <span className="rounded-md bg-orange-50 px-2 py-0.5 text-primary font-medium">{cp.restaurantName}</span>}
              </div>
            </div>
            <div className="mt-5 flex items-center justify-between rounded-xl bg-muted/60 px-3.5 py-2.5">
              <span className="font-mono text-sm font-bold tracking-wider">{cp.code}</span>
              <button
                onClick={() => handleApply(cp.code)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-primary/90"
              >
                {copied === cp.code ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied === cp.code ? "Applied!" : "Apply & Copy"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

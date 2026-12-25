import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useFoodRush } from "@/context/foodrush-store";

export function FoodRushFooter() {
  const { resetDemoData } = useFoodRush();

  return (
    <footer className="border-t border-border bg-secondary text-foreground">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-4xl tracking-tight">FoodRush</span>
              <span className="size-1.5 rounded-full bg-[#CB917C]" />
            </div>
            <p className="max-w-xs text-sm text-muted-foreground leading-relaxed">
              The art of good food, delivered. Curated neighbourhood kitchens, thoughtful packaging, and calm digital craft.
            </p>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="eyebrow">Explore</p>
            <ul className="space-y-2.5 text-sm text-foreground/80">
              <li><Link to="/explore" className="hover:text-foreground hover:underline underline-offset-4">All Dishes</Link></li>
              <li><Link to="/restaurants" className="hover:text-foreground hover:underline underline-offset-4">Restaurants</Link></li>
              <li><Link to="/offers" className="hover:text-foreground hover:underline underline-offset-4">Seasonal Offers</Link></li>
              <li><Link to="/community" className="hover:text-foreground hover:underline underline-offset-4">Food Journal</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-3">
            <p className="eyebrow">Spaces</p>
            <ul className="space-y-2.5 text-sm text-foreground/80">
              <li><Link to="/customer" className="hover:text-foreground hover:underline underline-offset-4">Customer</Link></li>
              <li><Link to="/restaurant-panel" className="hover:text-foreground hover:underline underline-offset-4">Kitchen Portal</Link></li>
              <li><Link to="/delivery" className="hover:text-foreground hover:underline underline-offset-4">Courier Portal</Link></li>
              <li><Link to="/orders" className="hover:text-foreground hover:underline underline-offset-4">Order Tracking</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-3">
            <p className="eyebrow">Edition</p>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Interactive frontend edition with local browser persistence. Payments, route maps, and RushBot are simulated.
            </p>
            <button
              onClick={resetDemoData}
              className="mt-2 inline-flex items-center gap-1.5 border border-border bg-card px-3.5 py-2 text-[11px] font-semibold uppercase tracking-wider text-foreground transition-colors hover:bg-background rounded-full"
            >
              <RotateCcw className="size-3" /> Reset Demo State
            </button>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-[11px] uppercase tracking-[0.1em] text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} FoodRush — Editorial Gastronomy</p>
          <p>Prices in INR (₹)</p>
        </div>
      </div>
    </footer>
  );
}

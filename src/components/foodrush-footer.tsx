import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useFoodRush } from "@/context/foodrush-store";

export function FoodRushFooter() {
  const { resetDemoData } = useFoodRush();

  return (
    <footer className="border-t border-[#E7E2D9] bg-[#FFFFFF] text-[#2C2A27]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-12">
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display text-2xl font-medium">FoodRush</span>
              <span className="size-1.5 rounded-full bg-[#C98A73]" />
            </div>
            <p className="max-w-xs text-xs leading-relaxed text-muted-foreground">
              Curated neighbourhood dining and multi-vendor ordering built for clarity, restraint, and everyday reliability.
            </p>
            <button
              onClick={resetDemoData}
              className="mt-2 inline-flex items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-[#EAE8E4] transition-colors cursor-pointer"
            >
              <RotateCcw className="size-3" /> Reset Demo Data
            </button>
          </div>

          <div className="lg:col-span-2 space-y-2.5 text-xs">
            <p className="eyebrow">Explore</p>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/explore" className="hover:text-foreground">Dishes</Link></li>
              <li><Link to="/restaurants" className="hover:text-foreground">Restaurants</Link></li>
              <li><Link to="/offers" className="hover:text-foreground">Offers</Link></li>
              <li><Link to="/community" className="hover:text-foreground">Community</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-2 space-y-2.5 text-xs">
            <p className="eyebrow">Portals</p>
            <ul className="space-y-2 text-muted-foreground">
              <li><Link to="/customer" className="hover:text-foreground">Customer</Link></li>
              <li><Link to="/restaurant-panel" className="hover:text-foreground">Restaurant</Link></li>
              <li><Link to="/delivery" className="hover:text-foreground">Delivery</Link></li>
              <li><Link to="/orders" className="hover:text-foreground">Order Tracking</Link></li>
            </ul>
          </div>

          <div className="lg:col-span-3 space-y-2.5 text-xs">
            <p className="eyebrow">Notes</p>
            <p className="leading-relaxed text-muted-foreground">
              All prices are listed in INR (₹). Payments, route coordinates, and assistant responses are simulated locally in this demo edition.
            </p>
          </div>
        </div>

        <div className="mt-14 flex flex-col items-start justify-between gap-2 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} FoodRush</p>
          <p>Contemporary food ordering platform</p>
        </div>
      </div>
    </footer>
  );
}

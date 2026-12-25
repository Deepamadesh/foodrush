import { Link } from "@tanstack/react-router";
import { RotateCcw } from "lucide-react";
import { useFoodRush } from "@/context/foodrush-store";

export function FoodRushFooter() {
  const { resetDemoData } = useFoodRush();

  return (
    <footer className="border-t-[1.5px] border-[#111014] bg-[#230F2B] text-[#F8F7F4]">
      <div className="mx-auto max-w-7xl px-5 py-16 sm:px-8">
        <div className="grid gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6 space-y-4">
            <p className="font-display text-5xl font-extrabold tracking-tight text-[#FDE067] sm:text-6xl">
              FOODRUSH
            </p>
            <p className="max-w-sm text-sm text-white/75 leading-relaxed">
              Multi-vendor food culture built with bold color, real local kitchens, and zero boring templates.
            </p>
            <button
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-white hover:bg-[#9BE8C8] hover:text-[#111014] hover:border-[#9BE8C8] transition-colors"
            >
              <RotateCcw className="size-3.5" /> Reset Demo Data
            </button>
          </div>
          <div className="lg:col-span-3 space-y-2.5 text-sm">
            <p className="eyebrow text-[#C9B8FF]">Explore</p>
            <ul className="space-y-2 text-white/80">
              <li><Link to="/explore" className="hover:text-[#FDE067]">All Dishes</Link></li>
              <li><Link to="/restaurants" className="hover:text-[#FDE067]">Kitchens</Link></li>
              <li><Link to="/offers" className="hover:text-[#FDE067]">Hot Deals</Link></li>
              <li><Link to="/community" className="hover:text-[#FDE067]">Community Feed</Link></li>
            </ul>
          </div>
          <div className="lg:col-span-3 space-y-2.5 text-sm">
            <p className="eyebrow text-[#9BE8C8]">Portals</p>
            <ul className="space-y-2 text-white/80">
              <li><Link to="/customer" className="hover:text-[#FF8A7A]">Customer Hub</Link></li>
              <li><Link to="/restaurant-panel" className="hover:text-[#E4F0FF]">Kitchen Ops</Link></li>
              <li><Link to="/delivery" className="hover:text-[#9BE8C8]">Courier HUD</Link></li>
              <li><Link to="/orders" className="hover:text-[#FDE067]">Track Orders</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-3 border-t border-white/15 pt-6 text-xs text-white/50">
          <span>© {new Date().getFullYear()} FoodRush</span>
          <span>INR (₹) · Simulated payments, RushBot & route maps</span>
        </div>
      </div>
    </footer>
  );
}

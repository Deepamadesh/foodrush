import { Link } from "@tanstack/react-router";
import { Flame, Leaf, RotateCcw, ShieldCheck } from "lucide-react";
import { useFoodRush } from "@/context/foodrush-store";

export function FoodRushFooter() {
  const { resetDemoData } = useFoodRush();

  return (
    <footer className="border-t border-white/10 bg-navy-deep text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary">
                <Flame className="size-4 text-white" />
              </div>
              <span className="font-sans text-xl font-extrabold tracking-tight">
                Food<span className="text-primary">Rush</span>
              </span>
            </div>
            <p className="text-sm font-medium text-white/90">Cravings Delivered. Happiness Unlocked.</p>
            <p className="mt-2 text-xs text-white/55 leading-relaxed">
              Multi-portal food ordering & delivery ecosystem built with interactive mock data and LocalStorage persistence.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3">Explore</p>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/explore" className="hover:text-white transition-colors">Explore Food</Link></li>
              <li><Link to="/restaurants" className="hover:text-white transition-colors">All Restaurants</Link></li>
              <li><Link to="/offers" className="hover:text-white transition-colors">Offers & Coupons</Link></li>
              <li><Link to="/community" className="hover:text-white transition-colors">FoodRush Community</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Track Orders</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3">Portals</p>
            <ul className="space-y-2 text-sm text-white/70">
              <li><Link to="/customer" className="hover:text-white transition-colors">Customer Portal</Link></li>
              <li><Link to="/restaurant-panel" className="hover:text-white transition-colors">Restaurant Owner Portal</Link></li>
              <li><Link to="/delivery" className="hover:text-white transition-colors">Delivery Partner Portal</Link></li>
              <li><Link to="/admin-login" className="hover:text-white transition-colors">Admin Login</Link></li>
            </ul>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-white/40 mb-3">Demo Environment</p>
            <div className="space-y-2.5 text-xs text-white/60">
              <p className="flex items-center gap-2"><ShieldCheck className="size-3.5 text-emerald-400 shrink-0" /> Simulated payments, AI & route maps</p>
              <p className="flex items-center gap-2"><Leaf className="size-3.5 text-emerald-400 shrink-0" /> Sustainability stats are illustrative</p>
              <button
                onClick={resetDemoData}
                className="mt-2 inline-flex items-center gap-1.5 rounded-lg border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-medium text-white/80 hover:bg-white/10 transition-colors"
              >
                <RotateCcw className="size-3" /> Reset Demo Data
              </button>
            </div>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <p>© {new Date().getFullYear()} FoodRush. Frontend Demo Ecosystem.</p>
          <p>Prices shown in INR (₹) · Data persists locally in your browser</p>
        </div>
      </div>
    </footer>
  );
}

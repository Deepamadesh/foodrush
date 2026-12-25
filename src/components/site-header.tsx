import { useEffect, useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import {
  ChefHat,
  Flame,
  LogOut,
  Menu,
  Moon,
  Package,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { useCart } from "@/lib/cart";
import { CartDrawer } from "@/components/cart-drawer";
import { AuthModal } from "@/components/auth-modal";
import { NotificationBell } from "@/components/notification-bell";

export function SiteHeader() {
  const { user, profile, loading, signOut } = useAuth();
  const { count } = useCart();
  const navigate = useNavigate();
  const router = useRouter();
  const [cartOpen, setCartOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(() => {
    if (typeof window === "undefined") return false;
    return document.documentElement.classList.contains("dark");
  });

  useEffect(() => {
    if (dark) {
      document.documentElement.classList.add("dark");
      localStorage.setItem("foodrush-theme", "dark");
    } else {
      document.documentElement.classList.remove("dark");
      localStorage.setItem("foodrush-theme", "light");
    }
  }, [dark]);

  // Restore theme on mount
  useEffect(() => {
    const saved = localStorage.getItem("foodrush-theme");
    if (saved === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const firstName = (profile?.full_name ?? user?.email ?? "")
    .split(/[@ ]/)[0]
    ?.replace(/^\w/, (c) => c.toUpperCase());

  const currentPath = router.state.location.pathname;

  const navLinkClass = (path: string) =>
    `flex items-center gap-1.5 rounded-xl px-3 py-2 text-sm font-medium transition-all duration-200 ${
      currentPath === path || currentPath.startsWith(path + "/")
        ? "bg-primary/10 text-primary"
        : "text-foreground/70 hover:bg-muted hover:text-foreground"
    }`;

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-white/95 backdrop-blur-md supports-[backdrop-filter]:bg-white/80 shadow-sm dark:bg-navy-deep/95 dark:border-white/10">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-1 shrink-0 group">
            <div className="flex size-8 items-center justify-center rounded-lg bg-primary mr-1 shadow-sm group-hover:shadow-primary/30 transition-shadow">
              <Flame className="size-4 text-white" />
            </div>
            <span className="font-display text-2xl tracking-wide text-navy-deep dark:text-white">
              FOOD
            </span>
            <span className="font-display text-2xl tracking-wide text-primary">RUSH</span>
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-1 md:flex">
            {user && (
              <>
                <Link to="/orders" className={navLinkClass("/orders")}>
                  <Package className="size-4" /> Orders
                </Link>
                <Link to="/customer" className={navLinkClass("/customer")}>
                  <UserRound className="size-4" /> Account
                </Link>
                <Link to="/restaurant-panel" className={navLinkClass("/restaurant-panel")}>
                  <ChefHat className="size-4" /> Restaurant
                </Link>
              </>
            )}
          </nav>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            {/* Dark mode toggle */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDark((d) => !d)}
              aria-label={dark ? "Switch to light mode" : "Switch to dark mode"}
              className="hover:bg-muted transition-colors"
            >
              {dark ? <Sun className="size-4.5" /> : <Moon className="size-4.5" />}
            </Button>

            {/* Cart */}
            <Button
              variant="ghost"
              size="icon"
              className="relative hover:bg-primary/10 hover:text-primary transition-colors"
              aria-label={`Cart${count > 0 ? `, ${count} items` : ""}`}
              onClick={() => setCartOpen(true)}
            >
              <ShoppingBag className="size-5" />
              {count > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-5 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white shadow-sm animate-in zoom-in-50 duration-200">
                  {count > 9 ? "9+" : count}
                </span>
              )}
            </Button>

            {/* Notifications (authenticated only) */}
            {user && <NotificationBell />}

            {/* Auth / user */}
            {loading ? (
              <div className="h-9 w-20 animate-pulse rounded-xl bg-muted" />
            ) : user ? (
              <div className="hidden items-center gap-2 md:flex">
                <Link
                  to="/customer"
                  className="flex items-center gap-2 rounded-xl bg-muted/60 px-3 py-1.5 hover:bg-accent transition-colors border border-transparent hover:border-primary/20"
                >
                  <div className="flex size-6 items-center justify-center rounded-full bg-primary/15">
                    <UserRound className="size-3.5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{firstName || "Foodie"}</span>
                </Link>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Sign out"
                  className="hover:bg-destructive/10 hover:text-destructive transition-colors"
                  onClick={async () => {
                    await signOut();
                    navigate({ to: "/" });
                    toast("Signed out successfully");
                  }}
                >
                  <LogOut className="size-4" />
                </Button>
              </div>
            ) : (
              <Button
                variant="default"
                size="sm"
                className="hidden md:flex gap-1.5 shadow-sm shadow-primary/20 hover:shadow-primary/30 transition-shadow"
                onClick={() => setAuthOpen(true)}
              >
                Sign in
              </Button>
            )}

            {/* Mobile menu toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? "Close menu" : "Open menu"}
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="border-t border-border/60 bg-white dark:bg-navy-deep px-4 pb-4 md:hidden animate-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col gap-1 pt-3">
              {user ? (
                <>
                  <div className="flex items-center gap-3 rounded-xl bg-gradient-to-r from-primary/10 to-accent px-3 py-2.5 mb-2">
                    <div className="flex size-8 items-center justify-center rounded-full bg-primary/20">
                      <UserRound className="size-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold">{firstName || "Foodie"}</p>
                      <p className="text-xs text-muted-foreground">{user.email}</p>
                    </div>
                  </div>
                  <MobileNavLink
                    to="/orders"
                    icon={<Package className="size-4" />}
                    label="My Orders"
                    active={currentPath.startsWith("/orders")}
                    onClick={() => setMobileOpen(false)}
                  />
                  <MobileNavLink
                    to="/customer"
                    icon={<UserRound className="size-4" />}
                    label="My Account"
                    active={currentPath === "/customer"}
                    onClick={() => setMobileOpen(false)}
                  />
                  <MobileNavLink
                    to="/restaurant-panel"
                    icon={<ChefHat className="size-4" />}
                    label="Restaurant Panel"
                    active={currentPath === "/restaurant-panel"}
                    onClick={() => setMobileOpen(false)}
                  />
                  <MobileNavLink
                    to="/admin"
                    icon={<ShieldCheck className="size-4" />}
                    label="Admin Portal"
                    active={currentPath === "/admin"}
                    onClick={() => setMobileOpen(false)}
                  />
                  <button
                    onClick={async () => {
                      await signOut();
                      navigate({ to: "/" });
                      toast("Signed out successfully");
                      setMobileOpen(false);
                    }}
                    className="flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm text-destructive hover:bg-destructive/10 transition-colors mt-1"
                  >
                    <LogOut className="size-4" /> Sign out
                  </button>
                </>
              ) : (
                <div className="space-y-2 pt-1">
                  <Button
                    className="w-full"
                    onClick={() => {
                      setAuthOpen(true);
                      setMobileOpen(false);
                    }}
                  >
                    Sign in / Create account
                  </Button>
                </div>
              )}
            </nav>
          </div>
        )}
      </header>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <AuthModal open={authOpen} onClose={() => setAuthOpen(false)} />
    </>
  );
}

function MobileNavLink({
  to,
  icon,
  label,
  active,
  onClick,
}: {
  to: string;
  icon: React.ReactNode;
  label: string;
  active?: boolean;
  onClick: () => void;
}) {
  return (
    <Link
      to={to as "/"}
      onClick={onClick}
      className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
        active ? "bg-primary/10 text-primary" : "hover:bg-muted text-foreground/80"
      }`}
    >
      {icon} {label}
    </Link>
  );
}

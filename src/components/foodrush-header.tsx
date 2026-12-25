import { useEffect, useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import {
  Bell,
  Bike,
  CheckCheck,
  ChefHat,
  ChevronDown,
  Flame,
  LogOut,
  Menu,
  Moon,
  ShieldCheck,
  ShoppingBag,
  Sun,
  UserRound,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useFoodRush } from "@/context/foodrush-store";
import { FoodRushCartDrawer } from "@/components/foodrush-cart-drawer";
import type { UserRole } from "@/types/foodrush";

const PUBLIC_ROLES: UserRole[] = ["customer", "restaurant", "delivery"];

const ROLE_META: Record<UserRole, { label: string; route: string; icon: typeof UserRound; badge: string }> = {
  customer: { label: "Customer", route: "/customer", icon: UserRound, badge: "bg-orange-100 text-orange-700 dark:bg-orange-950/60 dark:text-orange-300" },
  restaurant: { label: "Restaurant", route: "/restaurant-panel", icon: ChefHat, badge: "bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300" },
  delivery: { label: "Delivery", route: "/delivery", icon: Bike, badge: "bg-sky-100 text-sky-700 dark:bg-sky-950/60 dark:text-sky-300" },
  admin: { label: "Super Admin", route: "/admin", icon: ShieldCheck, badge: "bg-violet-100 text-violet-700 dark:bg-violet-950/60 dark:text-violet-300" },
};

export function FoodRushHeader() {
  const {
    state,
    currentUser,
    cartTotals,
    unreadNotifications,
    switchRole,
    logoutDemo,
    markNotificationRead,
    markAllNotificationsRead,
  } = useFoodRush();
  const navigate = useNavigate();
  const router = useRouter();
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [dark, setDark] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("foodrush-theme");
    if (saved === "dark") {
      setDark(true);
      document.documentElement.classList.add("dark");
    }
  }, []);

  const toggleDark = () => {
    setDark((d) => {
      const next = !d;
      document.documentElement.classList.toggle("dark", next);
      localStorage.setItem("foodrush-theme", next ? "dark" : "light");
      return next;
    });
  };

  const currentPath = router.state.location.pathname;
  const activeRole = currentUser?.role ?? "customer";
  const roleInfo = ROLE_META[activeRole];
  const visibleNotifs = state.notifications
    .filter((n) => n.role === "all" || n.role === activeRole)
    .slice(0, 6);

  const navLinkClass = (path: string) =>
    `rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      currentPath === path || (path !== "/" && currentPath.startsWith(path))
        ? "bg-primary/10 text-primary"
        : "text-foreground/75 hover:bg-muted hover:text-foreground"
    }`;

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    navigate({ to: ROLE_META[role].route as "/" });
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/70 bg-background/90 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 shrink-0 group">
            <div className="flex size-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-orange-600 shadow-sm shadow-primary/25 transition-transform group-hover:scale-105">
              <Flame className="size-4.5 text-white" />
            </div>
            <div className="flex flex-col leading-none">
              <span className="font-sans text-lg font-extrabold tracking-tight text-foreground">
                Food<span className="text-primary">Rush</span>
              </span>
              <span className="hidden text-[10px] font-medium tracking-wide text-muted-foreground sm:block">
                Cravings Delivered
              </span>
            </div>
          </Link>

          {/* Desktop Public Nav */}
          <nav className="hidden items-center gap-1 lg:flex">
            <Link to="/" className={navLinkClass("/")}>Home</Link>
            <Link to="/explore" className={navLinkClass("/explore")}>Explore Food</Link>
            <Link to="/restaurants" className={navLinkClass("/restaurants")}>Restaurants</Link>
            <Link to="/offers" className={navLinkClass("/offers")}>Offers</Link>
            <Link to="/community" className={navLinkClass("/community")}>Community</Link>
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Portal Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="hidden gap-1.5 rounded-full border-border/80 sm:flex">
                  <roleInfo.icon className="size-3.5 text-primary" />
                  <span className="text-xs font-semibold">{roleInfo.label}</span>
                  <ChevronDown className="size-3 text-muted-foreground" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel className="text-xs text-muted-foreground">Switch Demo Portal</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {PUBLIC_ROLES.map((role) => {
                  const meta = ROLE_META[role];
                  const Icon = meta.icon;
                  return (
                    <DropdownMenuItem
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className="flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="size-4 text-primary" />
                        {meta.label} Portal
                      </span>
                      {activeRole === role && <span className="size-1.5 rounded-full bg-primary" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Theme toggle */}
            <Button variant="ghost" size="icon" onClick={toggleDark} aria-label="Toggle theme" className="size-9 rounded-full">
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </Button>

            {/* Notifications */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="relative size-9 rounded-full" aria-label="Notifications">
                  <Bell className="size-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute right-1 top-1 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white">
                      {unreadNotifications > 9 ? "9+" : unreadNotifications}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 p-0">
                <div className="flex items-center justify-between border-b border-border px-3.5 py-2.5">
                  <span className="text-sm font-semibold">Notifications</span>
                  <button
                    onClick={markAllNotificationsRead}
                    className="flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    <CheckCheck className="size-3.5" /> Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border/60">
                  {visibleNotifs.length === 0 ? (
                    <p className="p-4 text-center text-xs text-muted-foreground">No notifications yet.</p>
                  ) : (
                    visibleNotifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.link) navigate({ to: n.link as "/" });
                        }}
                        className={`flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left hover:bg-muted/60 transition-colors ${
                          !n.isRead ? "bg-primary/5" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-foreground">{n.title}</span>
                          <span className="text-[10px] text-muted-foreground shrink-0">{n.createdAt}</span>
                        </div>
                        <p className="text-xs text-muted-foreground line-clamp-2">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Cart button */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setCartOpen(true)}
              className="relative size-9 rounded-full"
              aria-label={`Open cart, ${cartTotals.itemCount} items`}
            >
              <ShoppingBag className="size-4.5" />
              {cartTotals.itemCount > 0 && (
                <span className="absolute -right-0.5 -top-0.5 flex size-4.5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-white shadow-sm">
                  {cartTotals.itemCount > 9 ? "9+" : cartTotals.itemCount}
                </span>
              )}
            </Button>

            {/* Auth / User button */}
            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden items-center gap-2 rounded-full border border-border bg-muted/50 py-1 pl-1 pr-3 text-xs font-semibold hover:bg-muted transition-colors md:flex">
                    <span className="flex size-7 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-white">
                      {currentUser.avatarInitials}
                    </span>
                    <span className="max-w-[90px] truncate">{currentUser.name.split(" ")[0]}</span>
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52">
                  <DropdownMenuLabel>
                    <p className="text-sm font-semibold">{currentUser.name}</p>
                    <p className="text-xs font-normal text-muted-foreground">{currentUser.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to={roleInfo.route as "/"}>Open {roleInfo.label} Portal</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/orders">My Orders</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/checkout">Checkout</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logoutDemo} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 size-4" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <div className="hidden items-center gap-2 md:flex">
                <Button variant="ghost" size="sm" asChild><Link to="/login">Login</Link></Button>
                <Button size="sm" asChild className="rounded-full px-4"><Link to="/register">Get Started</Link></Button>
              </div>
            )}

            {/* Mobile Menu Toggle */}
            <Button
              variant="ghost"
              size="icon"
              className="size-9 rounded-full lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileOpen && (
          <div className="border-t border-border bg-card px-4 pb-5 pt-3 lg:hidden animate-in slide-in-from-top-2 duration-200">
            <nav className="flex flex-col gap-1">
              {[
                ["/", "Home"],
                ["/explore", "Explore Food"],
                ["/restaurants", "Restaurants"],
                ["/offers", "Offers"],
                ["/community", "Community"],
                ["/orders", "My Orders"],
              ].map(([to, label]) => (
                <Link
                  key={to}
                  to={to as "/"}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-xl px-3 py-2 text-sm font-medium hover:bg-muted"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-3 border-t border-border pt-3">
              <p className="px-3 pb-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                Switch Portal (Demo)
              </p>
              <div className="grid grid-cols-2 gap-2">
                {PUBLIC_ROLES.map((role) => {
                  const meta = ROLE_META[role];
                  const Icon = meta.icon;
                  return (
                    <button
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className={`flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                        activeRole === role ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"
                      }`}
                    >
                      <Icon className="size-3.5" />
                      {meta.label}
                    </button>
                  );
                })}
              </div>
            </div>
            {!currentUser && (
              <div className="mt-3 flex gap-2">
                <Button variant="outline" className="flex-1" asChild onClick={() => setMobileOpen(false)}>
                  <Link to="/login">Login</Link>
                </Button>
                <Button className="flex-1" asChild onClick={() => setMobileOpen(false)}>
                  <Link to="/register">Get Started</Link>
                </Button>
              </div>
            )}
          </div>
        )}
      </header>

      <FoodRushCartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

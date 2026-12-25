import { useEffect, useState } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import {
  Bell,
  Bike,
  CheckCheck,
  ChefHat,
  ChevronDown,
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

const ROLE_META: Record<UserRole, { label: string; route: string; icon: typeof UserRound }> = {
  customer: { label: "Customer", route: "/customer", icon: UserRound },
  restaurant: { label: "Kitchen", route: "/restaurant-panel", icon: ChefHat },
  delivery: { label: "Courier", route: "/delivery", icon: Bike },
  admin: { label: "Admin", route: "/admin", icon: ShieldCheck },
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

  const navLinkClass = (path: string) => {
    const isActive = currentPath === path || (path !== "/" && currentPath.startsWith(path));
    return `relative py-1 text-[12px] font-medium uppercase tracking-[0.12em] transition-colors ${
      isActive ? "text-foreground" : "text-muted-foreground hover:text-foreground"
    }`;
  };

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    navigate({ to: ROLE_META[role].route as "/" });
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/92 backdrop-blur-md">
        <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 sm:px-8">
          {/* Editorial Wordmark */}
          <Link to="/" className="flex items-baseline gap-1.5 shrink-0">
            <span className="font-display text-[26px] tracking-tight text-foreground">
              FoodRush
            </span>
            <span className="size-1.5 rounded-full bg-[#CB917C] inline-block" aria-hidden="true" />
          </Link>

          {/* Minimal Center Navigation */}
          <nav className="hidden items-center gap-8 lg:flex">
            {[
              ["/", "Home"],
              ["/explore", "Dishes"],
              ["/restaurants", "Restaurants"],
              ["/offers", "Offers"],
              ["/community", "Journal"],
            ].map(([to, label]) => {
              const isActive = currentPath === to || (to !== "/" && currentPath.startsWith(to!));
              return (
                <Link key={to} to={to as "/"} className={navLinkClass(to!)}>
                  {label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[22px] h-px bg-foreground" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Quiet Utility Controls */}
          <div className="flex items-center gap-2 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden items-center gap-1.5 border border-border bg-card px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-foreground transition-colors hover:bg-secondary sm:flex rounded-full">
                  <roleInfo.icon className="size-3 text-[#819578]" />
                  <span>{roleInfo.label}</span>
                  <ChevronDown className="size-3 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 bg-card border-border">
                <DropdownMenuLabel className="eyebrow px-2.5 py-1.5">View Portal</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {PUBLIC_ROLES.map((role) => {
                  const meta = ROLE_META[role];
                  const Icon = meta.icon;
                  return (
                    <DropdownMenuItem
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className="flex items-center justify-between text-xs cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="size-3.5 text-[#77736B]" />
                        {meta.label}
                      </span>
                      {activeRole === role && <span className="size-1.5 rounded-full bg-[#819578]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              onClick={toggleDark}
              aria-label="Toggle theme"
              className="flex size-8 items-center justify-center rounded-full text-foreground/75 hover:bg-secondary transition-colors"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Notifications"
                  className="relative flex size-8 items-center justify-center rounded-full text-foreground/75 hover:bg-secondary transition-colors"
                >
                  <Bell className="size-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute right-1 top-1 size-2 rounded-full bg-[#CB917C]" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 bg-card border-border p-0">
                <div className="flex items-center justify-between border-b border-border px-4 py-3">
                  <span className="eyebrow">Dispatches</span>
                  <button
                    onClick={markAllNotificationsRead}
                    className="flex items-center gap-1 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                  >
                    <CheckCheck className="size-3" /> Clear all
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {visibleNotifs.length === 0 ? (
                    <p className="p-5 text-center text-xs text-muted-foreground">Quiet for now.</p>
                  ) : (
                    visibleNotifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.link) navigate({ to: n.link as "/" });
                        }}
                        className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-secondary/60 ${
                          !n.isRead ? "bg-[#F2EFE8]/70" : ""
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

            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open basket, ${cartTotals.itemCount} items`}
              className="relative flex items-center gap-1.5 rounded-full border border-foreground bg-foreground px-3.5 py-1.5 text-[11px] font-semibold uppercase tracking-[0.08em] text-background transition-opacity hover:opacity-85"
            >
              <ShoppingBag className="size-3.5" />
              <span className="hidden sm:inline">Basket</span>
              {cartTotals.itemCount > 0 && (
                <span className="rounded-full bg-[#E9DDAF] px-1.5 text-[10px] font-bold text-[#302E2A]">
                  {cartTotals.itemCount}
                </span>
              )}
            </button>

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden size-8 items-center justify-center rounded-full border border-border bg-secondary text-[11px] font-semibold text-foreground md:flex">
                    {currentUser.avatarInitials}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 bg-card border-border">
                  <DropdownMenuLabel>
                    <p className="text-xs font-semibold">{currentUser.name}</p>
                    <p className="text-[11px] font-normal text-muted-foreground">{currentUser.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to={roleInfo.route as "/"}>My {roleInfo.label} Space</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/orders">Order History</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/checkout">Checkout</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logoutDemo} className="text-destructive focus:text-destructive">
                    <LogOut className="mr-2 size-3.5" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login" className="hidden text-[12px] font-medium text-foreground underline-offset-4 hover:underline md:inline">
                Sign in
              </Link>
            )}

            <button
              className="flex size-8 items-center justify-center rounded-full lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Editorial Menu */}
        {mobileOpen && (
          <div className="border-t border-border bg-background px-5 pb-6 pt-4 lg:hidden animate-editorial">
            <nav className="flex flex-col divide-y divide-border">
              {[
                ["/", "Home"],
                ["/explore", "Dishes"],
                ["/restaurants", "Restaurants"],
                ["/offers", "Offers"],
                ["/community", "Journal"],
                ["/orders", "Order History"],
              ].map(([to, label]) => (
                <Link
                  key={to}
                  to={to as "/"}
                  onClick={() => setMobileOpen(false)}
                  className="py-3 font-display text-2xl text-foreground"
                >
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-5 grid grid-cols-3 gap-2">
              {PUBLIC_ROLES.map((role) => {
                const meta = ROLE_META[role];
                return (
                  <button
                    key={role}
                    onClick={() => handleRoleSelect(role)}
                    className={`rounded-full border px-2 py-2 text-[11px] font-semibold uppercase tracking-wider ${
                      activeRole === role ? "border-foreground bg-foreground text-background" : "border-border"
                    }`}
                  >
                    {meta.label}
                  </button>
                );
              })}
            </div>
            {!currentUser && (
              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1 rounded-full" asChild onClick={() => setMobileOpen(false)}>
                  <Link to="/login">Sign in</Link>
                </Button>
                <Button className="flex-1 rounded-full" asChild onClick={() => setMobileOpen(false)}>
                  <Link to="/register">Join</Link>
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

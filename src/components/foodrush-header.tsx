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
  restaurant: { label: "Restaurant", route: "/restaurant-panel", icon: ChefHat },
  delivery: { label: "Delivery", route: "/delivery", icon: Bike },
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
  const [badgePop, setBadgePop] = useState(false);

  useEffect(() => {
    if (cartTotals.itemCount === 0) return;
    setBadgePop(true);
    const t = setTimeout(() => setBadgePop(false), 360);
    return () => clearTimeout(t);
  }, [cartTotals.itemCount]);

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

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    navigate({ to: ROLE_META[role].route as "/" });
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-sm">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          {/* Wordmark */}
          <Link to="/" className="flex items-baseline gap-1 shrink-0">
            <span className="font-editorial text-[22px] font-medium tracking-tight text-foreground">
              FoodRush
            </span>
            <span className="size-1 rounded-full bg-[#874F56]" aria-hidden="true" />
          </Link>

          {/* Primary Navigation */}
          <nav className="hidden items-center gap-7 lg:flex">
            {[
              ["/", "Home"],
              ["/explore", "Dishes"],
              ["/restaurants", "Restaurants"],
              ["/offers", "Offers"],
              ["/community", "Community"],
            ].map(([to, label]) => {
              const isActive = currentPath === to || (to !== "/" && currentPath.startsWith(to!));
              return (
                <Link
                  key={to}
                  to={to as "/"}
                  className={`relative py-1 text-[13px] transition-colors ${
                    isActive
                      ? "font-medium text-foreground"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {label}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-[21px] h-[1.5px] bg-[#874F56]" />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Right Utilities */}
          <div className="flex items-center gap-2 sm:gap-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="hidden items-center gap-1.5 rounded-md border border-border bg-background px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:bg-secondary sm:flex cursor-pointer">
                  <roleInfo.icon className="size-3.5 text-[#874F56]" />
                  <span>{roleInfo.label}</span>
                  <ChevronDown className="size-3 text-muted-foreground" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-44 border-border bg-card">
                <DropdownMenuLabel className="eyebrow px-2.5 py-1.5">Portal</DropdownMenuLabel>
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
                        <Icon className="size-3.5 text-muted-foreground" />
                        {meta.label}
                      </span>
                      {activeRole === role && <span className="size-1.5 rounded-full bg-[#874F56]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              onClick={toggleDark}
              aria-label="Toggle theme"
              className="flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
            >
              {dark ? <Sun className="size-4" /> : <Moon className="size-4" />}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Notifications"
                  className="relative flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors"
                >
                  <Bell className="size-4" />
                  {unreadNotifications > 0 && (
                    <span className="absolute right-1.5 top-1.5 size-1.5 rounded-full bg-[#874F56]" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 border-border bg-card p-0">
                <div className="flex items-center justify-between border-b border-border px-4 py-2.5">
                  <span className="text-xs font-medium text-foreground">Notifications</span>
                  <button
                    onClick={markAllNotificationsRead}
                    className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground"
                  >
                    <CheckCheck className="size-3" /> Mark all read
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-border">
                  {visibleNotifs.length === 0 ? (
                    <p className="p-5 text-center text-xs text-muted-foreground">No notifications.</p>
                  ) : (
                    visibleNotifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.link) navigate({ to: n.link as "/" });
                        }}
                        className={`flex w-full flex-col gap-0.5 px-4 py-3 text-left transition-colors hover:bg-secondary ${
                          !n.isRead ? "bg-secondary/50" : ""
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-foreground">{n.title}</span>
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
              aria-label={`Open bag, ${cartTotals.itemCount} items`}
              className="btn-press flex items-center gap-2 rounded-full bg-[#2C2A27] px-3.5 py-1.5 text-xs font-medium text-[#FBF9F5] transition-colors hover:bg-[#C98A73] cursor-pointer"
            >
              <ShoppingBag className="size-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className={`inline-flex min-w-4 items-center justify-center rounded-full bg-[#FAF0EA] px-1 text-[10px] font-bold text-[#2C2A27] tabular-nums ${badgePop ? "animate-badge-pop" : ""}`}>
                {cartTotals.itemCount}
              </span>
            </button>

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden size-8 items-center justify-center rounded-md border border-border bg-secondary text-[11px] font-medium text-foreground md:flex cursor-pointer">
                    {currentUser.avatarInitials}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 border-border bg-card">
                  <DropdownMenuLabel>
                    <p className="text-xs font-medium">{currentUser.name}</p>
                    <p className="text-[11px] font-normal text-muted-foreground">{currentUser.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to={roleInfo.route as "/"}>{roleInfo.label} Portal</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/orders">Orders</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/checkout">Checkout</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logoutDemo} className="text-[#874F56]">
                    <LogOut className="mr-2 size-3.5" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login" className="hidden text-xs font-medium text-foreground hover:text-[#874F56] md:inline">
                Sign in
              </Link>
            )}

            <button
              className="flex size-8 items-center justify-center rounded-md lg:hidden"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </div>

        {mobileOpen && (
          <div className="border-t border-border bg-background px-5 pb-6 pt-3 lg:hidden">
            <nav className="flex flex-col divide-y divide-border">
              {[
                ["/", "Home"],
                ["/explore", "Dishes"],
                ["/restaurants", "Restaurants"],
                ["/offers", "Offers"],
                ["/community", "Community"],
                ["/orders", "Orders"],
              ].map(([to, label]) => (
                <Link key={to} to={to as "/"} onClick={() => setMobileOpen(false)} className="py-3 text-sm font-medium text-foreground">
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {PUBLIC_ROLES.map((role) => (
                <button
                  key={role}
                  onClick={() => handleRoleSelect(role)}
                  className={`rounded-md border py-2 text-xs font-medium ${
                    activeRole === role ? "border-[#874F56] bg-[#874F56] text-white" : "border-border text-foreground"
                  }`}
                >
                  {ROLE_META[role].label}
                </button>
              ))}
            </div>
          </div>
        )}
      </header>

      <FoodRushCartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}

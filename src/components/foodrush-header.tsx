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

const ROLE_META: Record<UserRole, { label: string; route: string; icon: typeof UserRound; pill: string }> = {
  customer: { label: "Customer", route: "/customer", icon: UserRound, pill: "bg-[#FF8A7A] text-[#111014]" },
  restaurant: { label: "Kitchen", route: "/restaurant-panel", icon: ChefHat, pill: "bg-[#E4F0FF] text-[#1B47F5]" },
  delivery: { label: "Courier", route: "/delivery", icon: Bike, pill: "bg-[#9BE8C8] text-[#111014]" },
  admin: { label: "Admin", route: "/admin", icon: ShieldCheck, pill: "bg-[#C9B8FF] text-[#111014]" },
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

  const handleRoleSelect = (role: UserRole) => {
    switchRole(role);
    navigate({ to: ROLE_META[role].route as "/" });
    setMobileOpen(false);
  };

  return (
    <>
      <header className="sticky top-0 z-40 border-b-[1.5px] border-[#111014] bg-[#F8F7F4]/95 text-[#111014] backdrop-blur dark:bg-[#111014]/95 dark:text-[#F8F7F4] dark:border-white/20">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
          {/* Bold Graphic Brand Mark */}
          <Link to="/" className="flex items-center gap-2 shrink-0">
            <span className="inline-flex size-8 items-center justify-center rounded-[6px] border-[1.5px] border-[#111014] bg-[#1B47F5] font-display text-lg font-extrabold text-[#FDE067]">
              F
            </span>
            <span className="font-display text-xl font-extrabold tracking-tight">
              FOODRUSH
            </span>
          </Link>

          {/* Center Pill Nav */}
          <nav className="hidden items-center gap-1 rounded-full border-[1.5px] border-[#111014]/15 bg-white p-1 dark:bg-white/10 lg:flex">
            {[
              ["/", "Home"],
              ["/explore", "Dishes"],
              ["/restaurants", "Kitchens"],
              ["/offers", "Deals"],
              ["/community", "Feed"],
            ].map(([to, label]) => {
              const isActive = currentPath === to || (to !== "/" && currentPath.startsWith(to!));
              return (
                <Link
                  key={to}
                  to={to as "/"}
                  className={`rounded-full px-3.5 py-1 text-xs font-bold uppercase tracking-wider transition-colors ${
                    isActive
                      ? "bg-[#111014] text-[#FDE067]"
                      : "text-[#111014]/70 hover:text-[#111014] dark:text-white/75"
                  }`}
                >
                  {label}
                </Link>
              );
            })}
          </nav>

          {/* Right Controls */}
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className={`hidden items-center gap-1.5 rounded-full border-[1.5px] border-[#111014] px-3 py-1 text-[11px] font-bold uppercase tracking-wider sm:flex cursor-pointer ${roleInfo.pill}`}>
                  <roleInfo.icon className="size-3" />
                  {roleInfo.label}
                  <ChevronDown className="size-3" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48 border-[1.5px] border-[#111014] bg-white text-[#111014]">
                <DropdownMenuLabel className="eyebrow text-[#58555E]">Switch Space</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {PUBLIC_ROLES.map((role) => {
                  const meta = ROLE_META[role];
                  const Icon = meta.icon;
                  return (
                    <DropdownMenuItem
                      key={role}
                      onClick={() => handleRoleSelect(role)}
                      className="flex items-center justify-between text-xs font-semibold cursor-pointer"
                    >
                      <span className="flex items-center gap-2">
                        <Icon className="size-3.5" />
                        {meta.label}
                      </span>
                      {activeRole === role && <span className="size-2 rounded-full bg-[#1B47F5]" />}
                    </DropdownMenuItem>
                  );
                })}
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              onClick={toggleDark}
              aria-label="Toggle theme"
              className="flex size-8 items-center justify-center rounded-full border border-current/20 hover:bg-[#FDE067] hover:text-[#111014] transition-colors"
            >
              {dark ? <Sun className="size-3.5" /> : <Moon className="size-3.5" />}
            </button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  aria-label="Notifications"
                  className="relative flex size-8 items-center justify-center rounded-full border border-current/20 hover:bg-[#C9B8FF] hover:text-[#111014] transition-colors"
                >
                  <Bell className="size-3.5" />
                  {unreadNotifications > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 size-2.5 rounded-full border border-white bg-[#E63B2E]" />
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 border-[1.5px] border-[#111014] bg-white p-0 text-[#111014]">
                <div className="flex items-center justify-between border-b border-[#111014]/15 bg-[#FDE067] px-3.5 py-2.5">
                  <span className="eyebrow">Alerts</span>
                  <button onClick={markAllNotificationsRead} className="flex items-center gap-1 text-[11px] font-bold">
                    <CheckCheck className="size-3" /> Read all
                  </button>
                </div>
                <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                  {visibleNotifs.length === 0 ? (
                    <p className="p-4 text-center text-xs text-slate-500">All caught up.</p>
                  ) : (
                    visibleNotifs.map((n) => (
                      <button
                        key={n.id}
                        onClick={() => {
                          markNotificationRead(n.id);
                          if (n.link) navigate({ to: n.link as "/" });
                        }}
                        className={`flex w-full flex-col gap-0.5 px-3.5 py-2.5 text-left hover:bg-[#E4F0FF] ${!n.isRead ? "bg-[#F8F7F4]" : ""}`}
                      >
                        <div className="flex justify-between gap-2 text-xs font-bold">
                          <span>{n.title}</span>
                          <span className="text-[10px] font-normal text-slate-500">{n.createdAt}</span>
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-2">{n.message}</p>
                      </button>
                    ))
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            <button
              onClick={() => setCartOpen(true)}
              aria-label={`Open bag, ${cartTotals.itemCount} items`}
              className="flex items-center gap-1.5 rounded-full border-[1.5px] border-[#111014] bg-[#E63B2E] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-white fr-pop"
            >
              <ShoppingBag className="size-3.5" />
              <span className="hidden sm:inline">Bag</span>
              <span className="rounded-full bg-[#FDE067] px-1.5 text-[10px] font-extrabold text-[#111014]">
                {cartTotals.itemCount}
              </span>
            </button>

            {currentUser ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <button className="hidden size-8 items-center justify-center rounded-full border-[1.5px] border-[#111014] bg-[#C9B8FF] text-[11px] font-extrabold text-[#111014] md:flex">
                    {currentUser.avatarInitials}
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48 border-[1.5px] border-[#111014] bg-white text-[#111014]">
                  <DropdownMenuLabel>
                    <p className="text-xs font-bold">{currentUser.name}</p>
                    <p className="text-[11px] font-normal text-slate-500">{currentUser.email}</p>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild><Link to={roleInfo.route as "/"}>{roleInfo.label} Portal</Link></DropdownMenuItem>
                  <DropdownMenuItem asChild><Link to="/orders">Orders</Link></DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logoutDemo} className="text-[#E63B2E]">
                    <LogOut className="mr-2 size-3.5" /> Sign Out
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Link to="/login" className="hidden text-xs font-bold underline md:inline">Sign in</Link>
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

        {mobileOpen && (
          <div className="border-t-[1.5px] border-[#111014] bg-[#FDE067] px-4 pb-5 pt-3 text-[#111014] lg:hidden">
            <nav className="flex flex-col divide-y divide-[#111014]/15">
              {[["/", "Home"], ["/explore", "Dishes"], ["/restaurants", "Kitchens"], ["/offers", "Deals"], ["/community", "Feed"], ["/orders", "Orders"]].map(([to, label]) => (
                <Link key={to} to={to as "/"} onClick={() => setMobileOpen(false)} className="py-2.5 font-display text-2xl font-bold">
                  {label}
                </Link>
              ))}
            </nav>
            <div className="mt-4 grid grid-cols-3 gap-2">
              {PUBLIC_ROLES.map((role) => (
                <button
                  key={role}
                  onClick={() => handleRoleSelect(role)}
                  className={`rounded-full border-[1.5px] border-[#111014] py-2 text-[11px] font-bold uppercase ${activeRole === role ? "bg-[#111014] text-[#FDE067]" : "bg-white"}`}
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

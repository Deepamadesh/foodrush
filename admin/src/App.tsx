import { useEffect, useState } from "react";
import {
  AlertCircle,
  BarChart3,
  Bike,
  CheckCircle2,
  ClipboardList,
  LayoutDashboard,
  Lock,
  LogOut,
  ShieldCheck,
  Store,
  Tag,
  Users,
  XCircle,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Tab = "overview" | "users" | "restaurants" | "partners" | "orders" | "complaints" | "coupons" | "analytics";

interface UserRow { id: string; name: string; email: string; city: string; orders: number; spent: number; status: "active" | "suspended"; }
interface RestRow { id: string; name: string; owner: string; cuisine: string; city: string; rating: number; revenue: number; status: "approved" | "pending" | "rejected"; }
interface PartnerRow { id: string; name: string; phone: string; vehicle: string; trips: number; rating: number; status: "active" | "suspended"; }
interface OrderRow { id: string; customer: string; restaurant: string; total: number; status: string; }
interface ComplaintRow { id: string; orderId: string; customer: string; restaurant: string; subject: string; description: string; status: "open" | "in_progress" | "resolved"; }
interface CouponRow { id: string; code: string; title: string; minOrder: number; uses: number; active: boolean; }

const MONTHLY = [
  { month: "Jul", revenue: 580000, orders: 2140, users: 1420 },
  { month: "Aug", revenue: 645000, orders: 2380, users: 1690 },
  { month: "Sep", revenue: 712000, orders: 2650, users: 1940 },
  { month: "Oct", revenue: 828000, orders: 3080, users: 2290 },
  { month: "Nov", revenue: 915000, orders: 3420, users: 2610 },
  { month: "Dec", revenue: 1042000, orders: 3910, users: 2980 },
];

const SEED_USERS: UserRow[] = [
  { id: "u1", name: "Aarav Sharma", email: "aarav@foodrush.in", city: "Bengaluru", orders: 24, spent: 11840, status: "active" },
  { id: "u2", name: "Diya Patel", email: "diya.p@gmail.com", city: "Bengaluru", orders: 18, spent: 8420, status: "active" },
  { id: "u3", name: "Rohan Kulkarni", email: "rohan.k@gmail.com", city: "Bengaluru", orders: 31, spent: 16240, status: "active" },
  { id: "u4", name: "Sneha Reddy", email: "sneha.r@gmail.com", city: "Hyderabad", orders: 12, spent: 5400, status: "active" },
  { id: "u5", name: "Nikhil Gupta", email: "nikhil.g@gmail.com", city: "Pune", orders: 4, spent: 1890, status: "suspended" },
  { id: "u6", name: "Kavya Menon", email: "kavya.m@gmail.com", city: "Kochi", orders: 22, spent: 10890, status: "active" },
];

const SEED_RESTAURANTS: RestRow[] = [
  { id: "r1", name: "Nizam's Royal Biryani", owner: "Farhan Siddiqui", cuisine: "Biryani", city: "Bengaluru", rating: 4.8, revenue: 842000, status: "approved" },
  { id: "r2", name: "Spice Courtyard", owner: "Harpreet Kaur", cuisine: "North Indian", city: "Bengaluru", rating: 4.7, revenue: 718000, status: "approved" },
  { id: "r3", name: "Dakshin Tiffin House", owner: "Meenakshi Iyer", cuisine: "South Indian", city: "Bengaluru", rating: 4.9, revenue: 564000, status: "approved" },
  { id: "r4", name: "Napoli Woodfire Co.", owner: "Kabir Malhotra", cuisine: "Italian", city: "Bengaluru", rating: 4.6, revenue: 695000, status: "approved" },
  { id: "r5", name: "Kebab Junction", owner: "Imran Qureshi", cuisine: "North Indian", city: "Bengaluru", rating: 4.4, revenue: 98000, status: "pending" },
  { id: "r6", name: "Coastal Spice Express", owner: "Deepak Shetty", cuisine: "South Indian", city: "Bengaluru", rating: 4.7, revenue: 84000, status: "pending" },
];

const SEED_PARTNERS: PartnerRow[] = [
  { id: "p1", name: "Karthik Verma", phone: "+91 99001 44556", vehicle: "Electric Scooter · KA-01-EV-4821", trips: 642, rating: 4.9, status: "active" },
  { id: "p2", name: "Suresh Gowda", phone: "+91 99002 55667", vehicle: "Motorbike · KA-03-MB-1942", trips: 518, rating: 4.7, status: "active" },
  { id: "p3", name: "Ravi Kumar", phone: "+91 99003 66778", vehicle: "Electric Scooter · KA-05-EV-7734", trips: 489, rating: 4.8, status: "active" },
  { id: "p4", name: "Santosh Naik", phone: "+91 99008 21223", vehicle: "Electric Scooter · KA-03-EV-2259", trips: 185, rating: 4.4, status: "suspended" },
];

const SEED_ORDERS: OrderRow[] = [
  { id: "FR-1041", customer: "Aarav Sharma", restaurant: "Nizam's Royal Biryani", total: 721, status: "out_for_delivery" },
  { id: "FR-1042", customer: "Diya Patel", restaurant: "Spice Courtyard", total: 401, status: "preparing" },
  { id: "FR-1043", customer: "Sneha Reddy", restaurant: "Dakshin Tiffin House", total: 311, status: "delivered" },
  { id: "FR-1044", customer: "Kavya Menon", restaurant: "Napoli Woodfire Co.", total: 405, status: "delivered" },
  { id: "FR-1045", customer: "Rohan Kulkarni", restaurant: "Nizam's Royal Biryani", total: 589, status: "placed" },
];

const SEED_COMPLAINTS: ComplaintRow[] = [
  { id: "c1", orderId: "FR-1066", customer: "Nikhil Gupta", restaurant: "Nizam's Royal Biryani", subject: "Order rejected after 15 mins", description: "My dessert order was cancelled due to unavailability after waiting 15 minutes.", status: "open" },
  { id: "c2", orderId: "FR-1059", customer: "Tanvi Bansal", restaurant: "Napoli Woodfire Co.", subject: "Missing garlic dip", description: "Paid ₹30 extra for garlic aioli dip but it was missing from the box.", status: "in_progress" },
  { id: "c3", orderId: "FR-1071", customer: "Varun Iyer", restaurant: "Bombay Chaat Galli", subject: "Spilled chutney in bag", description: "Minor leak from mint chutney container inside the paper bag.", status: "resolved" },
];

const SEED_COUPONS: CouponRow[] = [
  { id: "cp1", code: "WELCOME50", title: "First Order 50% Off", minOrder: 199, uses: 4120, active: true },
  { id: "cp2", code: "RUSH100", title: "Flat ₹100 Off", minOrder: 449, uses: 2890, active: true },
  { id: "cp3", code: "FESTIVE20", title: "Weekend Food Fest", minOrder: 349, uses: 3310, active: true },
  { id: "cp4", code: "GOLD150", title: "Loyalty Member Reward", minOrder: 499, uses: 890, active: true },
];

export function App() {
  const [authed, setAuthed] = useState(() => localStorage.getItem("fr_admin_session") === "true");
  const [email, setEmail] = useState("admin@foodrush.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const [tab, setTab] = useState<Tab>("overview");
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<UserRow[]>(SEED_USERS);
  const [restaurants, setRestaurants] = useState<RestRow[]>(SEED_RESTAURANTS);
  const [partners, setPartners] = useState<PartnerRow[]>(SEED_PARTNERS);
  const [orders] = useState<OrderRow[]>(SEED_ORDERS);
  const [complaints, setComplaints] = useState<ComplaintRow[]>(SEED_COMPLAINTS);
  const [coupons, setCoupons] = useState<CouponRow[]>(SEED_COUPONS);

  useEffect(() => {
    localStorage.setItem("fr_admin_session", authed ? "true" : "false");
  }, [authed]);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (email.trim().toLowerCase() !== "admin@foodrush.in") {
      setError("Access denied. Unauthorized email address.");
      return;
    }
    if (password.trim().length < 4) {
      setError("Enter a valid admin password (4+ characters for demo).");
      return;
    }
    setError("");
    setAuthed(true);
  };

  if (!authed) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#230F2B] p-4">
        <div className="w-full max-w-md rounded-2xl border-[2px] border-[#111014] bg-[#F8F7F4] p-9 shadow-[10px_10px_0_#9BE8C8]">
          <div className="text-center mb-7">
            <span className="inline-block rounded-full border-[1.5px] border-[#111014] bg-[#FDE067] px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.16em] text-[#111014]">
              FoodRush · Control Room
            </span>
            <h1 className="mt-3 font-display text-4xl font-extrabold text-[#111014]">Admin <span className="font-serif-editorial italic font-normal text-[#1B47F5]">Sign In</span></h1>
            <p className="mt-1.5 text-xs text-[#58555E]">
              Isolated analytical console for FoodRush operations.
            </p>
          </div>
          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#111014]">Admin Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border-[1.5px] border-[#111014] bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-[11px] font-bold uppercase tracking-wider text-[#111014]">Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full rounded-lg border-[1.5px] border-[#111014] bg-white px-3.5 py-2.5 text-sm focus:outline-none"
                required
              />
            </div>
            {error && <p className="rounded-lg border-[1.5px] border-[#111014] bg-[#E63B2E] px-3 py-2 text-xs font-bold text-white">{error}</p>}
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#111014] bg-[#1B47F5] py-3 text-xs font-extrabold uppercase tracking-[0.12em] text-white hover:bg-[#111014] transition-colors cursor-pointer"
            >
              <Lock className="size-3.5" /> Enter Control Room
            </button>
          </form>
          <p className="mt-5 text-center text-[11px] text-[#58555E]">
            Demo email: <span className="font-bold text-[#111014]">admin@foodrush.in</span>
          </p>
        </div>
      </div>
    );
  }

  const pendingCount = restaurants.filter((r) => r.status === "pending").length;
  const totalRevenue = restaurants.reduce((s, r) => s + r.revenue, 0);
  const filteredUsers = users.filter(
    (u) => !search.trim() || u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()),
  );

  const tabs: { id: Tab; label: string; icon: typeof LayoutDashboard }[] = [
    { id: "overview", label: "Overview", icon: LayoutDashboard },
    { id: "users", label: "Users", icon: Users },
    { id: "restaurants", label: `Restaurants (${pendingCount} new)`, icon: Store },
    { id: "partners", label: "Delivery Fleet", icon: Bike },
    { id: "orders", label: "Orders", icon: ClipboardList },
    { id: "complaints", label: "Complaints", icon: AlertCircle },
    { id: "coupons", label: "Coupons", icon: Tag },
    { id: "analytics", label: "Analytics", icon: BarChart3 },
  ];

  return (
    <div className="min-h-screen bg-[#F8F7F4] text-[#111014]">
      <header className="sticky top-0 z-30 border-b-[1.5px] border-[#111014] bg-[#230F2B] text-white">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex size-8 items-center justify-center rounded-md bg-[#9BE8C8] font-display text-base font-extrabold text-[#111014]">A</span>
            <span className="font-display text-lg font-extrabold">FOODRUSH <span className="text-[#FDE067]">ADMIN</span></span>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-white/70 sm:block">{email}</span>
            <button
              onClick={() => setAuthed(false)}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-[#E63B2E] px-3.5 py-1.5 text-[11px] font-bold uppercase tracking-wider text-white hover:bg-white hover:text-[#111014] cursor-pointer"
            >
              <LogOut className="size-3" /> Sign Out
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-5 py-10 sm:px-8 space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b-[1.5px] border-[#111014] pb-5">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#1B47F5]">Operations Control Room</p>
            <h1 className="mt-1 font-display text-4xl font-extrabold sm:text-5xl">
              Platform <span className="font-serif-editorial italic font-normal text-[#E63B2E]">Pulse</span>
            </h1>
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border-[1.5px] border-[#111014] px-4 py-2 text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                tab === t.id ? "bg-[#1B47F5] text-white shadow-[3px_3px_0_#111014]" : "bg-white text-[#111014] hover:bg-[#FDE067]"
              }`}
            >
              <t.icon className="size-3.5" /> {t.label}
            </button>
          ))}
        </div>

        {tab === "overview" && (
          <div className="space-y-6">
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
              {[
                ["Total Users", users.length],
                ["Restaurants", restaurants.length],
                ["Delivery Fleet", partners.length],
                ["Active Orders", orders.length],
                ["Monthly GMV", `₹${(totalRevenue / 100000).toFixed(1)}L`],
              ].map(([label, val]) => (
                <div key={String(label)} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                  <p className="text-xs text-slate-500">{label}</p>
                  <p className="mt-1 text-2xl font-extrabold text-slate-900">{val}</p>
                </div>
              ))}
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="text-base font-bold mb-4">Platform Revenue Growth (6 Months)</h2>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={MONTHLY}>
                    <defs>
                      <linearGradient id="gmv" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#1B47F5" stopOpacity={0.35} />
                        <stop offset="95%" stopColor="#1B47F5" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E4F0FF" />
                    <XAxis dataKey="month" fontSize={12} stroke="#111014" />
                    <YAxis fontSize={12} stroke="#111014" />
                    <Tooltip formatter={(v: number) => `₹${v.toLocaleString("en-IN")}`} />
                    <Area type="monotone" dataKey="revenue" stroke="#1B47F5" strokeWidth={2.5} fill="url(#gmv)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        )}

        {tab === "users" && (
          <div className="space-y-3">
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users by name or email…"
              className="w-full max-w-sm rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs"
            />
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                  <tr><th className="p-4">User</th><th className="p-4">City</th><th className="p-4">Orders</th><th className="p-4">Spent</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map((u) => (
                    <tr key={u.id}>
                      <td className="p-4"><p className="font-bold">{u.name}</p><p className="text-slate-500">{u.email}</p></td>
                      <td className="p-4">{u.city}</td>
                      <td className="p-4 font-semibold">{u.orders}</td>
                      <td className="p-4 font-semibold">₹{u.spent.toLocaleString("en-IN")}</td>
                      <td className="p-4"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${u.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{u.status}</span></td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setUsers((prev) => prev.map((x) => (x.id === u.id ? { ...x, status: x.status === "active" ? "suspended" : "active" } : x)))}
                          className="rounded-lg border border-slate-300 px-3 py-1 font-semibold hover:bg-slate-100 cursor-pointer"
                        >
                          {u.status === "active" ? "Suspend" : "Activate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {tab === "restaurants" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                <tr><th className="p-4">Restaurant</th><th className="p-4">Cuisine</th><th className="p-4">Rating</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {restaurants.map((r) => (
                  <tr key={r.id}>
                    <td className="p-4"><p className="font-bold">{r.name}</p><p className="text-slate-500">{r.owner} · {r.city}</p></td>
                    <td className="p-4">{r.cuisine}</td>
                    <td className="p-4 font-semibold">★ {r.rating}</td>
                    <td className="p-4"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${r.status === "approved" ? "bg-emerald-100 text-emerald-700" : r.status === "pending" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>{r.status}</span></td>
                    <td className="p-4 text-right space-x-1.5">
                      {r.status !== "approved" && (
                        <button onClick={() => setRestaurants((p) => p.map((x) => (x.id === r.id ? { ...x, status: "approved" } : x)))} className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 font-semibold text-white cursor-pointer">
                          <CheckCircle2 className="size-3" /> Approve
                        </button>
                      )}
                      {r.status === "pending" && (
                        <button onClick={() => setRestaurants((p) => p.map((x) => (x.id === r.id ? { ...x, status: "rejected" } : x)))} className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-2.5 py-1 font-semibold text-white cursor-pointer">
                          <XCircle className="size-3" /> Reject
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "partners" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                <tr><th className="p-4">Partner</th><th className="p-4">Vehicle</th><th className="p-4">Trips</th><th className="p-4">Rating</th><th className="p-4">Status</th><th className="p-4 text-right">Action</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {partners.map((p) => (
                  <tr key={p.id}>
                    <td className="p-4"><p className="font-bold">{p.name}</p><p className="text-slate-500">{p.phone}</p></td>
                    <td className="p-4">{p.vehicle}</td>
                    <td className="p-4 font-semibold">{p.trips}</td>
                    <td className="p-4 font-semibold">★ {p.rating}</td>
                    <td className="p-4"><span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${p.status === "active" ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-700"}`}>{p.status}</span></td>
                    <td className="p-4 text-right">
                      <button onClick={() => setPartners((prev) => prev.map((x) => (x.id === p.id ? { ...x, status: x.status === "active" ? "suspended" : "active" } : x)))} className="rounded-lg border border-slate-300 px-3 py-1 font-semibold hover:bg-slate-100 cursor-pointer">
                        {p.status === "active" ? "Suspend" : "Reinstate"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "orders" && (
          <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 uppercase text-slate-500">
                <tr><th className="p-4">Order</th><th className="p-4">Customer</th><th className="p-4">Restaurant</th><th className="p-4">Total</th><th className="p-4">Status</th></tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td className="p-4 font-mono font-bold">{o.id}</td>
                    <td className="p-4">{o.customer}</td>
                    <td className="p-4">{o.restaurant}</td>
                    <td className="p-4 font-bold">₹{o.total}</td>
                    <td className="p-4"><span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-[10px] font-bold uppercase text-violet-700">{o.status.replace(/_/g, " ")}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "complaints" && (
          <div className="space-y-3">
            {complaints.map((c) => (
              <div key={c.id} className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-sm font-bold">{c.subject}</p>
                    <p className="text-xs text-slate-500">{c.orderId} · {c.customer} vs {c.restaurant}</p>
                  </div>
                  <span className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${c.status === "resolved" ? "bg-emerald-100 text-emerald-700" : c.status === "in_progress" ? "bg-amber-100 text-amber-700" : "bg-red-100 text-red-700"}`}>{c.status.replace("_", " ")}</span>
                </div>
                <p className="text-xs text-slate-700">{c.description}</p>
                {c.status !== "resolved" && (
                  <button onClick={() => setComplaints((p) => p.map((x) => (x.id === c.id ? { ...x, status: "resolved" } : x)))} className="rounded-lg bg-violet-600 px-3 py-1.5 text-xs font-semibold text-white cursor-pointer">
                    Mark Resolved
                  </button>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === "coupons" && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            {coupons.map((cp) => (
              <div key={cp.id} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-violet-600">{cp.code}</span>
                  <button onClick={() => setCoupons((p) => p.map((x) => (x.id === cp.id ? { ...x, active: !x.active } : x)))} className={`rounded-full px-2 py-0.5 text-[10px] font-bold cursor-pointer ${cp.active ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"}`}>
                    {cp.active ? "ACTIVE" : "PAUSED"}
                  </button>
                </div>
                <p className="text-xs font-bold">{cp.title}</p>
                <p className="text-[11px] text-slate-500">Min ₹{cp.minOrder} · {cp.uses} uses</p>
              </div>
            ))}
          </div>
        )}

        {tab === "analytics" && (
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-base font-bold mb-4">Orders & User Acquisition Trend</h2>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={MONTHLY}>
                  <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.3} />
                  <XAxis dataKey="month" fontSize={12} />
                  <YAxis fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="orders" fill="#1B47F5" radius={[4, 4, 0, 0]} name="Orders" />
                  <Bar dataKey="users" fill="#9BE8C8" stroke="#111014" strokeWidth={1.2} radius={[4, 4, 0, 0]} name="Users" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

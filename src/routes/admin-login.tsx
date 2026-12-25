import { useState } from "react";
import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { ArrowLeft, Lock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";

export const Route = createFileRoute("/admin-login")({
  component: AdminLoginPage,
});

function AdminLoginPage() {
  const { state, loginDemo } = useFoodRush();
  const navigate = useNavigate();
  const [email, setEmail] = useState("admin@foodrush.in");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const normalized = email.trim().toLowerCase();
    const adminUser = state.users.find(
      (u) => u.email.toLowerCase() === normalized && u.role === "admin",
    );

    if (!adminUser) {
      setError("Access denied. This email does not have Super Admin privileges.");
      toast.error("Not authorized as Super Admin");
      return;
    }

    if (password.trim().length < 4) {
      setError("Please enter your admin password.");
      return;
    }

    loginDemo(adminUser.email, "admin");
    navigate({ to: "/admin" });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-violet-200/80 bg-card p-8 shadow-xl dark:border-violet-900/50">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex size-13 items-center justify-center rounded-2xl bg-violet-600 text-white shadow-lg shadow-violet-600/25">
            <ShieldCheck className="size-7" />
          </div>
          <p className="text-[11px] font-bold uppercase tracking-widest text-violet-600">
            Restricted Console
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">Super Admin Sign In</h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Separate access portal for authorized FoodRush administrators only.
          </p>
        </div>

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Admin Email</label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@foodrush.in"
              required
              className="rounded-xl"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold">Password</label>
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter admin password"
              required
              className="rounded-xl"
            />
          </div>

          {error && (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error}
            </p>
          )}

          <Button
            type="submit"
            className="w-full h-11 rounded-xl bg-violet-600 hover:bg-violet-700 text-white gap-2"
          >
            <Lock className="size-4" /> Unlock Admin Portal
          </Button>
        </form>

        <div className="mt-5 rounded-xl bg-muted/60 p-3 text-[11px] text-muted-foreground space-y-1">
          <p className="font-semibold text-foreground">Demo Admin Email: admin@foodrush.in</p>
          <p>
            For production with Supabase, promote a user via SQL Editor (see docs) — public signup never creates admin accounts.
          </p>
        </div>

        <div className="mt-5 text-center">
          <Link to="/" className="inline-flex items-center gap-1.5 text-xs font-medium text-muted-foreground hover:text-foreground">
            <ArrowLeft className="size-3.5" /> Back to FoodRush
          </Link>
        </div>
      </div>
    </div>
  );
}

import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Flame, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";
import type { UserRole } from "@/types/foodrush";

export const Route = createFileRoute("/login")({
  component: LoginPage,
});

function LoginPage() {
  const { loginDemo } = useFoodRush();
  const navigate = useNavigate();
  const [email, setEmail] = useState("aarav@foodrush.in");
  const [password, setPassword] = useState("demo1234");
  const [role, setRole] = useState<UserRole>("customer");
  const [forgotMode, setForgotMode] = useState(false);

  const ROLE_HOME: Record<UserRole, string> = {
    customer: "/customer",
    restaurant: "/restaurant-panel",
    delivery: "/delivery",
    admin: "/admin",
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (forgotMode) {
      toast.success("Password reset link sent (demo simulation).");
      setForgotMode(false);
      return;
    }
    loginDemo(email, role);
    navigate({ to: ROLE_HOME[role] as "/" });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-border bg-card p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary text-white shadow-md">
            <Flame className="size-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">
            {forgotMode ? "Reset Password" : "Welcome to FoodRush"}
          </h1>
          <p className="mt-1 text-xs text-muted-foreground">
            Demo authentication — pick any role to explore its portal immediately.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!forgotMode && (
            <div className="grid grid-cols-3 gap-2">
              {(["customer", "restaurant", "delivery"] as UserRole[]).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    setRole(r);
                    setEmail(
                      r === "customer"
                        ? "aarav@foodrush.in"
                        : r === "restaurant"
                          ? "owner@nizambiryani.in"
                          : "karthik.rider@foodrush.in",
                    );
                  }}
                  className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                    role === r ? "border-primary bg-primary/10 text-primary" : "border-border hover:bg-muted"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="rounded-xl" />
          </div>

          {!forgotMode && (
            <div>
              <div className="mb-1 flex items-center justify-between">
                <label className="text-xs font-semibold">Password</label>
                <button type="button" onClick={() => setForgotMode(true)} className="text-[11px] font-medium text-primary hover:underline">
                  Forgot password?
                </button>
              </div>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="rounded-xl" />
            </div>
          )}

          <Button type="submit" className="w-full h-11 rounded-xl">
            {forgotMode ? "Send Reset Link" : "Sign In to Demo Portal"}
          </Button>
        </form>

        <div className="mt-5 flex items-center gap-2 rounded-xl bg-muted/60 p-3 text-[11px] text-muted-foreground">
          <ShieldCheck className="size-4 shrink-0 text-emerald-600" />
          Local frontend demo only. No real passwords or external auth servers used.
        </div>

        <p className="mt-5 text-center text-xs text-muted-foreground">
          New to FoodRush?{" "}
          <Link to="/register" className="font-semibold text-primary hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </div>
  );
}

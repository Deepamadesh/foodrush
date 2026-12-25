import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Flame } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";
import type { UserRole } from "@/types/foodrush";

export const Route = createFileRoute("/register")({
  component: RegisterPage,
});

function RegisterPage() {
  const { registerDemo } = useFoodRush();
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState<UserRole>("customer");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    registerDemo(name, email, phone, role);
    const route =
      role === "restaurant" ? "/restaurant-panel" : role === "delivery" ? "/delivery" : role === "admin" ? "/admin" : "/customer";
    navigate({ to: route as "/" });
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-12rem)] max-w-md items-center px-4 py-12">
      <div className="w-full rounded-3xl border border-border bg-card p-8 shadow-xl">
        <div className="mb-6 text-center">
          <div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-2xl bg-primary text-white shadow-md">
            <Flame className="size-6" />
          </div>
          <h1 className="text-2xl font-extrabold tracking-tight">Create Your Account</h1>
          <p className="mt-1 text-xs text-muted-foreground">Join FoodRush & get 250 bonus RushPoints (Demo).</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold">Full Name</label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Aarav Sharma" required className="rounded-xl" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Email</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required className="rounded-xl" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Phone</label>
            <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+91 98765 43210" className="rounded-xl" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold">Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm"
            >
              <option value="customer">Customer</option>
              <option value="restaurant">Restaurant Owner</option>
              <option value="delivery">Delivery Partner</option>
            </select>
          </div>
          <Button type="submit" className="w-full h-11 rounded-xl">Get Started</Button>
        </form>
        <p className="mt-5 text-center text-xs text-muted-foreground">
          Already have an account?{" "}
          <Link to="/login" className="font-semibold text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}

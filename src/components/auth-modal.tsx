import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import {
  ChefHat,
  Eye,
  EyeOff,
  Flame,
  Loader2,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { loginSchema, signupSchema, type LoginForm, type SignupForm } from "@/lib/auth-validation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent } from "@/components/ui/dialog";

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
  defaultTab?: "login" | "signup";
}

const PORTALS = [
  {
    id: "customer",
    label: "Customer",
    icon: UserRound,
    desc: "Order food & track deliveries",
    color: "from-primary/20 to-primary/5 border-primary/30 text-primary",
  },
  {
    id: "restaurant",
    label: "Restaurant",
    icon: ChefHat,
    desc: "Manage orders & menu",
    color: "from-amber-500/20 to-amber-500/5 border-amber-500/30 text-amber-600",
  },
  {
    id: "admin",
    label: "Admin",
    icon: ShieldCheck,
    desc: "Platform management",
    color: "from-navy/20 to-navy/5 border-navy/30 text-navy-deep",
  },
] as const;

function PasswordInput({
  id,
  placeholder,
  ...props
}: React.ComponentProps<"input"> & { id: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? "text" : "password"} placeholder={placeholder} {...props} />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
        tabIndex={-1}
        aria-label={show ? "Hide password" : "Show password"}
      >
        {show ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
      </button>
    </div>
  );
}

export function AuthModal({ open, onClose, onSuccess, defaultTab = "login" }: AuthModalProps) {
  const [tab, setTab] = useState<"login" | "signup">(defaultTab);
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotSent, setForgotSent] = useState(false);
  const [forgotSending, setForgotSending] = useState(false);
  const [selectedPortal, setSelectedPortal] = useState<"customer" | "restaurant" | "admin">(
    "customer",
  );

  const loginForm = useForm<LoginForm>({ resolver: zodResolver(loginSchema) });
  const signupForm = useForm<SignupForm>({ resolver: zodResolver(signupSchema) });

  const onLogin = async (values: LoginForm) => {
    const { error } = await supabase.auth.signInWithPassword(values);
    if (error) {
      toast.error(error.message);
      return;
    }
    const portalLabel = PORTALS.find((p) => p.id === selectedPortal)?.label ?? "FoodRush";
    toast.success(`Welcome back! Signed in as ${portalLabel} 🎉`);
    onClose();
    onSuccess?.();
  };

  const onSignup = async (values: SignupForm) => {
    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: { data: { full_name: values.full_name } },
    });
    if (error) {
      toast.error(error.message);
      return;
    }
    if (!data.session) {
      toast.success("Account created! Check your email to confirm it before signing in.");
      return;
    }
    toast.success("Account created! You're now signed in. 🎉");
    onClose();
    onSuccess?.();
  };

  const onForgot = async () => {
    const parsedEmail = loginSchema.shape.email.safeParse(forgotEmail);
    if (!parsedEmail.success) {
      toast.error("Enter a valid email address.");
      return;
    }
    setForgotSending(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(parsedEmail.data);
      if (error) {
        toast.error(error.message);
        return;
      }
      setForgotSent(true);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Could not send the reset email.");
    } finally {
      setForgotSending(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="w-full max-w-md gap-0 p-0 overflow-hidden rounded-3xl border-border shadow-2xl">
        {/* Header */}
        <div className="relative flex items-center justify-between bg-gradient-to-br from-navy-deep via-navy-deep/95 to-navy px-6 py-6 overflow-hidden">
          <div className="absolute -right-8 -top-8 size-32 rounded-full bg-primary/10" />
          <div className="absolute -left-4 -bottom-4 size-24 rounded-full bg-white/5" />
          <div className="absolute right-16 bottom-2 size-16 rounded-full bg-primary/5" />
          <div className="flex items-center gap-3 relative">
            <div className="flex size-11 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30">
              <Flame className="size-5 text-white" />
            </div>
            <div>
              <p className="font-display text-2xl text-white tracking-wide leading-none">
                FOODRUSH
              </p>
              <p className="text-xs text-white/55 mt-0.5">From craving to delivered</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="relative flex size-8 items-center justify-center rounded-full bg-white/10 text-white/70 hover:bg-white/20 hover:text-white transition-all"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="p-6">
          {forgotMode ? (
            <div className="space-y-4">
              <div>
                <h2 className="font-semibold text-foreground text-lg">Reset your password</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Enter your email and we'll send a reset link.
                </p>
              </div>
              {forgotSent ? (
                <div className="rounded-2xl bg-primary/10 border border-primary/20 p-4 text-center">
                  <p className="text-2xl mb-2">📬</p>
                  <p className="font-semibold text-primary text-sm">Check your inbox!</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    We sent a reset link to {forgotEmail}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <Label htmlFor="forgot-email">Email address</Label>
                    <Input
                      id="forgot-email"
                      type="email"
                      placeholder="you@example.com"
                      value={forgotEmail}
                      onChange={(e) => setForgotEmail(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>
                  <Button className="w-full rounded-xl" onClick={onForgot} disabled={forgotSending}>
                    {forgotSending && <Loader2 className="mr-2 size-4 animate-spin" />}
                    Send reset link
                  </Button>
                </div>
              )}
              <button
                onClick={() => {
                  setForgotMode(false);
                  setForgotSent(false);
                }}
                className="flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors"
              >
                ← Back to sign in
              </button>
            </div>
          ) : (
            <>
              {/* Portal selector */}
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2.5">
                  Sign in as
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {PORTALS.map((portal) => {
                    const Icon = portal.icon;
                    const isActive = selectedPortal === portal.id;
                    return (
                      <button
                        key={portal.id}
                        type="button"
                        onClick={() => setSelectedPortal(portal.id)}
                        className={`flex flex-col items-center gap-1.5 rounded-2xl border bg-gradient-to-b p-3 text-center transition-all duration-200 ${
                          isActive
                            ? portal.color + " shadow-sm scale-[1.03]"
                            : "border-border bg-muted/30 text-muted-foreground hover:border-primary/30 hover:bg-accent"
                        }`}
                      >
                        <Icon className="size-5" />
                        <span className="text-xs font-semibold">{portal.label}</span>
                        <span className="text-[10px] leading-tight opacity-70">{portal.desc}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <Tabs value={tab} onValueChange={(v) => setTab(v as "login" | "signup")}>
                <TabsList className="mb-5 w-full rounded-xl">
                  <TabsTrigger value="login" className="flex-1 rounded-lg">
                    Sign in
                  </TabsTrigger>
                  <TabsTrigger value="signup" className="flex-1 rounded-lg">
                    Create account
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="login">
                  <form onSubmit={loginForm.handleSubmit(onLogin)} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="login-email">Email address</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="you@example.com"
                        className="rounded-xl"
                        {...loginForm.register("email")}
                      />
                      {loginForm.formState.errors.email && (
                        <p className="text-xs text-destructive">
                          {loginForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <Label htmlFor="login-password">Password</Label>
                        <button
                          type="button"
                          onClick={() => setForgotMode(true)}
                          className="text-xs text-primary hover:underline font-medium"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <PasswordInput
                        id="login-password"
                        placeholder="••••••••"
                        className="rounded-xl"
                        {...loginForm.register("password")}
                      />
                      {loginForm.formState.errors.password && (
                        <p className="text-xs text-destructive">
                          {loginForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="w-full rounded-xl h-11 shadow-md shadow-primary/20"
                      size="lg"
                      disabled={loginForm.formState.isSubmitting}
                    >
                      {loginForm.formState.isSubmitting && (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      )}
                      Sign in
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      Don't have an account?{" "}
                      <button
                        type="button"
                        onClick={() => setTab("signup")}
                        className="text-primary font-medium hover:underline"
                      >
                        Create one
                      </button>
                    </p>
                  </form>
                </TabsContent>

                <TabsContent value="signup">
                  <form onSubmit={signupForm.handleSubmit(onSignup)} className="space-y-4">
                    <div className="space-y-1.5">
                      <Label htmlFor="signup-name">Full name</Label>
                      <Input
                        id="signup-name"
                        placeholder="Jane Doe"
                        className="rounded-xl"
                        {...signupForm.register("full_name")}
                      />
                      {signupForm.formState.errors.full_name && (
                        <p className="text-xs text-destructive">
                          {signupForm.formState.errors.full_name.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="signup-email">Email address</Label>
                      <Input
                        id="signup-email"
                        type="email"
                        placeholder="you@example.com"
                        className="rounded-xl"
                        {...signupForm.register("email")}
                      />
                      {signupForm.formState.errors.email && (
                        <p className="text-xs text-destructive">
                          {signupForm.formState.errors.email.message}
                        </p>
                      )}
                    </div>
                    <div className="space-y-1.5">
                      <Label htmlFor="signup-password">Password</Label>
                      <PasswordInput
                        id="signup-password"
                        placeholder="Min. 6 characters"
                        className="rounded-xl"
                        {...signupForm.register("password")}
                      />
                      {signupForm.formState.errors.password && (
                        <p className="text-xs text-destructive">
                          {signupForm.formState.errors.password.message}
                        </p>
                      )}
                    </div>
                    <Button
                      type="submit"
                      className="w-full rounded-xl h-11 shadow-md shadow-primary/20"
                      size="lg"
                      disabled={signupForm.formState.isSubmitting}
                    >
                      {signupForm.formState.isSubmitting && (
                        <Loader2 className="mr-2 size-4 animate-spin" />
                      )}
                      Create account
                    </Button>
                    <p className="text-center text-xs text-muted-foreground">
                      By signing up you agree to our terms of service.
                    </p>
                  </form>
                </TabsContent>
              </Tabs>
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}

import { useState } from "react";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { Banknote, CheckCircle2, CreditCard, MapPin, Plus, ShieldCheck, Smartphone, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFoodRush } from "@/context/foodrush-store";
import { VegBadge } from "@/components/common/status-badge";
import type { PaymentMethod } from "@/types/foodrush";

export const Route = createFileRoute("/checkout")({
  component: CheckoutPage,
});

function CheckoutPage() {
  const { state, currentUser, cartTotals, addAddress, applyCoupon, removeCoupon, placeOrder } = useFoodRush();
  const navigate = useNavigate();

  const addresses = currentUser?.addresses ?? [];
  const [selectedAddrId, setSelectedAddrId] = useState(addresses[0]?.id ?? "");
  const [showNewAddr, setShowNewAddr] = useState(false);
  const [newLabel, setNewLabel] = useState("Home");
  const [newLine1, setNewLine1] = useState("");
  const [newArea, setNewArea] = useState("");
  const [newPincode, setNewPincode] = useState("560038");

  const [phone, setPhone] = useState(currentUser?.phone ?? "+91 98765 43210");
  const [instructions, setInstructions] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("upi");
  const [upiId, setUpiId] = useState("aarav@okaxis");
  const [couponInput, setCouponInput] = useState("");

  if (state.cart.length === 0) {
    return (
      <div className="mx-auto max-w-xl px-4 py-20 text-center space-y-4">
        <h1 className="text-3xl font-extrabold">Your cart is empty</h1>
        <p className="text-sm text-muted-foreground">Add your favorite dishes before checking out.</p>
        <Button asChild size="lg" className="rounded-full"><Link to="/explore">Explore Food</Link></Button>
      </div>
    );
  }

  const handleSaveAddr = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newLine1.trim()) return;
    addAddress({ label: newLabel, line1: newLine1, area: newArea || "Indiranagar", city: state.activeCity, pincode: newPincode, isDefault: false });
    setNewLine1("");
    setNewArea("");
    setShowNewAddr(false);
  };

  const handlePlaceOrder = () => {
    const chosen = addresses.find((a) => a.id === selectedAddrId) ?? addresses[0];
    const addrString = chosen
      ? `${chosen.label}: ${chosen.line1}, ${chosen.area}, ${chosen.city} - ${chosen.pincode}`
      : `Indiranagar, ${state.activeCity}`;
    const order = placeOrder({
      deliveryAddress: addrString,
      instructions,
      paymentMethod,
      customerPhone: phone,
    });
    if (order) {
      navigate({ to: "/orders/$id", params: { id: order.id } });
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <p className="text-xs font-bold uppercase tracking-wider text-primary">PriceProof Transparent Checkout</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Complete Your Order</h1>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left Steps */}
        <div className="space-y-5 lg:col-span-7">
          {/* Delivery Address */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <MapPin className="size-4.5 text-primary" /> Delivery Address
              </h2>
              <Button variant="outline" size="sm" onClick={() => setShowNewAddr((v) => !v)} className="gap-1 text-xs">
                <Plus className="size-3.5" /> Add New
              </Button>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              {addresses.map((addr) => (
                <button
                  key={addr.id}
                  onClick={() => setSelectedAddrId(addr.id)}
                  className={`rounded-xl border p-3.5 text-left transition-all ${
                    selectedAddrId === addr.id ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border hover:bg-muted/50"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase text-primary">{addr.label}</span>
                    {selectedAddrId === addr.id && <CheckCircle2 className="size-4 text-primary" />}
                  </div>
                  <p className="mt-1 text-xs font-medium text-foreground">{addr.line1}</p>
                  <p className="text-[11px] text-muted-foreground">{addr.area}, {addr.city} - {addr.pincode}</p>
                </button>
              ))}
            </div>
            {showNewAddr && (
              <form onSubmit={handleSaveAddr} className="grid gap-3 rounded-xl border border-dashed border-border bg-muted/30 p-3.5 sm:grid-cols-2">
                <Input value={newLabel} onChange={(e) => setNewLabel(e.target.value)} placeholder="Label (Home/Office)" required />
                <Input value={newPincode} onChange={(e) => setNewPincode(e.target.value)} placeholder="Pincode" required />
                <Input value={newLine1} onChange={(e) => setNewLine1(e.target.value)} placeholder="Flat, street address" className="sm:col-span-2" required />
                <Input value={newArea} onChange={(e) => setNewArea(e.target.value)} placeholder="Area / Locality" />
                <Button type="submit" size="sm">Save Address</Button>
              </form>
            )}
          </div>

          {/* Contact & Instructions */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
            <h2 className="text-base font-bold">Contact & Instructions</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-semibold">Contact Number</label>
                <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold">Delivery Instructions</label>
                <Input value={instructions} onChange={(e) => setInstructions(e.target.value)} placeholder="e.g. Ring bell once, no cutlery" />
              </div>
            </div>
          </div>

          {/* Payment Method (Demo) */}
          <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold">Payment Method</h2>
              <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700 border border-amber-200">
                DEMO ONLY · NO REAL CHARGE
              </span>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              {[
                { id: "upi", label: "UPI (Demo)", desc: "GPay / PhonePe", icon: Smartphone },
                { id: "card", label: "Card (Demo)", desc: "Visa / Mastercard", icon: CreditCard },
                { id: "cod", label: "Cash on Delivery", desc: "Pay at doorstep", icon: Banknote },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setPaymentMethod(m.id as PaymentMethod)}
                  className={`flex flex-col items-start gap-1 rounded-xl border p-3.5 text-left transition-all ${
                    paymentMethod === m.id ? "border-primary bg-primary/5 ring-1 ring-primary/30" : "border-border hover:bg-muted/50"
                  }`}
                >
                  <m.icon className="size-4.5 text-primary" />
                  <span className="text-xs font-bold">{m.label}</span>
                  <span className="text-[11px] text-muted-foreground">{m.desc}</span>
                </button>
              ))}
            </div>
            {paymentMethod === "upi" && (
              <Input value={upiId} onChange={(e) => setUpiId(e.target.value)} placeholder="yourname@okaxis (demo)" />
            )}
            {paymentMethod === "card" && (
              <div className="grid gap-3 sm:grid-cols-3">
                <Input placeholder="4242 •••• •••• 4242" className="sm:col-span-2" readOnly />
                <Input placeholder="12/28 · 424" readOnly />
              </div>
            )}
          </div>
        </div>

        {/* Right Summary */}
        <div className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-border bg-card p-5 shadow-sm space-y-4">
            <h2 className="text-base font-bold">Order Summary</h2>
            <p className="text-xs font-medium text-primary">{cartTotals.restaurantName}</p>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {state.cart.map((item) => {
                const custPrice = item.selectedCustomizations.reduce((s, c) => s + c.price, 0);
                return (
                  <div key={item.key} className="flex items-center justify-between gap-2 text-sm">
                    <div className="flex items-center gap-2 min-w-0">
                      <VegBadge isVeg={item.isVeg} />
                      <span className="truncate">{item.name} × {item.quantity}</span>
                    </div>
                    <span className="font-semibold shrink-0">₹{(item.price + custPrice) * item.quantity}</span>
                  </div>
                );
              })}
            </div>

            {/* Coupon */}
            <div className="border-t border-border pt-3">
              {state.appliedCouponCode ? (
                <div className="flex items-center justify-between rounded-xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                  <span className="flex items-center gap-1.5"><Tag className="size-3.5" /> {state.appliedCouponCode} applied</span>
                  <button onClick={removeCoupon} className="text-red-600 hover:underline">Remove</button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value)}
                    placeholder="Coupon (WELCOME50)"
                    className="h-9 text-xs uppercase"
                  />
                  <Button variant="outline" size="sm" onClick={() => { if (applyCoupon(couponInput)) setCouponInput(""); }}>
                    Apply
                  </Button>
                </div>
              )}
            </div>

            <div className="space-y-1.5 border-t border-border pt-3 text-xs">
              <div className="flex justify-between text-muted-foreground"><span>Subtotal</span><span className="text-foreground font-medium">₹{cartTotals.subtotal}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Delivery Fee</span><span className="text-foreground font-medium">₹{cartTotals.deliveryFee}</span></div>
              <div className="flex justify-between text-muted-foreground"><span>Taxes & GST (5%)</span><span className="text-foreground font-medium">₹{cartTotals.tax}</span></div>
              {cartTotals.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-semibold"><span>Discount</span><span>-₹{cartTotals.discount}</span></div>
              )}
              <div className="flex justify-between border-t border-border pt-2.5 text-base font-extrabold">
                <span>Total</span><span>₹{cartTotals.total}</span>
              </div>
            </div>

            <Button onClick={handlePlaceOrder} size="lg" className="w-full h-12 rounded-xl text-sm font-bold shadow-md shadow-primary/20">
              Place Order · ₹{cartTotals.total}
            </Button>
            <p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground">
              <ShieldCheck className="size-3.5 text-emerald-600" /> Demo checkout · Earn +{Math.round(cartTotals.total * 0.15)} RushPoints
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

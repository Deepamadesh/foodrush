import { useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useFoodRush } from "@/context/foodrush-store";
import { VegBadge } from "@/components/common/status-badge";

export function FoodRushCartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const {
    state,
    cartTotals,
    updateCartQty,
    removeFromCart,
    clearCart,
    applyCoupon,
    removeCoupon,
  } = useFoodRush();
  const [couponInput, setCouponInput] = useState("");

  if (!open) return null;

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    if (applyCoupon(couponInput)) setCouponInput("");
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="fixed inset-0 bg-black/50 backdrop-blur-xs" onClick={onClose} />
      <aside className="relative z-10 flex h-full w-full max-w-md flex-col bg-card shadow-2xl animate-in slide-in-from-right duration-250">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border px-5 py-4">
          <div className="flex items-center gap-2.5">
            <div className="flex size-9 items-center justify-center rounded-xl bg-primary/10 text-primary">
              <ShoppingBag className="size-4.5" />
            </div>
            <div>
              <h2 className="text-base font-semibold leading-tight font-sans">Your Cart</h2>
              <p className="text-xs text-muted-foreground">
                {cartTotals.restaurantName
                  ? `${cartTotals.itemCount} item(s) · ${cartTotals.restaurantName}`
                  : "Empty cart"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-1">
            {state.cart.length > 0 && (
              <Button variant="ghost" size="sm" onClick={clearCart} className="text-xs text-muted-foreground hover:text-destructive">
                Clear
              </Button>
            )}
            <Button variant="ghost" size="icon" onClick={onClose} aria-label="Close cart">
              <X className="size-4.5" />
            </Button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-5 py-4">
          {state.cart.length === 0 ? (
            <div className="flex h-full flex-col items-center justify-center text-center py-12">
              <div className="flex size-16 items-center justify-center rounded-full bg-muted mb-4">
                <ShoppingBag className="size-8 text-muted-foreground/40" />
              </div>
              <p className="font-semibold text-foreground">Your cart is empty</p>
              <p className="mt-1 max-w-xs text-sm text-muted-foreground">
                Explore trending dishes and local favorites to start building your feast.
              </p>
              <Button asChild className="mt-5" onClick={onClose}>
                <Link to="/explore">Explore Food</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-3">
              {state.cart.map((item) => {
                const custTotal = item.selectedCustomizations.reduce((s, c) => s + c.price, 0);
                const unitPrice = item.price + custTotal;
                return (
                  <div key={item.key} className="flex gap-3 rounded-xl border border-border bg-background/60 p-3">
                    <img src={item.image} alt={item.name} className="size-16 rounded-lg object-cover shrink-0" />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <VegBadge isVeg={item.isVeg} />
                          <p className="truncate text-sm font-semibold">{item.name}</p>
                        </div>
                        <button
                          onClick={() => removeFromCart(item.key)}
                          className="text-muted-foreground hover:text-destructive transition-colors"
                          aria-label={`Remove ${item.name}`}
                        >
                          <Trash2 className="size-3.5" />
                        </button>
                      </div>
                      {item.selectedCustomizations.length > 0 && (
                        <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-1">
                          + {item.selectedCustomizations.map((c) => c.name).join(", ")}
                        </p>
                      )}
                      <div className="mt-2 flex items-center justify-between">
                        <span className="text-sm font-semibold">₹{unitPrice * item.quantity}</span>
                        <div className="flex items-center gap-2 rounded-lg border border-border bg-card px-1.5 py-0.5">
                          <button
                            onClick={() => updateCartQty(item.key, -1)}
                            className="p-1 text-muted-foreground hover:text-primary"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="size-3" />
                          </button>
                          <span className="w-5 text-center text-xs font-bold">{item.quantity}</span>
                          <button
                            onClick={() => updateCartQty(item.key, 1)}
                            className="p-1 text-muted-foreground hover:text-primary"
                            aria-label="Increase quantity"
                          >
                            <Plus className="size-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              {/* Coupon box */}
              <div className="rounded-xl border border-dashed border-primary/40 bg-primary/5 p-3">
                {state.appliedCouponCode ? (
                  <div className="flex items-center justify-between text-sm">
                    <span className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-400">
                      <Tag className="size-4" />
                      {state.appliedCouponCode} applied (-₹{cartTotals.discount})
                    </span>
                    <button onClick={removeCoupon} className="text-xs font-medium text-destructive hover:underline">
                      Remove
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <input
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="Coupon code (e.g. WELCOME50)"
                      className="flex-1 rounded-lg border border-input bg-background px-3 py-1.5 text-xs uppercase focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                    <Button type="submit" size="sm" variant="outline" className="text-xs">
                      Apply
                    </Button>
                  </form>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer bill summary */}
        {state.cart.length > 0 && (
          <div className="border-t border-border bg-muted/20 px-5 py-4 space-y-3">
            <div className="space-y-1.5 text-xs">
              <div className="flex justify-between text-muted-foreground">
                <span>Subtotal</span>
                <span className="font-medium text-foreground">₹{cartTotals.subtotal}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Delivery Fee</span>
                <span className="font-medium text-foreground">₹{cartTotals.deliveryFee}</span>
              </div>
              <div className="flex justify-between text-muted-foreground">
                <span>Taxes & GST (5%)</span>
                <span className="font-medium text-foreground">₹{cartTotals.tax}</span>
              </div>
              {cartTotals.discount > 0 && (
                <div className="flex justify-between text-emerald-600 font-medium">
                  <span>Coupon Discount</span>
                  <span>-₹{cartTotals.discount}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-2 text-sm font-bold text-foreground">
                <span>Total Payable</span>
                <span>₹{cartTotals.total}</span>
              </div>
            </div>
            <Button asChild className="w-full h-11 gap-2 shadow-md shadow-primary/20" onClick={onClose}>
              <Link to="/checkout">
                Proceed to Checkout <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        )}
      </aside>
    </div>
  );
}

import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, ShoppingBag, Trash2, ArrowRight, Store } from "lucide-react";
import { useCart } from "@/lib/cart";
import { useAuth } from "@/hooks/use-auth";
import { calculateOrderTotals } from "@/lib/pricing";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";
import { AuthModal } from "@/components/auth-modal";
import { restaurantsQuery } from "@/lib/queries";

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
}

export function CartDrawer({ open, onClose }: CartDrawerProps) {
  const { items, subtotal, updateQty, clear, restaurantId } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [authOpen, setAuthOpen] = useState(false);
  const { data: restaurants = [] } = useQuery(restaurantsQuery);
  const restaurant = restaurants.find((candidate) => candidate.id === restaurantId);

  const deliveryFee = items.length > 0 ? (restaurant?.delivery_fee ?? 0) : 0;
  const { tax, total } = calculateOrderTotals(items, deliveryFee);

  const handleCheckout = () => {
    if (!user) {
      setAuthOpen(true);
      return;
    }
    onClose();
  };

  return (
    <>
      <Sheet open={open} onOpenChange={(v) => !v && onClose()}>
        <SheetContent className="flex w-full flex-col sm:max-w-md p-0 gap-0">
          {/* Header */}
          <SheetHeader className="px-5 py-4 border-b border-border bg-gradient-to-r from-navy-deep to-navy-deep/90">
            <SheetTitle className="flex items-center gap-2.5 font-display text-2xl text-white">
              <div className="flex size-8 items-center justify-center rounded-lg bg-primary/20">
                <ShoppingBag className="size-4.5 text-primary" />
              </div>
              Your Cart
            </SheetTitle>
            {restaurant && (
              <div className="flex items-center gap-1.5 text-xs text-white/60 mt-0.5">
                <Store className="size-3.5" />
                {restaurant.name}
              </div>
            )}
          </SheetHeader>

          {items.length === 0 ? (
            <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center px-5">
              <div className="flex size-20 items-center justify-center rounded-full bg-muted">
                <ShoppingBag className="size-10 text-muted-foreground/30" />
              </div>
              <div>
                <p className="font-semibold text-foreground">Your cart is empty</p>
                <p className="mt-1 text-sm text-muted-foreground">Add items from a restaurant to get started</p>
              </div>
              <Button variant="outline" onClick={onClose} asChild className="rounded-xl">
                <Link to="/">Browse restaurants</Link>
              </Button>
            </div>
          ) : (
            <>
              <div className="flex-1 overflow-y-auto px-5 py-4">
                <ul className="space-y-3">
                  {items.map((item) => (
                    <li
                      key={item.itemId}
                      className="flex items-center gap-3 rounded-2xl bg-muted/40 border border-border/50 p-3 hover:border-primary/20 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="truncate text-sm font-semibold">{item.name}</p>
                        <p className="text-xs text-muted-foreground mt-0.5">₹{item.price} each</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => updateQty(item.itemId, item.qty - 1)}
                          className="flex size-7 items-center justify-center rounded-full border border-border bg-card hover:bg-destructive/10 hover:border-destructive/30 hover:text-destructive transition-all"
                          aria-label="Decrease quantity"
                        >
                          {item.qty === 1 ? (
                            <Trash2 className="size-3.5" />
                          ) : (
                            <Minus className="size-3.5" />
                          )}
                        </button>
                        <span className="w-6 text-center text-sm font-bold">{item.qty}</span>
                        <button
                          onClick={() => updateQty(item.itemId, item.qty + 1)}
                          className="flex size-7 items-center justify-center rounded-full border border-border bg-card hover:bg-primary/10 hover:border-primary/30 hover:text-primary transition-all"
                          aria-label="Increase quantity"
                        >
                          <Plus className="size-3.5" />
                        </button>
                      </div>
                      <p className="w-16 text-right text-sm font-bold text-foreground">
                        ₹{item.qty * item.price}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="border-t border-border bg-card px-5 py-4 space-y-4">
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between text-muted-foreground">
                    <span>Subtotal</span>
                    <span>₹{subtotal}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>GST (5%)</span>
                    <span>₹{tax}</span>
                  </div>
                  <div className="flex justify-between text-muted-foreground">
                    <span>Delivery fee</span>
                    <span>
                      {restaurant ? `₹${restaurant.delivery_fee}` : "Calculated at checkout"}
                    </span>
                  </div>
                  <Separator />
                  <div className="flex justify-between font-bold text-foreground text-base">
                    <span>Total</span>
                    <span className="text-primary">₹{total}</span>
                  </div>
                </div>

                {user ? (
                  <Button className="w-full gap-2 h-11 rounded-xl shadow-md shadow-primary/20" size="lg" asChild onClick={onClose}>
                    <Link to="/checkout">
                      Proceed to Checkout <ArrowRight className="size-4" />
                    </Link>
                  </Button>
                ) : (
                  <Button className="w-full gap-2 h-11 rounded-xl" size="lg" onClick={handleCheckout}>
                    Sign in to Checkout <ArrowRight className="size-4" />
                  </Button>
                )}
                <button
                  onClick={clear}
                  className="w-full text-center text-xs text-muted-foreground hover:text-destructive transition-colors py-1"
                >
                  Clear cart
                </button>
              </div>
            </>
          )}
        </SheetContent>
      </Sheet>

      <AuthModal
        open={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={() => {
          setAuthOpen(false);
          onClose();
          navigate({ to: "/checkout" });
        }}
      />
    </>
  );
}

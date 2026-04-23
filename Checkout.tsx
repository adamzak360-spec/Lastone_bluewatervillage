import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2 } from "lucide-react";
import { getLoginUrl } from "@/const";

interface CartItem {
  productId: number;
  productName: string;
  quantity: number;
  pricePerUnit: string;
}

export default function Checkout() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [buyerInfo, setBuyerInfo] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: "",
  });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const createOrderMutation = trpc.orders.create.useMutation();

  // Load cart from localStorage
  const loadCart = () => {
    const saved = localStorage.getItem("cart");
    if (saved) {
      setCartItems(JSON.parse(saved));
    }
  };

  useEffect(() => {
    if (!user) {
      window.location.href = getLoginUrl();
      return;
    }
    loadCart();
  }, [user]);

  const validateForm = () => {
    const newErrors: Record<string, string> = {};
    
    if (!buyerInfo.name.trim()) {
      newErrors.name = "Name is required";
    }
    if (!buyerInfo.email.trim() || !buyerInfo.email.includes("@")) {
      newErrors.email = "Valid email is required";
    }
    if (cartItems.length === 0) {
      newErrors.cart = "Cart is empty";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateTotal = () => {
    return cartItems
      .reduce((total, item) => {
        const price = parseFloat(item.pricePerUnit);
        return total + price * item.quantity;
      }, 0)
      .toFixed(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      const totalAmount = calculateTotal();
      await createOrderMutation.mutateAsync({
        buyerName: buyerInfo.name,
        buyerEmail: buyerInfo.email,
        buyerPhone: buyerInfo.phone,
        totalAmount,
        items: cartItems,
      });

      // Clear cart
      localStorage.removeItem("cart");
      
      // Show success and redirect
      alert("Order placed successfully!");
      navigate("/");
    } catch (error) {
      setErrors({
        submit: "Failed to place order: " + (error as any).message,
      });
    }
  };

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-primary">Checkout</h1>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <h2 className="text-xl font-bold mb-6">Billing Information</h2>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Full Name</label>
                  <Input
                    type="text"
                    value={buyerInfo.name}
                    onChange={(e) => setBuyerInfo({ ...buyerInfo, name: e.target.value })}
                    className={errors.name ? "border-red-500" : ""}
                  />
                  {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Email</label>
                  <Input
                    type="email"
                    value={buyerInfo.email}
                    onChange={(e) => setBuyerInfo({ ...buyerInfo, email: e.target.value })}
                    className={errors.email ? "border-red-500" : ""}
                  />
                  {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Phone (Optional)</label>
                  <Input
                    type="tel"
                    value={buyerInfo.phone}
                    onChange={(e) => setBuyerInfo({ ...buyerInfo, phone: e.target.value })}
                  />
                </div>

                {errors.submit && (
                  <div className="bg-red-50 border border-red-200 rounded p-4">
                    <p className="text-red-700">{errors.submit}</p>
                  </div>
                )}

                <Button
                  type="submit"
                  size="lg"
                  className="w-full"
                  disabled={createOrderMutation.isPending}
                >
                  {createOrderMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    "Place Order"
                  )}
                </Button>
              </form>
            </Card>
          </div>

          {/* Order Summary */}
          <div>
            <Card className="p-6 sticky top-20">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              
              {cartItems.length === 0 ? (
                <p className="text-gray-500 text-center py-8">Your cart is empty</p>
              ) : (
                <>
                  <div className="space-y-4 mb-6 max-h-96 overflow-y-auto">
                    {cartItems.map((item) => (
                      <div key={item.productId} className="border-b pb-4">
                        <div className="font-medium mb-1">{item.productName}</div>
                        <div className="text-sm text-gray-600">
                          {item.quantity} x GHC {item.pricePerUnit}
                        </div>
                        <div className="text-sm font-semibold">
                          GHC {(parseFloat(item.pricePerUnit) * item.quantity).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="border-t pt-4">
                    <div className="flex justify-between items-center mb-4">
                      <span className="font-bold">Total:</span>
                      <span className="text-2xl font-bold text-primary">
                        GHC {calculateTotal()}
                      </span>
                    </div>
                  </div>
                </>
              )}

              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => navigate("/products")}
              >
                Back to Shopping
              </Button>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}

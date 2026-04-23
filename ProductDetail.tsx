import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ChevronLeft, ShoppingCart, Heart } from "lucide-react";

export default function ProductDetail() {
  const [, navigate] = useLocation();
  const { id } = useParams<{ id: string }>();
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  
  const productId = id ? parseInt(id) : 0;
  const { data: product, isLoading } = trpc.products.getById.useQuery(
    { id: productId },
    { enabled: productId > 0 }
  );

  const handleAddToCart = () => {
    if (!product) return;
    
    const cart = JSON.parse(localStorage.getItem("cart") || "[]");
    const existingItem = cart.find((item: any) => item.productId === product.id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId: product.id,
        productName: product.name,
        quantity: quantity,
        pricePerUnit: product.price,
      });
    }
    
    localStorage.setItem("cart", JSON.stringify(cart));
    alert(`Added ${quantity} item(s) to cart!`);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading product...</p>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h1>
          <Button onClick={() => navigate("/products")} className="bg-blue-600 hover:bg-blue-700">
            Back to Products
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center gap-4">
          <Button
            variant="ghost"
            onClick={() => navigate("/products")}
            className="flex items-center gap-2"
          >
            <ChevronLeft className="w-5 h-5" />
            Back
          </Button>
          <h1 className="text-2xl font-bold text-gradient">Blue Water Shopping Village</h1>
        </div>
      </div>

      {/* Product Detail */}
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Product Image */}
          <div className="animate-slide-in-left">
            <Card className="overflow-hidden bg-gray-50 p-8">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-96 object-cover rounded-lg"
                />
              ) : (
                <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                  <span className="text-gray-400">No image available</span>
                </div>
              )}
            </Card>
            
            {/* Product Strip */}
            <div className="mt-8 bg-gradient-to-r from-blue-600 via-red-500 to-green-500 text-white py-3 rounded-lg overflow-hidden">
              <div className="flex gap-8 animate-slide-right-to-left whitespace-nowrap px-4">
                {[...Array(2)].map((_, i) => (
                  <span key={i} className="text-sm font-semibold">
                    ⭐ {product.name} - GHC {product.price}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* Product Info */}
          <div className="animate-slide-in-right">
            <div className="mb-6">
              <h1 className="text-4xl font-bold text-gray-800 mb-2">{product.name}</h1>
              <div className="flex items-center gap-4">
                <span className="text-4xl font-bold text-blue-600">GHC {product.price}</span>
                <span className="text-lg text-gray-500">Stock: {product.stock}</span>
              </div>
            </div>

            {product.description && (
              <div className="mb-8">
                <h3 className="text-lg font-bold text-gray-800 mb-2">Description</h3>
                <p className="text-gray-600 leading-relaxed">{product.description}</p>
              </div>
            )}

            {/* Quantity Selector */}
            <div className="mb-8">
              <h3 className="text-lg font-bold text-gray-800 mb-4">Quantity</h3>
              <div className="flex items-center gap-4">
                <Button
                  variant="outline"
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-12 h-12 p-0"
                >
                  −
                </Button>
                <Input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-20 text-center text-lg font-bold"
                  min="1"
                  max={product.stock}
                />
                <Button
                  variant="outline"
                  onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                  className="w-12 h-12 p-0"
                >
                  +
                </Button>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-4 mb-8">
              <Button
                onClick={handleAddToCart}
                disabled={product.stock === 0}
                size="lg"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                <ShoppingCart className="mr-2 w-5 h-5" />
                Add to Cart
              </Button>
              <Button
                variant="outline"
                onClick={() => setIsWishlisted(!isWishlisted)}
                size="lg"
                className="w-12 h-12 p-0"
              >
                <Heart
                  className={`w-5 h-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`}
                />
              </Button>
            </div>

            {/* Product Info Cards */}
            <div className="grid grid-cols-3 gap-4">
              <Card className="p-4 text-center hover-lift">
                <div className="text-2xl mb-2">✓</div>
                <p className="text-sm font-semibold text-gray-800">Quality</p>
                <p className="text-xs text-gray-600">Premium product</p>
              </Card>
              <Card className="p-4 text-center hover-lift">
                <div className="text-2xl mb-2">⚡</div>
                <p className="text-sm font-semibold text-gray-800">Fast</p>
                <p className="text-xs text-gray-600">Quick delivery</p>
              </Card>
              <Card className="p-4 text-center hover-lift">
                <div className="text-2xl mb-2">💰</div>
                <p className="text-sm font-semibold text-gray-800">Best Price</p>
                <p className="text-xs text-gray-600">Guaranteed</p>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

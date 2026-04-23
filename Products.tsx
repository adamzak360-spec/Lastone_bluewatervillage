import React, { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Loader2, ShoppingCart, X } from "lucide-react";
import { useAuth } from "@/_core/hooks/useAuth";
import { getLoginUrl } from "@/const";
import { useLocation } from "wouter";
import type { Product } from "../../../drizzle/schema";

interface CartItem {
  productId: number;
  productName: string;
  quantity: number;
  pricePerUnit: string;
}

export default function Products() {
  const [, navigate] = useLocation();
  const { user } = useAuth();
  const { data: products, isLoading } = trpc.products.list.useQuery();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [isClient, setIsClient] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);

  // Load cart from localStorage on component mount
  useEffect(() => {
    setIsClient(true);
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error("Failed to load cart from localStorage:", error);
      }
    }
  }, []);

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (isClient && cart.length > 0) {
      localStorage.setItem("cart", JSON.stringify(cart));
    }
  }, [cart, isClient]);

  const filteredProducts = (products || []).filter((p) =>
    p.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const addToCart = (product: Product) => {
    setCart((prevCart) => {
      const existingItem = prevCart.find((item) => item.productId === product.id);
      let updatedCart;
      if (existingItem) {
        updatedCart = prevCart.map((item) =>
          item.productId === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      } else {
        updatedCart = [
          ...prevCart,
          {
            productId: product.id,
            productName: product.name,
            quantity: 1,
            pricePerUnit: product.price,
          },
        ];
      }
      return updatedCart;
    });
  };

  const openProductDetails = (product: Product) => {
    setSelectedProduct(product);
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedProduct(null);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center mb-4">
            <h1 className="text-3xl font-bold text-blue-600">Our Products</h1>
            <button
              onClick={() => navigate("/cart")}
              className="relative hover:text-blue-600 transition-colors"
            >
              <ShoppingCart className="w-6 h-6" />
              {isClient && cart.length > 0 && (
                <span className="absolute -top-2 -right-2 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cart.length}
                </span>
              )}
            </button>
          </div>

          {/* Search Bar */}
          <Input
            placeholder="Search products..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full"
          />
        </div>
      </div>

      {/* Products Grid */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        {isLoading ? (
          <div className="flex justify-center items-center h-64">
            <Loader2 className="animate-spin w-8 h-8" />
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No products found</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {filteredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-lg transition-shadow bg-white">
                {/* Product Image */}
                <div className="bg-gray-200 h-48 overflow-hidden">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover hover:scale-105 transition-transform"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>

                {/* Product Info */}
                <div className="p-4">
                  {/* Product Name */}
                  <h3 className="font-bold text-lg text-gray-800 mb-2 line-clamp-2">
                    {product.name}
                  </h3>

                  {/* Price */}
                  <p className="text-2xl font-bold text-blue-600 mb-2">
                    GHC {product.price}
                  </p>

                  {/* Stock Status */}
                  <p className="text-sm font-semibold text-green-600 mb-2">
                    In Stock ({product.stock})
                  </p>

                  {/* Description */}
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {product.description || "Quality product"}
                  </p>

                  {/* Buttons */}
                  <div className="flex gap-2">
                    <Button
                      onClick={() => openProductDetails(product)}
                      variant="outline"
                      className="flex-1 border-gray-300 text-gray-700 hover:bg-gray-50"
                    >
                      View Details
                    </Button>
                    <Button
                      onClick={() => {
                        addToCart(product);
                      }}
                      disabled={product.stock === 0}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      Add to Cart
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Product Detail Modal */}
      {showModal && selectedProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl max-h-96 overflow-y-auto bg-white">
            <div className="p-6">
              {/* Close Button */}
              <button
                onClick={closeModal}
                className="absolute top-4 right-4 text-gray-500 hover:text-gray-700"
              >
                <X className="w-6 h-6" />
              </button>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Product Image */}
                <div>
                  {selectedProduct.image ? (
                    <img
                      src={selectedProduct.image}
                      alt={selectedProduct.name}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  ) : (
                    <div className="w-full h-64 bg-gray-200 rounded-lg flex items-center justify-center text-gray-400">
                      No Image
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div>
                  <h2 className="text-3xl font-bold text-gray-800 mb-4">
                    {selectedProduct.name}
                  </h2>

                  <p className="text-3xl font-bold text-blue-600 mb-4">
                    GHC {selectedProduct.price}
                  </p>

                  <p className="text-lg font-semibold text-green-600 mb-4">
                    In Stock ({selectedProduct.stock})
                  </p>

                  <p className="text-gray-600 mb-6 leading-relaxed">
                    {selectedProduct.description || "Quality product from Blue Water Shopping Village"}
                  </p>

                  {/* Additional Details */}
                  <div className="space-y-3 mb-6 border-t pt-4">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Category:</span>
                      <span className="font-semibold">{selectedProduct.description || "General"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Currency:</span>
                      <span className="font-semibold">{selectedProduct.currency || "GHC"}</span>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3">
                    <Button
                      onClick={() => {
                        addToCart(selectedProduct);
                        closeModal();
                      }}
                      disabled={selectedProduct.stock === 0}
                      className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3"
                      size="lg"
                    >
                      Add to Cart
                    </Button>
                    <Button
                      onClick={closeModal}
                      variant="outline"
                      className="flex-1 py-3"
                      size="lg"
                    >
                      Close
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}

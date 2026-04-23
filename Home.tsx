import React, { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ChevronRight, MapPin, Phone, Mail, X } from "lucide-react";
import { useLocation } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Product } from "../../../drizzle/schema";

export default function Home() {
  const [, navigate] = useLocation();
  const { data: products } = trpc.products.list.useQuery();
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [cart, setCart] = useState<any[]>([]);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
    const savedCart = localStorage.getItem("cart");
    if (savedCart) {
      try {
        setCart(JSON.parse(savedCart));
      } catch (error) {
        console.error("Failed to load cart:", error);
      }
    }
  }, []);

  useEffect(() => {
    if (products && products.length > 0) {
      setFeaturedProducts(products.slice(0, 6));
    }
  }, [products]);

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
      if (isClient) {
        localStorage.setItem("cart", JSON.stringify(updatedCart));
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
    <div className="min-h-screen bg-white">
      {/* Header with Blue Background */}
      <div className="bg-blue-600 text-white py-3 overflow-hidden">
        <div className="flex gap-8 animate-slide-right-to-left whitespace-nowrap px-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="flex gap-8">
              {featuredProducts.map((product) => (
                <span key={`${i}-${product.id}`} className="text-sm font-semibold">
                  ⭐ {product.name} - GHC {product.price}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* Navigation Bar */}
      <nav className="sticky top-0 z-40 bg-white border-b border-gray-200 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <div className="text-2xl font-bold text-blue-600">
            🏪 Blue Water Shopping Village
          </div>
          <div className="hidden md:flex gap-8 items-center">
            <a href="/" className="text-gray-700 hover:text-blue-600 transition-colors">Home</a>
            <a href="/products" className="text-gray-700 hover:text-blue-600 transition-colors">Products</a>
            <a href="#about" className="text-gray-700 hover:text-blue-600 transition-colors">About</a>
            <a href="#contact" className="text-gray-700 hover:text-blue-600 transition-colors">Contact</a>
            <a href="/admin" className="text-gray-700 hover:text-red-600 transition-colors font-semibold">Admin</a>
          </div>
          <Button onClick={() => navigate("/products")} className="bg-blue-600 hover:bg-blue-700">
            Shop Now
          </Button>
        </div>
      </nav>

      {/* BLUE SECTION - Hero */}
      <section className="bg-blue-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold mb-6">
                Your Trusted Supermarket for Fresh, Quality Products
              </h1>
              <p className="text-xl text-blue-100 mb-8">
                Shop our wide selection of premium products with accurate pricing and fast delivery. Experience the best shopping at Blue Water Shopping Village.
              </p>
              <div className="flex gap-4">
                <Button
                  onClick={() => navigate("/products")}
                  size="lg"
                  className="bg-white text-blue-600 hover:bg-blue-50 px-8 font-semibold"
                >
                  Shop Now <ChevronRight className="ml-2 w-5 h-5" />
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  className="border-2 border-white text-white hover:bg-blue-700 px-8"
                >
                  View Products
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-6">
              <div className="bg-blue-700 p-6 rounded-lg text-center">
                <div className="text-4xl font-bold mb-2">✓</div>
                <p className="text-blue-100">Quality Products</p>
              </div>
              <div className="bg-blue-700 p-6 rounded-lg text-center">
                <div className="text-4xl font-bold mb-2">⚡</div>
                <p className="text-blue-100">Fast Delivery</p>
              </div>
              <div className="bg-blue-700 p-6 rounded-lg text-center">
                <div className="text-4xl font-bold mb-2">💰</div>
                <p className="text-blue-100">Best Prices</p>
              </div>
              <div className="bg-blue-700 p-6 rounded-lg text-center">
                <div className="text-4xl font-bold mb-2">🛒</div>
                <p className="text-blue-100">Easy Shopping</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* RED SECTION - Featured Products */}
      <section className="bg-red-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold mb-4 text-center">Featured Products</h2>
          <p className="text-red-100 text-center mb-12 text-lg">Check out our most popular items</p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <Card key={product.id} className="overflow-hidden hover:shadow-xl transition-shadow bg-white">
                {product.image && (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-48 object-cover"
                  />
                )}
                <div className="p-6">
                  <h3 className="font-bold text-lg text-gray-800 mb-2">{product.name}</h3>
                  {product.description && (
                    <p className="text-sm text-gray-600 mb-4">{product.description}</p>
                  )}
                  <div className="flex justify-between items-center mb-4">
                    <span className="text-2xl font-bold text-red-600">GHC {product.price}</span>
                    <span className="text-sm text-green-600 font-semibold">In Stock ({product.stock})</span>
                  </div>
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
                    className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                  >
                    Add to Cart
                  </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* GREEN SECTION - About */}
      <section id="about" className="bg-green-600 text-white py-20">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-4xl font-bold mb-6">About Blue Water Shopping Village</h2>
              <p className="text-green-100 text-lg mb-6">
                We are Ghana's leading online supermarket, dedicated to bringing fresh, quality products to your doorstep. With over a decade of experience in retail, we understand what our customers need.
              </p>
              <p className="text-green-100 text-lg mb-6">
                Our mission is to make shopping convenient, affordable, and reliable for every family in Ghana. We pride ourselves on accurate pricing, fast delivery, and excellent customer service.
              </p>
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center">✓</div>
                  <span className="text-green-100">100% Authentic Products</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center">✓</div>
                  <span className="text-green-100">Same-Day Delivery Available</span>
                </div>
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-green-700 rounded-full flex items-center justify-center">✓</div>
                  <span className="text-green-100">24/7 Customer Support</span>
                </div>
              </div>
            </div>
            <div className="bg-green-700 p-8 rounded-lg">
              <h3 className="text-2xl font-bold mb-6">Why Choose Us?</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-bold text-lg mb-2">Wide Selection</h4>
                  <p className="text-green-100">Over 1000+ products from groceries to household items</p>
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-2">Competitive Prices</h4>
                  <p className="text-green-100">Best prices guaranteed with regular discounts</p>
                </div>
                <div>
                  <h4 className="font-bold text-lg mb-2">Reliable Delivery</h4>
                  <p className="text-green-100">Fast and secure delivery to your location</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* BLUE SECTION - Contact */}
      <section id="contact" className="bg-blue-50 py-20">
        <div className="max-w-7xl mx-auto px-4">
          <h2 className="text-4xl font-bold text-center mb-4 text-blue-600">Get in Touch</h2>
          <p className="text-center text-gray-600 mb-12 text-lg">Have questions? We'd love to hear from you</p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <Card className="p-8 text-center border-2 border-blue-200">
              <Phone className="w-12 h-12 text-blue-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Call Us</h3>
              <p className="text-gray-600">+233 (0) 123 456 789</p>
              <p className="text-sm text-gray-500 mt-2">Available 24/7</p>
            </Card>
            
            <Card className="p-8 text-center border-2 border-red-200">
              <Mail className="w-12 h-12 text-red-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Email Us</h3>
              <p className="text-gray-600">info@bluewatervillage.com</p>
              <p className="text-sm text-gray-500 mt-2">Response within 24 hours</p>
            </Card>
            
            <Card className="p-8 text-center border-2 border-green-200">
              <MapPin className="w-12 h-12 text-green-600 mx-auto mb-4" />
              <h3 className="font-bold text-lg mb-2">Visit Us</h3>
              <p className="text-gray-600">123 Main Street, Accra</p>
              <p className="text-sm text-gray-500 mt-2">Mon-Sat: 9AM-6PM</p>
            </Card>
          </div>
        </div>
      </section>

      {/* RED SECTION - Call to Action */}
      <section className="bg-red-600 text-white py-16">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h2 className="text-4xl font-bold mb-6">Ready to Shop?</h2>
          <p className="text-xl text-red-100 mb-8">Start shopping now and get your favorite products delivered to your door</p>
          <Button
            onClick={() => navigate("/products")}
            size="lg"
            className="bg-white text-red-600 hover:bg-red-50 px-12 font-bold text-lg"
          >
            Start Shopping Now
          </Button>
        </div>
      </section>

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
                ✕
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

                  <p className="text-3xl font-bold text-red-600 mb-4">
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
                      className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3"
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

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12">
        <div className="max-w-7xl mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-white mb-4">About</h4>
              <p className="text-sm">Blue Water Shopping Village is your trusted online supermarket in Ghana</p>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Quick Links</h4>
              <ul className="text-sm space-y-2">
                <li><a href="/" className="hover:text-white">Home</a></li>
                <li><a href="/products" className="hover:text-white">Products</a></li>
                <li><a href="#about" className="hover:text-white">About</a></li>
                <li><a href="#contact" className="hover:text-white">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Customer Service</h4>
              <ul className="text-sm space-y-2">
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Shipping Info</a></li>
                <li><a href="#" className="hover:text-white">Returns</a></li>
                <li><a href="#" className="hover:text-white">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold text-white mb-4">Contact</h4>
              <p className="text-sm">📞 +233 123 456 789</p>
              <p className="text-sm">📧 info@bluewatervillage.com</p>
              <p className="text-sm">📍 Accra, Ghana</p>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-8 text-center text-sm">
            <p>&copy; 2026 Blue Water Shopping Village. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

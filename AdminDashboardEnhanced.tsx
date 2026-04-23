import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { MapPin, Package, ShoppingCart, Plus, Edit2, Trash2, MapPinIcon } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboardEnhanced() {
  const { user, loading: authLoading } = useAuth();
  const [showMapModal, setShowMapModal] = useState(false);

  // Products queries
  const { data: products, refetch: refetchProducts } = trpc.products.list.useQuery();
  const createProductMutation = trpc.products.create.useMutation();
  const updateProductMutation = trpc.products.update.useMutation();
  const deleteProductMutation = trpc.products.delete.useMutation();

  // Orders queries
  const { data: orders, refetch: refetchOrders } = trpc.orders.listAll.useQuery();
  const updateOrderStatusMutation = trpc.orders.updateStatus.useMutation();

  // Upload mutation
  const uploadMutation = trpc.upload.image.useMutation();

  // Form states
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
    image: "",
  });
  const [editingProduct, setEditingProduct] = useState<any>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  // Check authorization
  if (authLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!user || user.role !== "admin") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-gray-600">You must be an admin to access this page.</p>
        </Card>
      </div>
    );
  }

  // Handle image upload
  const handleImageUpload = async (file: File) => {
    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const data = e.target?.result as string;
        const base64Data = data.split(",")[1];
        const result = await uploadMutation.mutateAsync({
          filename: file.name,
          data: base64Data,
          mimeType: file.type,
        });
        setNewProduct({ ...newProduct, image: result.url });
        toast.success("Image uploaded successfully!");
      };
      reader.readAsDataURL(file);
    } catch (error) {
      toast.error("Failed to upload image");
    }
  };

  // Handle product creation
  const handleCreateProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      await createProductMutation.mutateAsync({
        name: newProduct.name,
        description: newProduct.description,
        price: newProduct.price,
        stock: parseInt(newProduct.stock),
        image: newProduct.image,
      });
      toast.success("Product created successfully!");
      setNewProduct({ name: "", description: "", price: "", stock: "", image: "" });
      refetchProducts();
    } catch (error) {
      toast.error("Failed to create product");
    }
  };

  // Handle product update
  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    try {
      await updateProductMutation.mutateAsync({
        id: editingProduct.id,
        name: editingProduct.name,
        description: editingProduct.description,
        price: editingProduct.price,
        stock: editingProduct.stock,
        image: editingProduct.image,
      });
      toast.success("Product updated successfully!");
      setEditingProduct(null);
      refetchProducts();
    } catch (error) {
      toast.error("Failed to update product");
    }
  };

  // Handle product deletion
  const handleDeleteProduct = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      await deleteProductMutation.mutateAsync({ id });
      toast.success("Product deleted successfully!");
      refetchProducts();
    } catch (error) {
      toast.error("Failed to delete product");
    }
  };

  // Handle order status update
  const handleUpdateOrderStatus = async (orderId: number, status: "pending" | "completed" | "cancelled") => {
    try {
      await updateOrderStatusMutation.mutateAsync({ orderId, status });
      toast.success("Order status updated!");
      refetchOrders();
    } catch (error) {
      toast.error("Failed to update order status");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-600 to-green-600 text-white py-8 sticky top-0 z-40 shadow-lg">
        <div className="max-w-7xl mx-auto px-4">
          <h1 className="text-4xl font-bold mb-2">Admin Dashboard</h1>
          <p className="text-blue-100">Welcome, {user?.name}! Manage your store here.</p>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs defaultValue="products" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-8">
            <TabsTrigger value="products" className="flex gap-2 items-center">
              <Package className="w-4 h-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="orders" className="flex gap-2 items-center">
              <ShoppingCart className="w-4 h-4" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="location" className="flex gap-2 items-center">
              <MapPin className="w-4 h-4" />
              Location
            </TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-8">
            {/* Add Product Form */}
            <Card className="p-8 bg-white">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <Plus className="w-6 h-6 text-blue-600" />
                Add New Product
              </h2>

              <div className="space-y-4">
                {/* Image Upload */}
                <div>
                  <label className="block text-sm font-semibold mb-2">Product Image</label>
                  <div className="border-2 border-dashed border-blue-300 rounded-lg p-6 text-center hover:bg-blue-50 transition-colors">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          setSelectedFile(file);
                          handleImageUpload(file);
                        }
                      }}
                      className="hidden"
                      id="image-upload"
                    />
                    <label htmlFor="image-upload" className="cursor-pointer block">
                      <p className="text-gray-600">Click to upload or drag and drop</p>
                      <p className="text-sm text-gray-400">PNG, JPG, WebP (max 5MB)</p>
                    </label>
                  </div>
                  {newProduct.image && (
                    <div className="mt-4">
                      <img src={newProduct.image} alt="Preview" className="w-32 h-32 object-cover rounded-lg" />
                    </div>
                  )}
                </div>

                {/* Product Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Product Name *</label>
                    <Input
                      value={newProduct.name}
                      onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                      placeholder="e.g., Fresh Tomatoes"
                      className="w-full"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold mb-2">Price (GHC) *</label>
                    <Input
                      value={newProduct.price}
                      onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                      placeholder="e.g., 20.00"
                      className="w-full"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Description</label>
                  <Input
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                    placeholder="Product description"
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold mb-2">Stock Quantity *</label>
                  <Input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    placeholder="0"
                    className="w-full"
                  />
                </div>

                <Button
                  onClick={handleCreateProduct}
                  disabled={createProductMutation.isPending}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white"
                >
                  {createProductMutation.isPending ? "Creating..." : "Create Product"}
                </Button>
              </div>
            </Card>

            {/* Products List */}
            <div>
              <h2 className="text-2xl font-bold mb-6">Your Products</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products?.map((product) => (
                  <Card key={product.id} className="overflow-hidden hover-lift">
                    {product.image && (
                      <img src={product.image} alt={product.name} className="w-full h-48 object-cover" />
                    )}
                    <div className="p-4">
                      <h3 className="font-bold text-lg mb-2">{product.name}</h3>
                      <p className="text-sm text-gray-600 mb-4 line-clamp-2">{product.description}</p>
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-2xl font-bold text-blue-600">GHC {product.price}</span>
                        <span className="text-sm text-gray-500">Stock: {product.stock}</span>
                      </div>
                      <div className="flex gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex-1"
                              onClick={() => setEditingProduct(product)}
                            >
                              <Edit2 className="w-4 h-4 mr-1" />
                              Edit
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Edit Product</DialogTitle>
                            </DialogHeader>
                            {editingProduct && (
                              <div className="space-y-4">
                                <Input
                                  value={editingProduct.name}
                                  onChange={(e) => setEditingProduct({ ...editingProduct, name: e.target.value })}
                                  placeholder="Product name"
                                />
                                <Input
                                  value={editingProduct.price}
                                  onChange={(e) => setEditingProduct({ ...editingProduct, price: e.target.value })}
                                  placeholder="Price"
                                />
                  <Input
                    value={editingProduct.stock}
                    onChange={(e) => setEditingProduct({ ...editingProduct, stock: parseInt(e.target.value) || 0 })}
                    placeholder="Stock"
                    type="number"
                  />
                                <Button
                                  onClick={handleUpdateProduct}
                                  className="w-full bg-blue-600 hover:bg-blue-700"
                                >
                                  Save Changes
                                </Button>
                              </div>
                            )}
                          </DialogContent>
                        </Dialog>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <h2 className="text-2xl font-bold">Customer Orders</h2>
            <div className="space-y-4">
              {orders && orders.length > 0 ? (
                orders.map((order: any) => (
                  <Card key={order.id} className="p-6 hover-lift">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
                      <div>
                        <p className="text-sm text-gray-600">Order ID</p>
                        <p className="font-bold text-lg">#{order.id}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Customer</p>
                        <p className="font-bold">{order.buyerName}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Total Amount</p>
                        <p className="font-bold text-blue-600">GHC {order.totalAmount}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Status</p>
                        <p className={`font-bold ${order.status === "completed" ? "text-green-600" : order.status === "pending" ? "text-yellow-600" : "text-red-600"}`}>
                          {order.status}
                        </p>
                      </div>
                    </div>

                    {/* Order Items */}
                    <div className="bg-gray-50 rounded-lg p-4 mb-4">
                      <h4 className="font-bold mb-3">Items Ordered:</h4>
                      {order.items && order.items.length > 0 ? (
                        <div className="space-y-2">
                          {order.items.map((item: any, idx: number) => (
                            <div key={idx} className="flex justify-between text-sm">
                              <span>{item.productName} x {item.quantity}</span>
                              <span className="font-semibold">GHC {item.price}</span>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-gray-600 text-sm">No items</p>
                      )}
                    </div>

                    {/* Contact Info */}
                    <div className="grid grid-cols-2 gap-4 mb-4 text-sm">
                      <div>
                        <p className="text-gray-600">Email</p>
                        <p className="font-semibold">{order.buyerEmail}</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Phone</p>
                        <p className="font-semibold">{order.buyerPhone}</p>
                      </div>
                    </div>

                    {/* Status Update */}
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(order.id, "pending")}
                        variant={order.status === "pending" ? "default" : "outline"}
                        className={order.status === "pending" ? "bg-yellow-600 hover:bg-yellow-700" : ""}
                      >
                        Pending
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(order.id, "completed")}
                        variant={order.status === "completed" ? "default" : "outline"}
                        className={order.status === "completed" ? "bg-green-600 hover:bg-green-700" : ""}
                      >
                        Completed
                      </Button>
                      <Button
                        size="sm"
                        onClick={() => handleUpdateOrderStatus(order.id, "cancelled")}
                        variant={order.status === "cancelled" ? "default" : "outline"}
                        className={order.status === "cancelled" ? "bg-red-600 hover:bg-red-700" : ""}
                      >
                        Cancelled
                      </Button>
                    </div>
                  </Card>
                ))
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-gray-600">No orders yet</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Location Tab */}
          <TabsContent value="location" className="space-y-6">
            <Card className="p-8">
              <h2 className="text-2xl font-bold mb-6 flex items-center gap-2">
                <MapPinIcon className="w-6 h-6 text-blue-600" />
                Store Location
              </h2>

              <div className="space-y-4 mb-6">
                <div>
                  <h3 className="font-bold text-lg mb-2">Blue Water Shopping Village Supermarket</h3>
                  <p className="text-gray-600 mb-4">Accra, Ghana</p>
                  <Button
                    onClick={() => setShowMapModal(true)}
                    className="bg-blue-600 hover:bg-blue-700 flex items-center gap-2"
                  >
                    <MapPin className="w-4 h-4" />
                    View on Map
                  </Button>
                </div>
              </div>

              {/* Map Modal */}
              <Dialog open={showMapModal} onOpenChange={setShowMapModal}>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Store Location</DialogTitle>
                  </DialogHeader>
                  <div className="w-full h-96 bg-gray-200 rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-600">Google Maps integration coming soon</p>
                      <p className="text-sm text-gray-500">Location: Accra, Ghana</p>
                    </div>
                  </div>
                </DialogContent>
              </Dialog>

              {/* Store Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
                <Card className="p-4 bg-blue-50">
                  <h4 className="font-bold mb-2">📞 Phone</h4>
                  <p className="text-gray-700">+233 XXX XXX XXXX</p>
                </Card>
                <Card className="p-4 bg-green-50">
                  <h4 className="font-bold mb-2">📧 Email</h4>
                  <p className="text-gray-700">info@bluewatervillage.com</p>
                </Card>
                <Card className="p-4 bg-red-50">
                  <h4 className="font-bold mb-2">🕐 Hours</h4>
                  <p className="text-gray-700">Mon-Sun: 8AM - 8PM</p>
                </Card>
                <Card className="p-4 bg-yellow-50">
                  <h4 className="font-bold mb-2">🚚 Delivery</h4>
                  <p className="text-gray-700">Same-day available</p>
                </Card>
              </div>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Loader2, Plus, Edit2, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";

export default function AdminDashboard() {
  const { user } = useAuth();
  const utils = trpc.useUtils();
  
  // Queries
  const { data: products, isLoading: productsLoading } = trpc.products.list.useQuery();
  const { data: orders, isLoading: ordersLoading } = trpc.orders.listAll.useQuery();
  
  // Mutations
  const createProductMutation = trpc.products.create.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      setNewProduct({ name: "", description: "", price: "", stock: "" });
      toast.success("Product added successfully!");
    },
    onError: (error) => {
      toast.error("Failed to add product: " + error.message);
    },
  });

  const updateProductMutation = trpc.products.update.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      setEditingId(null);
      setEditProduct({ name: "", description: "", price: "", stock: "" });
      toast.success("Product updated successfully!");
    },
    onError: (error) => {
      toast.error("Failed to update product: " + error.message);
    },
  });

  const deleteProductMutation = trpc.products.delete.useMutation({
    onSuccess: () => {
      utils.products.list.invalidate();
      toast.success("Product deleted successfully!");
    },
    onError: (error) => {
      toast.error("Failed to delete product: " + error.message);
    },
  });

  const updateOrderStatusMutation = trpc.orders.updateStatus.useMutation({
    onSuccess: () => {
      utils.orders.listAll.invalidate();
      toast.success("Order status updated!");
    },
    onError: (error) => {
      toast.error("Failed to update order: " + error.message);
    },
  });
  
  const [activeTab, setActiveTab] = useState("orders");
  const [newProduct, setNewProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editProduct, setEditProduct] = useState({
    name: "",
    description: "",
    price: "",
    stock: "",
  });
  const [uploadedImage, setUploadedImage] = useState<{ url: string; filename: string } | null>(null);
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const uploadImageMutation = trpc.upload.image.useMutation({
    onSuccess: (data) => {
      setUploadedImage(data);
      toast.success("Image uploaded successfully!");
      setIsUploadingImage(false);
    },
    onError: (error) => {
      toast.error("Failed to upload image: " + error.message);
      setIsUploadingImage(false);
    },
  });

  // Check if user is admin
  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Card className="p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">Access Denied</h1>
          <p className="text-gray-600">You do not have permission to access the admin dashboard.</p>
        </Card>
      </div>
    );
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Please select a valid image file");
      return;
    }

    setIsUploadingImage(true);
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64 = event.target?.result as string;
      const base64Data = base64.split(",")[1];
      
      await uploadImageMutation.mutateAsync({
        filename: file.name,
        data: base64Data,
        mimeType: file.type,
      });
    };
    reader.readAsDataURL(file);
  };

  const handleAddProduct = async () => {
    if (!newProduct.name || !newProduct.price || !newProduct.stock) {
      toast.error("Please fill in all required fields");
      return;
    }

    await createProductMutation.mutateAsync({
      name: newProduct.name,
      description: newProduct.description,
      price: newProduct.price,
      stock: parseInt(newProduct.stock),
      image: uploadedImage?.url,
    });
  };

  const handleUpdateProduct = async (productId: number) => {
    if (!editProduct.name || !editProduct.price || !editProduct.stock) {
      toast.error("Please fill in all required fields");
      return;
    }

    await updateProductMutation.mutateAsync({
      id: productId,
      name: editProduct.name,
      description: editProduct.description,
      price: editProduct.price,
      stock: parseInt(editProduct.stock),
    });
  };

  const handleDeleteProduct = async (productId: number) => {
    if (confirm("Are you sure you want to delete this product?")) {
      await deleteProductMutation.mutateAsync({ id: productId });
    }
  };

  const handleUpdateOrderStatus = async (orderId: number, status: "pending" | "completed" | "cancelled") => {
    await updateOrderStatusMutation.mutateAsync({
      orderId,
      status,
    });
  };

  const startEditProduct = (product: any) => {
    setEditingId(product.id);
    setEditProduct({
      name: product.name,
      description: product.description || "",
      price: product.price,
      stock: product.stock.toString(),
    });
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-white border-b sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <h1 className="text-2xl font-bold text-primary">Admin Dashboard</h1>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="orders">Orders</TabsTrigger>
            <TabsTrigger value="products">Products</TabsTrigger>
          </TabsList>

          {/* Orders Tab */}
          <TabsContent value="orders" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">Customer Orders</h2>
              {ordersLoading ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="animate-spin w-8 h-8" />
                </div>
              ) : orders && orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.map((order) => (
                    <Card key={order.id} className="p-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <h3 className="font-semibold text-lg mb-2">Order #{order.id}</h3>
                          <div className="space-y-1 text-sm">
                            <p><span className="font-medium">Buyer:</span> {order.buyerName}</p>
                            <p><span className="font-medium">Email:</span> {order.buyerEmail}</p>
                            {order.buyerPhone && (
                              <p><span className="font-medium">Phone:</span> {order.buyerPhone}</p>
                            )}
                          </div>
                        </div>
                        <div>
                          <div className="space-y-1 text-sm">
                            <p><span className="font-medium">Status:</span> 
                              <span className={`ml-2 px-2 py-1 rounded text-xs font-semibold ${
                                order.status === 'completed' ? 'bg-green-100 text-green-800' :
                                order.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-red-100 text-red-800'
                              }`}>
                                {order.status.toUpperCase()}
                              </span>
                            </p>
                            <p><span className="font-medium">Total:</span> {order.currency} {order.totalAmount}</p>
                            <p><span className="font-medium">Date:</span> {new Date(order.createdAt).toLocaleDateString()}</p>
                          </div>
                        </div>
                      </div>

                      {/* Order Items */}
                      <div className="border-t pt-4">
                        <h4 className="font-semibold mb-3">Order Items</h4>
                        <div className="space-y-2">
                          {(order as any).items && (order as any).items.map((item: any) => (
                            <div key={item.id} className="flex justify-between items-center text-sm bg-gray-50 p-3 rounded">
                              <div>
                                <p className="font-medium">{item.productName}</p>
                                <p className="text-gray-600">Qty: {item.quantity} x {item.currency} {item.pricePerUnit}</p>
                              </div>
                              <p className="font-semibold">{item.currency} {(parseFloat(item.pricePerUnit) * item.quantity).toFixed(2)}</p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Status Update */}
                      <div className="border-t pt-4 mt-4">
                        <p className="text-sm font-medium mb-2">Update Status:</p>
                        <div className="flex gap-2">
                          {(['pending', 'completed', 'cancelled'] as const).map((status) => (
                            <Button
                              key={status}
                              variant={order.status === status ? "default" : "outline"}
                              size="sm"
                              disabled={updateOrderStatusMutation.isPending}
                              onClick={() => handleUpdateOrderStatus(order.id, status)}
                            >
                              {updateOrderStatusMutation.isPending ? (
                                <Loader2 className="h-3 w-3 animate-spin mr-1" />
                              ) : null}
                              {status.charAt(0).toUpperCase() + status.slice(1)}
                            </Button>
                          ))}
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-gray-600">No orders yet</p>
                </Card>
              )}
            </div>
          </TabsContent>

          {/* Products Tab */}
          <TabsContent value="products" className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold mb-4">Manage Products</h2>
              
              {/* Add Product Form */}
              <Card className="p-6 mb-6">
                <h3 className="font-semibold text-lg mb-4">Add New Product</h3>
                
                {/* Image Upload Section */}
                <div className="mb-6 p-4 border-2 border-dashed border-gray-300 rounded-lg">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="font-medium">Product Image</h4>
                    {uploadedImage && (
                      <button
                        onClick={() => setUploadedImage(null)}
                        className="text-red-500 hover:text-red-700"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                  
                  {uploadedImage ? (
                    <div className="flex items-center gap-4">
                      <img
                        src={uploadedImage.url}
                        alt="Uploaded product"
                        className="h-24 w-24 object-cover rounded"
                      />
                      <div>
                        <p className="text-sm font-medium">{uploadedImage.filename}</p>
                        <p className="text-xs text-gray-500">Image uploaded successfully</p>
                      </div>
                    </div>
                  ) : (
                    <label className="flex flex-col items-center justify-center cursor-pointer">
                      <Upload className="h-8 w-8 text-gray-400 mb-2" />
                      <span className="text-sm font-medium text-gray-600">Click to upload image</span>
                      <span className="text-xs text-gray-500">PNG, JPG, WebP up to 5MB</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        disabled={isUploadingImage}
                        className="hidden"
                      />
                      {isUploadingImage && (
                        <div className="mt-2 flex items-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          <span className="text-xs">Uploading...</span>
                        </div>
                      )}
                    </label>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input
                    placeholder="Product Name"
                    value={newProduct.name}
                    onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })}
                  />
                  <Input
                    placeholder="Price (e.g., 20.00)"
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                  />
                  <Input
                    placeholder="Stock Quantity"
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                  />
                  <Input
                    placeholder="Description"
                    value={newProduct.description}
                    onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })}
                  />
                </div>
                <Button 
                  className="mt-4 w-full md:w-auto"
                  onClick={handleAddProduct}
                  disabled={createProductMutation.isPending}
                >
                  {createProductMutation.isPending ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Adding...
                    </>
                  ) : (
                    <>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Product
                    </>
                  )}
                </Button>
              </Card>

              {/* Products List */}
              {productsLoading ? (
                <div className="flex justify-center items-center h-64">
                  <Loader2 className="animate-spin w-8 h-8" />
                </div>
              ) : products && products.length > 0 ? (
                <div className="space-y-4">
                  {products.map((product) => (
                    <div key={product.id}>
                      {editingId === product.id ? (
                        // Edit Mode
                        <Card className="p-6">
                          <h3 className="font-semibold text-lg mb-4">Edit Product</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <Input
                              placeholder="Product Name"
                              value={editProduct.name}
                              onChange={(e) => setEditProduct({ ...editProduct, name: e.target.value })}
                            />
                            <Input
                              placeholder="Price"
                              value={editProduct.price}
                              onChange={(e) => setEditProduct({ ...editProduct, price: e.target.value })}
                            />
                            <Input
                              placeholder="Stock Quantity"
                              type="number"
                              value={editProduct.stock}
                              onChange={(e) => setEditProduct({ ...editProduct, stock: e.target.value })}
                            />
                            <Input
                              placeholder="Description"
                              value={editProduct.description}
                              onChange={(e) => setEditProduct({ ...editProduct, description: e.target.value })}
                            />
                          </div>
                          <div className="flex gap-2 mt-4">
                            <Button
                              onClick={() => handleUpdateProduct(product.id)}
                              disabled={updateProductMutation.isPending}
                            >
                              {updateProductMutation.isPending ? (
                                <>
                                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                  Saving...
                                </>
                              ) : (
                                "Save"
                              )}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => setEditingId(null)}
                            >
                              Cancel
                            </Button>
                          </div>
                        </Card>
                      ) : (
                        // View Mode
                        <Card className="p-6">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <h3 className="font-semibold text-lg mb-2">{product.name}</h3>
                              {product.description && (
                                <p className="text-gray-600 text-sm mb-3">{product.description}</p>
                              )}
                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div>
                                  <span className="font-medium">Price:</span> {product.currency} {product.price}
                                </div>
                                <div>
                                  <span className="font-medium">Stock:</span> {product.stock}
                                </div>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => startEditProduct(product)}
                              >
                                <Edit2 className="h-4 w-4" />
                              </Button>
                              <Button 
                                variant="destructive" 
                                size="sm"
                                disabled={deleteProductMutation.isPending}
                                onClick={() => handleDeleteProduct(product.id)}
                              >
                                {deleteProductMutation.isPending ? (
                                  <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                  <Trash2 className="h-4 w-4" />
                                )}
                              </Button>
                            </div>
                          </div>
                        </Card>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <Card className="p-8 text-center">
                  <p className="text-gray-600">No products yet</p>
                </Card>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

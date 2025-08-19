import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import type { Product } from "@shared/schema";

const stockAdjustmentSchema = z.object({
  quantity: z.number().min(0),
  type: z.enum(["in", "out", "adjustment"]),
  reason: z.string().min(1, "Reason is required"),
  notes: z.string().optional(),
});

type StockAdjustmentData = z.infer<typeof stockAdjustmentSchema>;

export default function InventoryManagement() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [stockFilter, setStockFilter] = useState("all");
  const [isAdjustmentDialogOpen, setIsAdjustmentDialogOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Fetch products for inventory
  const { data: productsData, isLoading } = useQuery<{ products: Product[]; total: number }>({
    queryKey: ["/api/admin/products", `search=${searchQuery}&limit=100`],
  });

  // Fetch low stock products
  const { data: lowStockProducts = [] } = useQuery<Product[]>({
    queryKey: ["/api/admin/inventory/low-stock"],
  });

  const products = productsData?.products || [];

  // Filter products based on stock status
  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         product.sku.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;

    switch (stockFilter) {
      case "out":
        return product.currentStock <= 0;
      case "low":
        return product.currentStock > 0 && product.currentStock <= product.minStock;
      case "in":
        return product.currentStock > product.minStock;
      default:
        return true;
    }
  });

  const stockForm = useForm<StockAdjustmentData>({
    resolver: zodResolver(stockAdjustmentSchema),
    defaultValues: {
      quantity: 0,
      type: "in",
      reason: "",
      notes: "",
    },
  });

  // Stock adjustment mutation
  const adjustStockMutation = useMutation({
    mutationFn: async ({ productId, data }: { productId: string; data: StockAdjustmentData }) => {
      await apiRequest("POST", `/api/admin/products/${productId}/stock`, data);
    },
    onSuccess: () => {
      toast({ title: "Stock updated successfully" });
      setIsAdjustmentDialogOpen(false);
      setSelectedProduct(null);
      stockForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/products"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/inventory/low-stock"] });
    },
    onError: () => {
      toast({ title: "Failed to update stock", variant: "destructive" });
    },
  });

  const handleStockAdjustment = (product: Product) => {
    setSelectedProduct(product);
    stockForm.reset({
      quantity: product.currentStock,
      type: "adjustment",
      reason: "Manual adjustment",
      notes: "",
    });
    setIsAdjustmentDialogOpen(true);
  };

  const onSubmitStockAdjustment = (data: StockAdjustmentData) => {
    if (!selectedProduct) return;
    adjustStockMutation.mutate({ productId: selectedProduct.id, data });
  };

  const getStockStatus = (product: Product) => {
    if (product.currentStock <= 0) return { status: "Out of Stock", variant: "destructive" as const };
    if (product.currentStock <= product.minStock) return { status: "Low Stock", variant: "secondary" as const };
    return { status: "In Stock", variant: "default" as const };
  };

  const stockStats = {
    total: products.length,
    outOfStock: products.filter(p => p.currentStock <= 0).length,
    lowStock: products.filter(p => p.currentStock > 0 && p.currentStock <= p.minStock).length,
    inStock: products.filter(p => p.currentStock > p.minStock).length,
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Inventory Management</h1>
        <p className="text-gray-600">Track and manage stock levels across all products</p>
      </div>

      {/* Stock Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-red-50 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center">
              <i className="fas fa-exclamation-circle text-red-600 text-xl mr-3"></i>
              <div>
                <p className="font-semibold text-red-800">Out of Stock</p>
                <p className="text-2xl font-bold text-red-600" data-testid="text-out-of-stock-count">
                  {stockStats.outOfStock}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-yellow-50 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center">
              <i className="fas fa-exclamation-triangle text-yellow-600 text-xl mr-3"></i>
              <div>
                <p className="font-semibold text-yellow-800">Low Stock</p>
                <p className="text-2xl font-bold text-yellow-600" data-testid="text-low-stock-count">
                  {stockStats.lowStock}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center">
              <i className="fas fa-check-circle text-green-600 text-xl mr-3"></i>
              <div>
                <p className="font-semibold text-green-800">In Stock</p>
                <p className="text-2xl font-bold text-green-600" data-testid="text-in-stock-count">
                  {stockStats.inStock}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center">
              <i className="fas fa-boxes text-blue-600 text-xl mr-3"></i>
              <div>
                <p className="font-semibold text-blue-800">Total Products</p>
                <p className="text-2xl font-bold text-blue-600" data-testid="text-total-products-count">
                  {stockStats.total}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-6">
          <div className="grid md:grid-cols-3 gap-4">
            <Input
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              data-testid="input-search-inventory"
            />
            <Select value={stockFilter} onValueChange={setStockFilter}>
              <SelectTrigger data-testid="select-stock-filter">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Products</SelectItem>
                <SelectItem value="out">Out of Stock</SelectItem>
                <SelectItem value="low">Low Stock</SelectItem>
                <SelectItem value="in">In Stock</SelectItem>
              </SelectContent>
            </Select>
            <Button
              variant="outline"
              onClick={() => {
                setSearchQuery("");
                setStockFilter("all");
              }}
              data-testid="button-clear-inventory-filters"
            >
              Clear Filters
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Inventory Table */}
      <Card>
        <CardHeader>
          <CardTitle>Product Inventory ({filteredProducts.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Product</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">SKU</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Min Stock</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredProducts.map((product) => {
                    const { status, variant } = getStockStatus(product);
                    return (
                      <tr 
                        key={product.id} 
                        className={product.currentStock <= 0 ? "bg-red-50" : product.currentStock <= product.minStock ? "bg-yellow-50" : ""}
                        data-testid={`inventory-row-${product.id}`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <div className="w-10 h-10 bg-gray-200 rounded-lg mr-3 overflow-hidden">
                              {product.images[0] && (
                                <img
                                  src={product.images[0]}
                                  alt={product.name}
                                  className="w-full h-full object-cover"
                                />
                              )}
                            </div>
                            <div>
                              <div className="text-sm font-medium text-gray-900" data-testid={`inventory-product-name-${product.id}`}>
                                {product.name}
                              </div>
                              <div className="text-sm text-gray-500">{product.brand}</div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid={`inventory-sku-${product.id}`}>
                          {product.sku}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <span className={`text-lg font-bold ${
                            product.currentStock <= 0 ? 'text-red-600' : 
                            product.currentStock <= product.minStock ? 'text-yellow-600' : 'text-green-600'
                          }`} data-testid={`inventory-current-stock-${product.id}`}>
                            {product.currentStock}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900" data-testid={`inventory-min-stock-${product.id}`}>
                          {product.minStock}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={variant} data-testid={`inventory-status-${product.id}`}>
                            {status}
                          </Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleStockAdjustment(product)}
                            data-testid={`button-adjust-stock-${product.id}`}
                          >
                            <i className="fas fa-edit mr-2"></i>
                            Adjust Stock
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>

              {filteredProducts.length === 0 && !isLoading && (
                <div className="text-center py-8 text-gray-500">
                  No products found matching your filters.
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Stock Adjustment Dialog */}
      <Dialog open={isAdjustmentDialogOpen} onOpenChange={setIsAdjustmentDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Adjust Stock</DialogTitle>
            <DialogDescription>
              Update stock levels for {selectedProduct?.name}
            </DialogDescription>
          </DialogHeader>
          
          {selectedProduct && (
            <div className="mb-4 p-3 bg-gray-50 rounded-lg">
              <p className="font-medium">{selectedProduct.name}</p>
              <p className="text-sm text-gray-600">Current Stock: {selectedProduct.currentStock} units</p>
              <p className="text-sm text-gray-600">SKU: {selectedProduct.sku}</p>
            </div>
          )}

          <Form {...stockForm}>
            <form onSubmit={stockForm.handleSubmit(onSubmitStockAdjustment)} className="space-y-4">
              <FormField
                control={stockForm.control}
                name="type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Adjustment Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-adjustment-type">
                          <SelectValue />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="in">Stock In (Add)</SelectItem>
                        <SelectItem value="out">Stock Out (Remove)</SelectItem>
                        <SelectItem value="adjustment">Set Exact Amount</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={stockForm.control}
                name="quantity"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {stockForm.watch("type") === "adjustment" ? "New Stock Quantity" : "Quantity"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="0"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        data-testid="input-stock-quantity"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={stockForm.control}
                name="reason"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Reason</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-adjustment-reason">
                          <SelectValue placeholder="Select reason" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="purchase">New Purchase</SelectItem>
                        <SelectItem value="sale">Sale</SelectItem>
                        <SelectItem value="return">Customer Return</SelectItem>
                        <SelectItem value="damage">Damaged/Lost</SelectItem>
                        <SelectItem value="adjustment">Manual Adjustment</SelectItem>
                        <SelectItem value="transfer">Stock Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={stockForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="Additional notes about this stock adjustment"
                        {...field}
                        data-testid="textarea-adjustment-notes"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setIsAdjustmentDialogOpen(false);
                    setSelectedProduct(null);
                    stockForm.reset();
                  }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={adjustStockMutation.isPending}
                  data-testid="button-confirm-adjustment"
                >
                  {adjustStockMutation.isPending ? "Updating..." : "Update Stock"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <Card className="border-yellow-300 bg-yellow-50">
          <CardHeader>
            <CardTitle className="text-yellow-800 flex items-center">
              <i className="fas fa-exclamation-triangle mr-2"></i>
              Low Stock Alert
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-yellow-700 mb-3">
              The following products are running low on stock and need immediate attention:
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-3">
              {lowStockProducts.slice(0, 6).map((product) => (
                <div key={product.id} className="bg-white p-3 rounded-lg border border-yellow-200">
                  <h4 className="font-medium text-gray-900 text-sm" data-testid={`low-stock-product-${product.id}`}>
                    {product.name}
                  </h4>
                  <p className="text-xs text-gray-600">SKU: {product.sku}</p>
                  <p className="text-sm font-medium text-yellow-600">
                    Only {product.currentStock} left (Min: {product.minStock})
                  </p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

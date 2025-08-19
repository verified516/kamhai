import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import AdminSidebar from "@/components/admin/admin-sidebar";
import ProductManagement from "@/components/admin/product-management";
import BillingSystem from "@/components/admin/billing-system";
import InventoryManagement from "@/components/admin/inventory-management";
import ThemeManager from "@/components/admin/theme-manager";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import type { Bill } from "@shared/schema";

interface DashboardStats {
  todaySales: string;
  totalProducts: number;
  lowStock: number;
  pendingBills: string;
}

export default function AdminDashboard() {
  const [location] = useLocation();
  const { user } = useAuth();
  const section = location.split("/")[2] || "dashboard";

  // Mock stats for now - in real app, this would come from API
  const stats: DashboardStats = {
    todaySales: "₹45,230",
    totalProducts: 1247,
    lowStock: 23,
    pendingBills: "₹1,25,450"
  };

  const { data: recentBills = [] } = useQuery<Bill[]>({
    queryKey: ["/api/admin/bills", "limit=5"],
  });

  const renderContent = () => {
    switch (section) {
      case "products":
        return <ProductManagement />;
      case "billing":
        return <BillingSystem />;
      case "inventory":
        return <InventoryManagement />;
      case "themes":
        return <ThemeManager />;
      case "dashboard":
      default:
        return (
          <div className="space-y-6" data-testid="admin-dashboard-content">
            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card className="stats-card text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100">Today's Sales</p>
                      <p className="text-2xl font-bold" data-testid="text-today-sales">{stats.todaySales}</p>
                    </div>
                    <i className="fas fa-rupee-sign text-3xl text-blue-200"></i>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-green-500 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100">Total Products</p>
                      <p className="text-2xl font-bold" data-testid="text-total-products">{stats.totalProducts}</p>
                    </div>
                    <i className="fas fa-box text-3xl text-green-200"></i>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-yellow-500 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-yellow-100">Low Stock Items</p>
                      <p className="text-2xl font-bold" data-testid="text-low-stock">{stats.lowStock}</p>
                    </div>
                    <i className="fas fa-exclamation-triangle text-3xl text-yellow-200"></i>
                  </div>
                </CardContent>
              </Card>
              
              <Card className="bg-purple-500 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100">Pending Bills</p>
                      <p className="text-2xl font-bold" data-testid="text-pending-bills">{stats.pendingBills}</p>
                    </div>
                    <i className="fas fa-clock text-3xl text-purple-200"></i>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Charts and Recent Activity */}
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Sales Chart */}
              <Card>
                <CardHeader>
                  <CardTitle>Sales Overview (Last 7 Days)</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="h-64 bg-gray-50 rounded-lg flex items-center justify-center">
                    <p className="text-gray-500">Sales Chart Placeholder</p>
                  </div>
                </CardContent>
              </Card>
              
              {/* Recent Bills */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Bills</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {recentBills.length === 0 ? (
                      <p className="text-gray-500 text-center py-4">No recent bills</p>
                    ) : (
                      recentBills.map((bill, index) => (
                        <div key={bill.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium" data-testid={`text-bill-customer-${index}`}>{bill.customerName}</p>
                            <p className="text-sm text-gray-600">Bill #{bill.billNumber}</p>
                          </div>
                          <div className="text-right">
                            <p className={`font-semibold ${
                              bill.paymentStatus === 'paid' ? 'text-green-600' : 
                              bill.paymentStatus === 'partial' ? 'text-yellow-600' : 'text-red-600'
                            }`} data-testid={`text-bill-amount-${index}`}>
                              ₹{bill.totalAmount}
                            </p>
                            <p className="text-xs text-gray-500 capitalize" data-testid={`text-bill-status-${index}`}>
                              {bill.paymentStatus}
                            </p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Button 
                    variant="outline"
                    className="flex flex-col items-center p-4 h-auto"
                    onClick={() => window.location.href = "/admin/billing"}
                    data-testid="button-new-bill"
                  >
                    <i className="fas fa-plus-circle text-2xl text-blue-600 mb-2"></i>
                    <span className="font-medium">New Bill</span>
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="flex flex-col items-center p-4 h-auto"
                    onClick={() => window.location.href = "/admin/products"}
                    data-testid="button-add-product"
                  >
                    <i className="fas fa-box-open text-2xl text-green-600 mb-2"></i>
                    <span className="font-medium">Add Product</span>
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="flex flex-col items-center p-4 h-auto"
                    onClick={() => window.location.href = "/admin/inventory"}
                    data-testid="button-manage-stock"
                  >
                    <i className="fas fa-warehouse text-2xl text-yellow-600 mb-2"></i>
                    <span className="font-medium">Manage Stock</span>
                  </Button>
                  
                  <Button 
                    variant="outline"
                    className="flex flex-col items-center p-4 h-auto"
                    onClick={() => window.location.href = "/admin/reports"}
                    data-testid="button-view-reports"
                  >
                    <i className="fas fa-chart-bar text-2xl text-purple-600 mb-2"></i>
                    <span className="font-medium">View Reports</span>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        );
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      <AdminSidebar activeSection={section} />
      
      <div className="flex-1 overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm border-b">
          <div className="flex items-center justify-between px-6 py-4">
            <div>
              <h1 className="text-2xl font-semibold text-gray-800" data-testid="admin-page-title">
                {section === "dashboard" ? "Dashboard" :
                 section === "products" ? "Product Management" :
                 section === "billing" ? "Billing System" :
                 section === "inventory" ? "Inventory Management" :
                 section === "themes" ? "Festival Themes" :
                 "Dashboard"}
              </h1>
              <p className="text-gray-600" data-testid="admin-page-subtitle">
                {section === "dashboard" ? "Welcome back! Here's what's happening at Jay Electronics." :
                 section === "products" ? "Manage your product catalog and inventory" :
                 section === "billing" ? "Create and manage customer bills" :
                 section === "inventory" ? "Track and manage stock levels" :
                 section === "themes" ? "Configure festival themes and seasonal designs" :
                 "Admin panel"}
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <i className="fas fa-bell mr-2"></i>
                Notifications
              </Button>
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-primary-600 rounded-full flex items-center justify-center text-white font-semibold">
                  {user?.name?.charAt(0) || "A"}
                </div>
                <div>
                  <p className="font-medium text-gray-800" data-testid="text-admin-name">{user?.name || "Admin User"}</p>
                  <p className="text-sm text-gray-600" data-testid="text-admin-role">{user?.role || "Administrator"}</p>
                </div>
              </div>
            </div>
          </div>
        </header>
        
        {/* Content */}
        <main className="p-6 overflow-y-auto h-full">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

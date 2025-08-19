import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/use-auth";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useState } from "react";

interface AdminSidebarProps {
  activeSection: string;
}

export default function AdminSidebar({ activeSection }: AdminSidebarProps) {
  const { logoutMutation } = useAuth();
  const [location, setLocation] = useLocation();
  const [expandedMenus, setExpandedMenus] = useState<string[]>(['products', 'billing']);

  const toggleMenu = (menu: string) => {
    setExpandedMenus(prev => 
      prev.includes(menu) 
        ? prev.filter(m => m !== menu)
        : [...prev, menu]
    );
  };

  const handleLogout = () => {
    logoutMutation.mutate();
  };

  const menuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      icon: 'fas fa-chart-dashboard',
      href: '/admin/dashboard'
    },
    {
      id: 'products',
      label: 'Products',
      icon: 'fas fa-box',
      isCollapsible: true,
      children: [
        { id: 'products-list', label: 'All Products', href: '/admin/products' },
        { id: 'categories', label: 'Categories', href: '/admin/categories' },
        { id: 'attributes', label: 'Attributes', href: '/admin/attributes' }
      ]
    },
    {
      id: 'billing',
      label: 'Billing',
      icon: 'fas fa-receipt',
      isCollapsible: true,
      children: [
        { id: 'billing-new', label: 'New Bill', href: '/admin/billing' },
        { id: 'billing-history', label: 'Bill History', href: '/admin/bills' },
        { id: 'billing-due', label: 'Due Payments', href: '/admin/bills?status=due' }
      ]
    },
    {
      id: 'customers',
      label: 'Customers',
      icon: 'fas fa-users',
      href: '/admin/customers'
    },
    {
      id: 'inventory',
      label: 'Inventory',
      icon: 'fas fa-warehouse',
      href: '/admin/inventory'
    },
    {
      id: 'reports',
      label: 'Reports',
      icon: 'fas fa-chart-bar',
      href: '/admin/reports'
    },
    {
      id: 'reviews',
      label: 'Reviews',
      icon: 'fas fa-star',
      href: '/admin/reviews'
    },
    {
      id: 'banners',
      label: 'Banners',
      icon: 'fas fa-images',
      href: '/admin/banners'
    },
    {
      id: 'themes',
      label: 'Festival Themes',
      icon: 'fas fa-palette',
      href: '/admin/themes'
    },
    {
      id: 'settings',
      label: 'Settings',
      icon: 'fas fa-cog',
      href: '/admin/settings'
    }
  ];

  const isActiveItem = (itemId: string, href?: string) => {
    if (href) {
      return location === href || (href === '/admin/dashboard' && location === '/admin');
    }
    return activeSection === itemId || activeSection.startsWith(itemId);
  };

  return (
    <div className="w-64 admin-sidebar text-white h-full flex flex-col">
      
      {/* Header */}
      <div className="p-6 border-b border-blue-700">
        <h2 className="text-xl font-bold font-poppins" data-testid="sidebar-title">
          <i className="fas fa-cog mr-2"></i>
          Jay Electronics Admin
        </h2>
      </div>
      
      {/* Navigation */}
      <nav className="flex-1 mt-6 px-4 overflow-y-auto">
        <div className="space-y-2">
          {menuItems.map((item) => (
            <div key={item.id}>
              {item.isCollapsible ? (
                <Collapsible 
                  open={expandedMenus.includes(item.id)} 
                  onOpenChange={() => toggleMenu(item.id)}
                >
                  <CollapsibleTrigger asChild>
                    <button 
                      className={`flex items-center justify-between w-full px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors ${
                        isActiveItem(item.id) ? 'bg-blue-700 text-white' : ''
                      }`}
                      data-testid={`nav-${item.id}`}
                    >
                      <div className="flex items-center">
                        <i className={`${item.icon} mr-3`}></i>
                        <span>{item.label}</span>
                      </div>
                      <i className={`fas fa-chevron-${expandedMenus.includes(item.id) ? 'up' : 'down'}`}></i>
                    </button>
                  </CollapsibleTrigger>
                  <CollapsibleContent className="ml-6 mt-2 space-y-1">
                    {item.children?.map((child) => (
                      <Link key={child.id} href={child.href}>
                        <a 
                          className={`block px-4 py-2 text-blue-200 hover:text-white hover:bg-blue-700 rounded transition-colors ${
                            isActiveItem(child.id, child.href) ? 'text-white bg-blue-700' : ''
                          }`}
                          data-testid={`nav-${child.id}`}
                        >
                          {child.label}
                        </a>
                      </Link>
                    ))}
                  </CollapsibleContent>
                </Collapsible>
              ) : (
                <Link href={item.href || `/admin/${item.id}`}>
                  <a 
                    className={`flex items-center px-4 py-3 rounded-lg hover:bg-blue-700 transition-colors ${
                      isActiveItem(item.id, item.href) ? 'bg-blue-700 text-white' : ''
                    }`}
                    data-testid={`nav-${item.id}`}
                  >
                    <i className={`${item.icon} mr-3`}></i>
                    <span>{item.label}</span>
                  </a>
                </Link>
              )}
            </div>
          ))}
        </div>
      </nav>
      
      {/* Footer Actions */}
      <div className="p-4 border-t border-blue-700">
        <Button
          variant="ghost"
          onClick={handleLogout}
          className="w-full text-white hover:bg-blue-700 justify-start"
          disabled={logoutMutation.isPending}
          data-testid="button-logout"
        >
          <i className="fas fa-sign-out-alt mr-3"></i>
          {logoutMutation.isPending ? "Logging out..." : "Logout"}
        </Button>
      </div>
    </div>
  );
}

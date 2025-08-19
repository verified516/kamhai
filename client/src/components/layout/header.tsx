import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { openWhatsApp } from "@/lib/whatsapp";
import type { Category, ShopSettings, FestivalTheme } from "@shared/schema";

export default function Header() {
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const { data: shopSettings } = useQuery<ShopSettings>({
    queryKey: ["/api/shop/settings"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: activeTheme } = useQuery<FestivalTheme>({
    queryKey: ["/api/themes/active"],
  });

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      window.location.href = `/products?search=${encodeURIComponent(searchQuery)}`;
    }
  };

  const handleWhatsApp = () => {
    openWhatsApp(shopSettings?.whatsappNumber || "919876543210", "Hi! I have a query about your products.");
  };

  const handleLocation = () => {
    if (shopSettings?.address) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(shopSettings.address)}`, '_blank');
    }
  };

  const themeName = activeTheme?.name || 'default';
  const festivalText = activeTheme?.displayName ? `🎆 ${activeTheme.displayName} Special Offers!` : '🎆 Special Offers!';

  return (
    <header className={`bg-white shadow-lg border-b-4 border-festival-orange festival-pattern theme-${themeName}`}>
      <div className="container mx-auto px-4">
        
        {/* Top Bar */}
        <div className="flex justify-between items-center py-2 text-sm border-b border-gray-200">
          <div className="flex items-center space-x-4 text-gray-600">
            <span data-testid="header-phone">
              <i className="fas fa-phone text-festival-orange"></i> {shopSettings?.phone || "+91 98765 43210"}
            </span>
            <span className="hidden md:inline" data-testid="header-email">
              <i className="fas fa-envelope text-festival-orange"></i> {shopSettings?.email || "info@jayelectronics.com"}
            </span>
          </div>
          <div className="flex items-center space-x-2">
            <span className="text-festival-red font-medium" data-testid="header-festival-text">
              {festivalText}
            </span>
          </div>
        </div>
        
        {/* Main Header */}
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-4">
            <Link href="/">
              <div className="text-2xl font-bold text-primary-900 font-poppins cursor-pointer" data-testid="header-logo">
                <i className="fas fa-bolt text-festival-orange"></i>
                {shopSettings?.shopName || "Jay Electronics"}
              </div>
            </Link>
            <span className="hidden md:block text-gray-600 font-medium" data-testid="header-tagline">
              {shopSettings?.tagline || "Power Solutions for Your Home"}
            </span>
          </div>
          
          {/* Search Bar */}
          <div className="flex-1 max-w-md mx-8 hidden md:block">
            <form onSubmit={handleSearch} className="relative">
              <Input
                type="text"
                placeholder="Search inverters, batteries, solar panels..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pr-10"
                data-testid="input-search"
              />
              <button 
                type="submit"
                className="absolute right-2 top-2 text-gray-400 hover:text-primary-600"
                data-testid="button-search"
              >
                <i className="fas fa-search"></i>
              </button>
            </form>
          </div>
          
          {/* Action Buttons */}
          <div className="flex items-center space-x-3">
            <Button 
              onClick={handleWhatsApp}
              className="bg-green-500 text-white hover:bg-green-600"
              data-testid="button-whatsapp"
            >
              <i className="fab fa-whatsapp"></i> 
              <span className="hidden md:inline ml-2">WhatsApp</span>
            </Button>
            <Button 
              onClick={handleLocation}
              className="bg-festival-orange text-white hover:bg-orange-600"
              data-testid="button-location"
            >
              <i className="fas fa-map-marker-alt"></i> 
              <span className="hidden md:inline ml-2">Location</span>
            </Button>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="py-3 border-t border-gray-200">
          <div className="flex items-center justify-between">
            <div className="hidden md:flex space-x-6">
              <Link href="/">
                <a className="text-gray-700 hover:text-primary-600 font-medium" data-testid="nav-home">
                  <i className="fas fa-home mr-2"></i>Home
                </a>
              </Link>
              
              <div className="relative group">
                <button className="text-gray-700 hover:text-primary-600 font-medium" data-testid="nav-categories">
                  <i className="fas fa-th-large mr-2"></i>Categories <i className="fas fa-chevron-down ml-1"></i>
                </button>
                
                {/* Categories Dropdown */}
                <div className="absolute top-full left-0 mt-2 w-64 bg-white shadow-xl rounded-lg border opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                  <div className="p-4 grid grid-cols-1 gap-2">
                    {categories.map((category) => (
                      <Link key={category.id} href={`/products?category=${category.id}`}>
                        <a className="flex items-center p-2 hover:bg-gray-50 rounded" data-testid={`nav-category-${category.slug}`}>
                          <i className={`${category.icon || 'fas fa-bolt'} text-festival-orange mr-3`}></i>
                          <span>{category.name}</span>
                        </a>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
              
              <Link href="/products">
                <a className="text-gray-700 hover:text-primary-600 font-medium" data-testid="nav-products">
                  <i className="fas fa-shopping-bag mr-2"></i>Products
                </a>
              </Link>
              
              <a 
                href="#footer" 
                className="text-gray-700 hover:text-primary-600 font-medium"
                data-testid="nav-contact"
              >
                <i className="fas fa-phone mr-2"></i>Contact
              </a>
            </div>
            
            {/* Mobile Menu Button */}
            <div className="md:hidden">
              <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="sm" data-testid="button-mobile-menu">
                    <i className="fas fa-bars"></i>
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-64">
                  <div className="space-y-4 mt-8">
                    {/* Mobile Search */}
                    <form onSubmit={handleSearch} className="relative">
                      <Input
                        type="text"
                        placeholder="Search products..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pr-10"
                        data-testid="input-mobile-search"
                      />
                      <button 
                        type="submit"
                        className="absolute right-2 top-2 text-gray-400"
                      >
                        <i className="fas fa-search"></i>
                      </button>
                    </form>
                    
                    {/* Mobile Navigation */}
                    <div className="space-y-3">
                      <Link href="/">
                        <a 
                          className="block py-2 text-gray-700 hover:text-primary-600" 
                          onClick={() => setIsMobileMenuOpen(false)}
                          data-testid="mobile-nav-home"
                        >
                          <i className="fas fa-home mr-3"></i>Home
                        </a>
                      </Link>
                      
                      <Link href="/products">
                        <a 
                          className="block py-2 text-gray-700 hover:text-primary-600"
                          onClick={() => setIsMobileMenuOpen(false)}
                          data-testid="mobile-nav-products"
                        >
                          <i className="fas fa-shopping-bag mr-3"></i>All Products
                        </a>
                      </Link>
                      
                      <div className="border-t pt-3">
                        <p className="text-sm font-medium text-gray-500 mb-2">Categories</p>
                        {categories.map((category) => (
                          <Link key={category.id} href={`/products?category=${category.id}`}>
                            <a 
                              className="block py-2 pl-4 text-gray-600 hover:text-primary-600"
                              onClick={() => setIsMobileMenuOpen(false)}
                              data-testid={`mobile-nav-category-${category.slug}`}
                            >
                              <i className={`${category.icon || 'fas fa-bolt'} mr-3`}></i>
                              {category.name}
                            </a>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>
                </SheetContent>
              </Sheet>
            </div>
          </div>
        </nav>
      </div>
    </header>
  );
}

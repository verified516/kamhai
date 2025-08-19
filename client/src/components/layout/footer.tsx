import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { openWhatsApp } from "@/lib/whatsapp";
import type { Category, ShopSettings } from "@shared/schema";

export default function Footer() {
  const { data: shopSettings } = useQuery<ShopSettings>({
    queryKey: ["/api/shop/settings"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const handleWhatsApp = () => {
    openWhatsApp(shopSettings?.whatsappNumber || "919876543210", "Hi! I have a query about your services.");
  };

  const handleLocation = () => {
    if (shopSettings?.address) {
      window.open(`https://maps.google.com/?q=${encodeURIComponent(shopSettings.address)}`, '_blank');
    }
  };

  return (
    <footer id="footer" className="bg-primary-900 text-white py-12">
      <div className="container mx-auto px-4">
        <div className="grid md:grid-cols-4 gap-8">
          
          {/* Company Info */}
          <div>
            <h3 className="text-xl font-bold mb-4 font-poppins" data-testid="footer-company-name">
              <i className="fas fa-bolt text-festival-orange mr-2"></i>
              {shopSettings?.shopName || "Jay Electronics"}
            </h3>
            <p className="text-blue-200 mb-4" data-testid="footer-company-description">
              {shopSettings?.tagline || "Your trusted partner for all power solutions. Quality products, expert service, and customer satisfaction."}
            </p>
            <div className="flex space-x-3">
              <button
                onClick={handleWhatsApp}
                className="bg-green-500 p-2 rounded hover:bg-green-600 transition-colors"
                data-testid="footer-whatsapp"
              >
                <i className="fab fa-whatsapp"></i>
              </button>
              <a 
                href="#" 
                className="bg-blue-600 p-2 rounded hover:bg-blue-700 transition-colors"
                data-testid="footer-facebook"
              >
                <i className="fab fa-facebook"></i>
              </a>
              <a 
                href="#" 
                className="bg-pink-500 p-2 rounded hover:bg-pink-600 transition-colors"
                data-testid="footer-instagram"
              >
                <i className="fab fa-instagram"></i>
              </a>
            </div>
          </div>
          
          {/* Quick Links */}
          <div>
            <h4 className="font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2 text-blue-200">
              <li>
                <Link href="/">
                  <a className="hover:text-white transition-colors" data-testid="footer-link-home">Home</a>
                </Link>
              </li>
              <li>
                <Link href="/products">
                  <a className="hover:text-white transition-colors" data-testid="footer-link-products">Products</a>
                </Link>
              </li>
              <li>
                <a 
                  href="#footer" 
                  className="hover:text-white transition-colors"
                  data-testid="footer-link-contact"
                >
                  Contact
                </a>
              </li>
              <li>
                <Link href="/auth">
                  <a className="hover:text-white transition-colors" data-testid="footer-link-admin">Admin Panel</a>
                </Link>
              </li>
            </ul>
          </div>
          
          {/* Categories */}
          <div>
            <h4 className="font-semibold mb-4">Categories</h4>
            <ul className="space-y-2 text-blue-200">
              {categories.slice(0, 6).map((category) => (
                <li key={category.id}>
                  <Link href={`/products?category=${category.id}`}>
                    <a 
                      className="hover:text-white transition-colors"
                      data-testid={`footer-category-${category.slug}`}
                    >
                      {category.name}
                    </a>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
          
          {/* Contact Info */}
          <div>
            <h4 className="font-semibold mb-4">Contact Us</h4>
            <div className="space-y-3 text-blue-200">
              <div className="flex items-start">
                <i className="fas fa-map-marker-alt text-festival-orange mr-3 mt-1"></i>
                <span data-testid="footer-address">
                  {shopSettings?.address || "123 Electronics Market, Delhi - 110001"}
                </span>
              </div>
              <div className="flex items-center">
                <i className="fas fa-phone text-festival-orange mr-3"></i>
                <span data-testid="footer-phone">
                  {shopSettings?.phone || "+91 98765 43210"}
                </span>
              </div>
              {shopSettings?.email && (
                <div className="flex items-center">
                  <i className="fas fa-envelope text-festival-orange mr-3"></i>
                  <span data-testid="footer-email">{shopSettings.email}</span>
                </div>
              )}
              {shopSettings?.whatsappNumber && (
                <div className="flex items-center">
                  <i className="fab fa-whatsapp text-festival-orange mr-3"></i>
                  <span data-testid="footer-whatsapp-number">{shopSettings.whatsappNumber}</span>
                </div>
              )}
              <div className="flex items-center">
                <i className="fas fa-clock text-festival-orange mr-3"></i>
                <span data-testid="footer-hours">Mon-Sat: 9AM-8PM</span>
              </div>
            </div>
            
            {/* Map Button */}
            <button
              onClick={handleLocation}
              className="mt-4 bg-festival-orange text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
              data-testid="footer-map-button"
            >
              <i className="fas fa-map-marker-alt mr-2"></i>
              View on Map
            </button>
          </div>
        </div>
        
        {/* Bottom Bar */}
        <div className="border-t border-blue-800 mt-8 pt-6 flex flex-col md:flex-row justify-between items-center">
          <p className="text-blue-200" data-testid="footer-copyright">
            © 2024 {shopSettings?.shopName || "Jay Electronics"}. All rights reserved.
            {shopSettings?.gstNumber && (
              <span className="ml-2">| GST: {shopSettings.gstNumber}</span>
            )}
          </p>
          <p className="text-blue-200 text-sm mt-2 md:mt-0" data-testid="footer-tagline">
            Designed for Indian Electronics Market
          </p>
        </div>
      </div>
    </footer>
  );
}

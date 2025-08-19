import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useQuery } from "@tanstack/react-query";
import { openWhatsApp } from "@/lib/whatsapp";
import type { Product, ShopSettings } from "@shared/schema";

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { data: shopSettings } = useQuery<ShopSettings>({
    queryKey: ["/api/shop/settings"],
  });

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const message = `Hi! I'm interested in buying:

*${product.name}*
Price: ₹${product.price}
SKU: ${product.sku}

Please provide more details about availability and delivery.`;

    openWhatsApp(shopSettings?.whatsappNumber || "919876543210", message);
  };

  const stockStatus = product.currentStock <= 0 ? "Out of Stock" 
    : product.currentStock <= product.minStock ? "Low Stock" 
    : "In Stock";

  const stockBadgeVariant = product.currentStock <= 0 ? "destructive" 
    : product.currentStock <= product.minStock ? "secondary" 
    : "default";

  const discountPercentage = product.originalPrice && Number(product.originalPrice) > Number(product.price)
    ? Math.round(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100)
    : 0;

  return (
    <Link href={`/products/${product.id}`}>
      <Card className="bg-white border rounded-xl shadow-lg overflow-hidden product-card hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105 cursor-pointer">
        
        {/* Product Image */}
        <div className="relative h-56 bg-gray-100">
          <img 
            src={product.images[0] || "https://via.placeholder.com/300x200?text=No+Image"} 
            alt={product.name}
            className="w-full h-full object-cover"
            data-testid={`img-product-${product.id}`}
          />
          
          {/* Discount Badge */}
          {discountPercentage > 0 && (
            <Badge 
              className="absolute top-2 left-2 bg-red-500 text-white"
              data-testid={`badge-discount-${product.id}`}
            >
              {discountPercentage}% OFF
            </Badge>
          )}
          
          {/* Stock Status Badge */}
          <Badge 
            variant={stockBadgeVariant}
            className="absolute top-2 right-2"
            data-testid={`badge-stock-${product.id}`}
          >
            {stockStatus}
          </Badge>
        </div>

        <CardContent className="p-5">
          
          {/* Product Name & Brand */}
          <div className="flex justify-between items-start mb-2">
            <h3 className="font-semibold text-lg line-clamp-2" data-testid={`text-product-name-${product.id}`}>
              {product.name}
            </h3>
          </div>
          
          {/* Short Description */}
          <p className="text-gray-600 text-sm mb-3 line-clamp-2" data-testid={`text-product-description-${product.id}`}>
            {product.shortDescription}
          </p>
          
          {/* Key Specifications */}
          {Object.keys(product.specifications).length > 0 && (
            <div className="mb-3 text-sm">
              {Object.entries(product.specifications).slice(0, 3).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-gray-600">{key}:</span>
                  <span className="font-medium" data-testid={`text-spec-${product.id}-${key.toLowerCase().replace(/\s+/g, '-')}`}>
                    {value}
                  </span>
                </div>
              ))}
            </div>
          )}
          
          {/* Pricing */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex flex-col">
              <span className="text-2xl font-bold text-primary-600" data-testid={`text-price-${product.id}`}>
                ₹{product.price}
              </span>
              {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                <span className="text-gray-500 line-through text-sm" data-testid={`text-original-price-${product.id}`}>
                  ₹{product.originalPrice}
                </span>
              )}
            </div>
            
            {/* Rating - Mock for now, can be calculated from reviews later */}
            <div className="flex items-center">
              <div className="flex text-yellow-400 mr-2">
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star"></i>
                <i className="fas fa-star-half-alt"></i>
              </div>
              <span className="text-sm text-gray-600" data-testid={`text-rating-${product.id}`}>4.5</span>
            </div>
          </div>
          
          {/* Brand & SKU */}
          <div className="flex justify-between text-xs text-gray-500 mb-4">
            {product.brand && (
              <span data-testid={`text-brand-${product.id}`}>Brand: {product.brand}</span>
            )}
            <span data-testid={`text-sku-${product.id}`}>SKU: {product.sku}</span>
          </div>
          
          {/* Action Buttons */}
          <div className="flex space-x-2">
            <Button 
              onClick={handleBuyNow}
              disabled={product.currentStock <= 0}
              className="flex-1 bg-green-500 text-white hover:bg-green-600 transition-colors"
              data-testid={`button-buy-now-${product.id}`}
            >
              <i className="fab fa-whatsapp mr-2"></i>
              Buy Now
            </Button>
            <Button 
              variant="outline"
              className="flex-1 border-primary-600 text-primary-600 hover:bg-primary-50 transition-colors"
              data-testid={`button-details-${product.id}`}
            >
              Details
            </Button>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

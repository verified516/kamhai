import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import ProductCard from "@/components/product/product-card";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { openWhatsApp } from "@/lib/whatsapp";
import type { Product, Category, Banner, ShopSettings } from "@shared/schema";

export default function HomePage() {
  const { data: shopSettings } = useQuery<ShopSettings>({
    queryKey: ["/api/shop/settings"],
  });

  const { data: categories = [] } = useQuery<Category[]>({
    queryKey: ["/api/categories"],
  });

  const { data: banners = [] } = useQuery<Banner[]>({
    queryKey: ["/api/banners"],
  });

  const { data: featuredProductsData } = useQuery<{ products: Product[]; total: number }>({
    queryKey: ["/api/products", "featured=true&limit=6"],
  });

  const featuredProducts = featuredProductsData?.products || [];

  const handleConsultation = () => {
    const message = "Hi! I need a free consultation for power solutions for my home.";
    openWhatsApp(shopSettings?.whatsappNumber || "919876543210", message);
  };

  const handleShopNow = () => {
    window.location.href = "/products";
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      {/* Hero Banner */}
      <section className="relative bg-gradient-to-r from-primary-900 via-primary-800 to-festival-orange festival-pattern overflow-hidden">
        <div className="container mx-auto px-4 py-12">
          <div className="grid md:grid-cols-2 gap-8 items-center">
            <div className="text-white">
              <h1 className="text-4xl md:text-5xl font-bold font-poppins mb-4">
                🎆 Diwali Special
                <span className="text-festival-gold block">Power Solutions</span>
              </h1>
              <p className="text-xl mb-6 text-blue-100">
                Illuminate your festivals with reliable inverters, batteries & solar panels. 
                Up to 40% off on premium brands!
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button 
                  onClick={handleShopNow}
                  className="bg-festival-gold text-primary-900 hover:bg-yellow-400 font-semibold"
                  data-testid="button-shop-now"
                >
                  <i className="fas fa-shopping-cart mr-2"></i>
                  Shop Now
                </Button>
                <Button 
                  variant="outline"
                  onClick={handleConsultation}
                  className="border-2 border-white text-white hover:bg-white hover:text-primary-900 font-semibold"
                  data-testid="button-consultation"
                >
                  <i className="fab fa-whatsapp mr-2"></i>
                  Free Consultation
                </Button>
              </div>
            </div>
            <div className="text-center">
              <img 
                src="https://images.unsplash.com/photo-1560518883-ce09059eeffa?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=600" 
                alt="Modern home with solar power solutions" 
                className="rounded-xl shadow-2xl w-full h-auto"
                data-testid="img-hero"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Offers */}
      <section className="py-8 bg-white">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-r from-festival-red to-red-600 text-white border-none">
              <CardContent className="p-6 text-center">
                <i className="fas fa-fire text-3xl mb-3"></i>
                <h3 className="font-bold text-lg">40% OFF Inverters</h3>
                <p className="text-red-100">Limited time Diwali offer</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-r from-green-500 to-green-600 text-white border-none">
              <CardContent className="p-6 text-center">
                <i className="fas fa-leaf text-3xl mb-3"></i>
                <h3 className="font-bold text-lg">Solar Panel Installation</h3>
                <p className="text-green-100">Free installation & 5 year warranty</p>
              </CardContent>
            </Card>
            <Card className="bg-gradient-to-r from-festival-purple to-purple-600 text-white border-none">
              <CardContent className="p-6 text-center">
                <i className="fas fa-battery-full text-3xl mb-3"></i>
                <h3 className="font-bold text-lg">Battery Exchange</h3>
                <p className="text-purple-100">Old battery exchange program</p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Product Categories */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8 font-poppins">
            <i className="fas fa-bolt text-festival-orange mr-3"></i>
            Power Solutions Categories
          </h2>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {categories.map((category) => (
              <Card key={category.id} className="bg-white rounded-xl shadow-lg overflow-hidden product-card hover:shadow-xl transition-all duration-300 hover:transform hover:scale-105">
                <div className="h-48 bg-gradient-to-br from-primary-100 to-primary-200 flex items-center justify-center">
                  <i className={`${category.icon || 'fas fa-bolt'} text-5xl text-primary-600`}></i>
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-2" data-testid={`text-category-name-${category.id}`}>
                    {category.name}
                  </h3>
                  <p className="text-gray-600 mb-4" data-testid={`text-category-description-${category.id}`}>
                    {category.description}
                  </p>
                  <div className="flex justify-between items-center">
                    <Badge variant="secondary" className="text-festival-orange font-semibold">
                      View Products
                    </Badge>
                    <Button 
                      variant="default"
                      size="sm"
                      onClick={() => window.location.href = `/products?category=${category.id}`}
                      data-testid={`button-view-category-${category.id}`}
                    >
                      View All <i className="fas fa-arrow-right ml-1"></i>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12 bg-white">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center mb-8">
            <h2 className="text-3xl font-bold text-gray-800 font-poppins">
              <i className="fas fa-star text-festival-gold mr-3"></i>
              Featured Products
            </h2>
            <Button 
              variant="link"
              onClick={() => window.location.href = "/products"}
              className="text-primary-600 hover:text-primary-700 font-medium"
              data-testid="button-view-all-products"
            >
              View All Products <i className="fas fa-arrow-right ml-1"></i>
            </Button>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        </div>
      </section>

      {/* Customer Testimonials */}
      <section className="py-12 bg-gray-50">
        <div className="container mx-auto px-4">
          <h2 className="text-3xl font-bold text-center text-gray-800 mb-8 font-poppins">
            <i className="fas fa-users text-festival-orange mr-3"></i>
            What Our Customers Say
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            {[
              {
                name: "Rajesh Kumar",
                rating: 5,
                review: "Excellent service and quality products. Bought Luminous inverter last year, working perfectly. Jay Electronics team is very helpful!",
                product: "Luminous Inverter"
              },
              {
                name: "Priya Sharma", 
                rating: 5,
                review: "Got solar panels installed by them. Very professional installation and great after-sales support. Highly recommended!",
                product: "Solar Panel System"
              },
              {
                name: "Amit Patel",
                rating: 4,
                review: "Bought battery from here during Diwali offers. Great price and quick delivery. Battery is working excellent since 6 months.",
                product: "Exide Battery"
              }
            ].map((testimonial, index) => (
              <Card key={index} className="bg-white p-6">
                <CardContent className="p-0">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 bg-festival-orange rounded-full flex items-center justify-center text-white font-bold">
                      {testimonial.name.charAt(0)}
                    </div>
                    <div className="ml-4">
                      <h4 className="font-semibold" data-testid={`text-customer-name-${index}`}>
                        {testimonial.name}
                      </h4>
                      <div className="flex text-yellow-400">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <i key={i} className="fas fa-star"></i>
                        ))}
                        {[...Array(5 - testimonial.rating)].map((_, i) => (
                          <i key={i} className="far fa-star"></i>
                        ))}
                      </div>
                    </div>
                  </div>
                  <p className="text-gray-600 italic mb-3" data-testid={`text-review-${index}`}>
                    "{testimonial.review}"
                  </p>
                  <div className="text-sm text-gray-500" data-testid={`text-product-${index}`}>
                    Purchased: {testimonial.product}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}

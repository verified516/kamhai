import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useState } from "react";
import Header from "@/components/layout/header";
import Footer from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertReviewSchema } from "@shared/schema";
import { openWhatsApp } from "@/lib/whatsapp";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { z } from "zod";
import type { Product, Review, ShopSettings } from "@shared/schema";

const reviewFormSchema = insertReviewSchema.extend({
  customerName: z.string().min(1, "Name is required"),
  rating: z.coerce.number().min(1).max(5),
});

type ReviewFormData = z.infer<typeof reviewFormSchema>;

export default function ProductDetails() {
  const params = useParams();
  const { toast } = useToast();
  const [selectedImage, setSelectedImage] = useState(0);
  const [selectedVariant, setSelectedVariant] = useState("");

  const { data: product, isLoading } = useQuery<Product>({
    queryKey: ["/api/products", params.id],
  });

  const { data: shopSettings } = useQuery<ShopSettings>({
    queryKey: ["/api/shop/settings"],
  });

  const { data: reviewsData } = useQuery<{ reviews: Review[]; total: number }>({
    queryKey: ["/api/products", params.id, "reviews"],
  });

  const reviews = reviewsData?.reviews || [];

  const reviewForm = useForm<ReviewFormData>({
    resolver: zodResolver(reviewFormSchema),
    defaultValues: {
      productId: params.id || "",
      customerId: "", // Will be generated or handled by backend
      customerName: "",
      rating: 5,
      review: "",
      isApproved: false,
      isPublished: false,
    },
  });

  const createReviewMutation = useMutation({
    mutationFn: async (data: ReviewFormData) => {
      const response = await fetch("/api/reviews", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        throw new Error("Failed to submit review");
      }
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Review submitted",
        description: "Thank you for your review! It will be published after approval.",
      });
      reviewForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/products", params.id, "reviews"] });
    },
    onError: () => {
      toast({
        title: "Failed to submit review",
        description: "Please try again later.",
        variant: "destructive",
      });
    },
  });

  const onSubmitReview = (data: ReviewFormData) => {
    createReviewMutation.mutate(data);
  };

  const handleBuyNow = () => {
    if (!product) return;
    
    const variant = selectedVariant ? product.variants.find(v => v.name === selectedVariant) : null;
    const variantText = variant ? ` (${variant.name}: ${variant.value})` : "";
    
    const message = `Hi! I'm interested in buying:

*${product.name}*${variantText}
Price: ₹${product.price}
SKU: ${product.sku}

Please provide more details about availability and delivery.`;

    openWhatsApp(shopSettings?.whatsappNumber || "919876543210", message);
  };

  const handleConsultation = () => {
    if (!product) return;
    
    const message = `Hi! I need technical consultation for:

*${product.name}*
SKU: ${product.sku}

Please help me understand if this product is suitable for my requirements.`;

    openWhatsApp(shopSettings?.whatsappNumber || "919876543210", message);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="grid lg:grid-cols-2 gap-8">
              <div className="bg-gray-200 h-96 rounded-lg"></div>
              <div className="space-y-4">
                <div className="bg-gray-200 h-8 rounded"></div>
                <div className="bg-gray-200 h-4 rounded w-3/4"></div>
                <div className="bg-gray-200 h-6 rounded w-1/2"></div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-background">
        <Header />
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-gray-800 mb-4">Product Not Found</h1>
            <p className="text-gray-600 mb-8">The product you're looking for doesn't exist or has been removed.</p>
            <Button onClick={() => window.history.back()}>Go Back</Button>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0;

  const stockStatus = product.currentStock <= 0 ? "Out of Stock" 
    : product.currentStock <= product.minStock ? "Low Stock" 
    : "In Stock";

  const stockBadgeVariant = product.currentStock <= 0 ? "destructive" 
    : product.currentStock <= product.minStock ? "secondary" 
    : "default";

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-8 mb-8">
          
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
              <img
                src={product.images[selectedImage] || "https://via.placeholder.com/500x500?text=No+Image"}
                alt={product.name}
                className="w-full h-full object-cover"
                data-testid="img-product-main"
              />
            </div>
            {product.images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto">
                {product.images.map((image, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 ${
                      selectedImage === index ? "border-primary-600" : "border-gray-200"
                    }`}
                    data-testid={`button-image-${index}`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 mb-2" data-testid="text-product-name">
                {product.name}
              </h1>
              <p className="text-gray-600" data-testid="text-product-description">
                {product.shortDescription}
              </p>
              <div className="flex items-center gap-4 mt-4">
                <div className="flex items-center">
                  <div className="flex text-yellow-400 mr-2">
                    {[...Array(5)].map((_, i) => (
                      <i
                        key={i}
                        className={`fas fa-star ${i < Math.floor(averageRating) ? "" : "far"}`}
                      ></i>
                    ))}
                  </div>
                  <span className="text-sm text-gray-600" data-testid="text-rating">
                    {averageRating.toFixed(1)} ({reviews.length} reviews)
                  </span>
                </div>
                <Badge variant={stockBadgeVariant} data-testid="badge-stock-status">
                  {stockStatus}
                </Badge>
              </div>
            </div>

            {/* Pricing */}
            <div className="space-y-2">
              <div className="flex items-baseline gap-3">
                <span className="text-3xl font-bold text-primary-600" data-testid="text-product-price">
                  ₹{product.price}
                </span>
                {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                  <span className="text-xl text-gray-500 line-through" data-testid="text-original-price">
                    ₹{product.originalPrice}
                  </span>
                )}
              </div>
              {product.originalPrice && Number(product.originalPrice) > Number(product.price) && (
                <p className="text-green-600 font-medium">
                  You save ₹{(Number(product.originalPrice) - Number(product.price)).toFixed(2)} 
                  ({(((Number(product.originalPrice) - Number(product.price)) / Number(product.originalPrice)) * 100).toFixed(0)}% off)
                </p>
              )}
            </div>

            {/* Variants */}
            {product.variants.length > 0 && (
              <div>
                <label className="block text-sm font-medium mb-2">Select Variant</label>
                <Select value={selectedVariant} onValueChange={setSelectedVariant}>
                  <SelectTrigger data-testid="select-variant">
                    <SelectValue placeholder="Choose variant" />
                  </SelectTrigger>
                  <SelectContent>
                    {product.variants.map((variant, index) => (
                      <SelectItem key={index} value={variant.name}>
                        {variant.name}: {variant.value}
                        {variant.priceAdjustment && (
                          <span className="text-primary-600 ml-2">
                            (+₹{variant.priceAdjustment})
                          </span>
                        )}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            {/* Action Buttons */}
            <div className="space-y-3">
              <Button 
                className="w-full bg-green-500 hover:bg-green-600 text-white font-semibold py-3"
                onClick={handleBuyNow}
                disabled={product.currentStock <= 0}
                data-testid="button-buy-now"
              >
                <i className="fab fa-whatsapp mr-2"></i>
                Buy Now via WhatsApp
              </Button>
              
              <Button 
                variant="outline"
                className="w-full border-primary-600 text-primary-600 hover:bg-primary-50 font-semibold py-3"
                onClick={handleConsultation}
                data-testid="button-consultation"
              >
                <i className="fas fa-phone mr-2"></i>
                Technical Consultation
              </Button>
            </div>

            {/* Quick Info */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600">SKU:</span>
                <span className="font-medium ml-2" data-testid="text-sku">{product.sku}</span>
              </div>
              <div>
                <span className="text-gray-600">Brand:</span>
                <span className="font-medium ml-2" data-testid="text-brand">{product.brand || "N/A"}</span>
              </div>
              <div>
                <span className="text-gray-600">Warranty:</span>
                <span className="font-medium ml-2" data-testid="text-warranty">{product.warranty || "N/A"}</span>
              </div>
              <div>
                <span className="text-gray-600">Stock:</span>
                <span className="font-medium ml-2" data-testid="text-stock-count">{product.currentStock} units</span>
              </div>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <Tabs defaultValue="specifications" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="specifications" data-testid="tab-specifications">Specifications</TabsTrigger>
            <TabsTrigger value="description" data-testid="tab-description">Description</TabsTrigger>
            <TabsTrigger value="reviews" data-testid="tab-reviews">Reviews ({reviews.length})</TabsTrigger>
          </TabsList>

          <TabsContent value="specifications" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Technical Specifications</CardTitle>
              </CardHeader>
              <CardContent>
                {Object.keys(product.specifications).length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-4">
                    {Object.entries(product.specifications).map(([key, value]) => (
                      <div key={key} className="flex justify-between py-2 border-b border-gray-100">
                        <span className="font-medium text-gray-700">{key}:</span>
                        <span className="text-gray-900" data-testid={`text-spec-${key.toLowerCase().replace(/\s+/g, '-')}`}>
                          {value}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-gray-500">No specifications available for this product.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="description" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Product Description</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose max-w-none" data-testid="text-full-description">
                  {product.description ? (
                    <p className="text-gray-700 leading-relaxed">{product.description}</p>
                  ) : (
                    <p className="text-gray-500">No detailed description available for this product.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <div className="space-y-6">
              
              {/* Reviews List */}
              <Card>
                <CardHeader>
                  <CardTitle>Customer Reviews</CardTitle>
                </CardHeader>
                <CardContent>
                  {reviews.length > 0 ? (
                    <div className="space-y-4">
                      {reviews.map((review, index) => (
                        <div key={review.id} className="border-b border-gray-100 pb-4 last:border-b-0">
                          <div className="flex items-center justify-between mb-2">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-primary-100 rounded-full flex items-center justify-center">
                                <span className="font-semibold text-primary-600">
                                  {review.customerName.charAt(0)}
                                </span>
                              </div>
                              <div>
                                <h4 className="font-medium" data-testid={`text-reviewer-name-${index}`}>
                                  {review.customerName}
                                </h4>
                                <div className="flex text-yellow-400">
                                  {[...Array(5)].map((_, i) => (
                                    <i
                                      key={i}
                                      className={`fas fa-star text-sm ${i < review.rating ? "" : "far"}`}
                                    ></i>
                                  ))}
                                </div>
                              </div>
                            </div>
                            <span className="text-sm text-gray-500">
                              {new Date(review.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          <p className="text-gray-700" data-testid={`text-review-content-${index}`}>
                            {review.review}
                          </p>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-gray-500 text-center py-8">
                      No reviews yet. Be the first to review this product!
                    </p>
                  )}
                </CardContent>
              </Card>

              {/* Add Review Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Write a Review</CardTitle>
                </CardHeader>
                <CardContent>
                  <Form {...reviewForm}>
                    <form onSubmit={reviewForm.handleSubmit(onSubmitReview)} className="space-y-4">
                      <FormField
                        control={reviewForm.control}
                        name="customerName"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Name</FormLabel>
                            <FormControl>
                              <input 
                                type="text"
                                placeholder="Enter your name"
                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent"
                                {...field}
                                data-testid="input-reviewer-name"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={reviewForm.control}
                        name="rating"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Rating</FormLabel>
                            <FormControl>
                              <Select value={field.value.toString()} onValueChange={(value) => field.onChange(parseInt(value))}>
                                <SelectTrigger data-testid="select-rating">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="5">5 Stars - Excellent</SelectItem>
                                  <SelectItem value="4">4 Stars - Very Good</SelectItem>
                                  <SelectItem value="3">3 Stars - Good</SelectItem>
                                  <SelectItem value="2">2 Stars - Fair</SelectItem>
                                  <SelectItem value="1">1 Star - Poor</SelectItem>
                                </SelectContent>
                              </Select>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={reviewForm.control}
                        name="review"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Your Review</FormLabel>
                            <FormControl>
                              <Textarea
                                placeholder="Share your experience with this product..."
                                className="min-h-[100px]"
                                {...field}
                                data-testid="textarea-review"
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <Button 
                        type="submit"
                        disabled={createReviewMutation.isPending}
                        data-testid="button-submit-review"
                      >
                        {createReviewMutation.isPending ? "Submitting..." : "Submit Review"}
                      </Button>
                    </form>
                  </Form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      <Footer />
    </div>
  );
}

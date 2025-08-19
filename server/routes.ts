import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth } from "./auth";
import { 
  insertProductSchema, insertCategorySchema, insertCustomerSchema,
  insertBillSchema, insertReviewSchema, insertBannerSchema,
  insertFestivalThemeSchema, insertShopSettingsSchema
} from "@shared/schema";
import { z } from "zod";

export function registerRoutes(app: Express): Server {
  // Setup authentication routes
  setupAuth(app);

  // Middleware to require authentication for admin routes
  const requireAuth = (req: any, res: any, next: any) => {
    if (!req.isAuthenticated()) {
      return res.status(401).json({ error: "Authentication required" });
    }
    next();
  };

  // Public Routes (Customer Website)
  
  // Get shop settings
  app.get("/api/shop/settings", async (req, res) => {
    try {
      const settings = await storage.getShopSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch shop settings" });
    }
  });

  // Get active festival theme
  app.get("/api/themes/active", async (req, res) => {
    try {
      const theme = await storage.getActiveFestivalTheme();
      res.json(theme);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch active theme" });
    }
  });

  // Get categories
  app.get("/api/categories", async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  // Get products with filters
  app.get("/api/products", async (req, res) => {
    try {
      const {
        categoryId,
        search,
        isFeatured,
        isActive = "true",
        limit = "20",
        offset = "0"
      } = req.query;

      const filters = {
        categoryId: categoryId as string,
        search: search as string,
        isFeatured: isFeatured === "true" ? true : undefined,
        isActive: isActive === "true",
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const result = await storage.getProducts(filters);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  // Get product by ID
  app.get("/api/products/:id", async (req, res) => {
    try {
      const product = await storage.getProduct(req.params.id);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch product" });
    }
  });

  // Get product reviews
  app.get("/api/products/:id/reviews", async (req, res) => {
    try {
      const { limit = "10", offset = "0" } = req.query;
      
      const result = await storage.getReviews({
        productId: req.params.id,
        isApproved: true,
        isPublished: true,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });
      
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  // Get banners
  app.get("/api/banners", async (req, res) => {
    try {
      const { type } = req.query;
      const banners = await storage.getBanners(type as string);
      res.json(banners);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch banners" });
    }
  });

  // Create customer inquiry/review
  app.post("/api/reviews", async (req, res) => {
    try {
      const reviewData = insertReviewSchema.parse(req.body);
      const review = await storage.createReview(reviewData);
      res.status(201).json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create review" });
    }
  });

  // Admin Routes (Protected)

  // Categories Management
  app.get("/api/admin/categories", requireAuth, async (req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch categories" });
    }
  });

  app.post("/api/admin/categories", requireAuth, async (req, res) => {
    try {
      const categoryData = insertCategorySchema.parse(req.body);
      const category = await storage.createCategory(categoryData);
      res.status(201).json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create category" });
    }
  });

  app.put("/api/admin/categories/:id", requireAuth, async (req, res) => {
    try {
      const updates = insertCategorySchema.partial().parse(req.body);
      const category = await storage.updateCategory(req.params.id, updates);
      if (!category) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json(category);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update category" });
    }
  });

  app.delete("/api/admin/categories/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteCategory(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Category not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete category" });
    }
  });

  // Products Management
  app.get("/api/admin/products", requireAuth, async (req, res) => {
    try {
      const {
        categoryId,
        search,
        isFeatured,
        isActive,
        limit = "50",
        offset = "0"
      } = req.query;

      const filters = {
        categoryId: categoryId as string,
        search: search as string,
        isFeatured: isFeatured === "true" ? true : isFeatured === "false" ? false : undefined,
        isActive: isActive === "true" ? true : isActive === "false" ? false : undefined,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const result = await storage.getProducts(filters);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch products" });
    }
  });

  app.post("/api/admin/products", requireAuth, async (req, res) => {
    try {
      const productData = insertProductSchema.parse(req.body);
      const product = await storage.createProduct(productData);
      res.status(201).json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create product" });
    }
  });

  app.put("/api/admin/products/:id", requireAuth, async (req, res) => {
    try {
      const updates = insertProductSchema.partial().parse(req.body);
      const product = await storage.updateProduct(req.params.id, updates);
      if (!product) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json(product);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update product" });
    }
  });

  app.delete("/api/admin/products/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteProduct(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Product not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete product" });
    }
  });

  // Stock Management
  app.post("/api/admin/products/:id/stock", requireAuth, async (req, res) => {
    try {
      const { quantity, type, reason } = req.body;
      const userId = req.user!.id;
      
      const success = await storage.updateProductStock(
        req.params.id,
        parseInt(quantity),
        type,
        reason,
        userId
      );
      
      if (!success) {
        return res.status(404).json({ error: "Product not found" });
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to update stock" });
    }
  });

  app.get("/api/admin/inventory/low-stock", requireAuth, async (req, res) => {
    try {
      const products = await storage.getLowStockProducts();
      res.json(products);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch low stock products" });
    }
  });

  // Customers Management
  app.get("/api/admin/customers", requireAuth, async (req, res) => {
    try {
      const { search, limit = "50", offset = "0" } = req.query;
      
      const filters = {
        search: search as string,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const result = await storage.getCustomers(filters);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.post("/api/admin/customers", requireAuth, async (req, res) => {
    try {
      const customerData = insertCustomerSchema.parse(req.body);
      const customer = await storage.createCustomer(customerData);
      res.status(201).json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create customer" });
    }
  });

  app.put("/api/admin/customers/:id", requireAuth, async (req, res) => {
    try {
      const updates = insertCustomerSchema.partial().parse(req.body);
      const customer = await storage.updateCustomer(req.params.id, updates);
      if (!customer) {
        return res.status(404).json({ error: "Customer not found" });
      }
      res.json(customer);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update customer" });
    }
  });

  // Bills Management
  app.get("/api/admin/bills", requireAuth, async (req, res) => {
    try {
      const {
        customerId,
        paymentStatus,
        dateFrom,
        dateTo,
        limit = "50",
        offset = "0"
      } = req.query;

      const filters = {
        customerId: customerId as string,
        paymentStatus: paymentStatus as string,
        dateFrom: dateFrom ? new Date(dateFrom as string) : undefined,
        dateTo: dateTo ? new Date(dateTo as string) : undefined,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const result = await storage.getBills(filters);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bills" });
    }
  });

  app.post("/api/admin/bills", requireAuth, async (req, res) => {
    try {
      const billNumber = await storage.generateBillNumber();
      const billData = insertBillSchema.parse({
        ...req.body,
        billNumber,
        createdBy: req.user!.id
      });
      
      const bill = await storage.createBill(billData);
      
      // Update stock for each item
      for (const item of bill.items) {
        await storage.updateProductStock(
          item.productId,
          item.quantity,
          'out',
          'sale',
          req.user!.id,
          bill.id
        );
      }
      
      res.status(201).json(bill);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create bill" });
    }
  });

  app.put("/api/admin/bills/:id", requireAuth, async (req, res) => {
    try {
      const updates = insertBillSchema.partial().parse(req.body);
      const bill = await storage.updateBill(req.params.id, updates);
      if (!bill) {
        return res.status(404).json({ error: "Bill not found" });
      }
      res.json(bill);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update bill" });
    }
  });

  // Reviews Management
  app.get("/api/admin/reviews", requireAuth, async (req, res) => {
    try {
      const {
        productId,
        isApproved,
        isPublished,
        limit = "50",
        offset = "0"
      } = req.query;

      const filters = {
        productId: productId as string,
        isApproved: isApproved === "true" ? true : isApproved === "false" ? false : undefined,
        isPublished: isPublished === "true" ? true : isPublished === "false" ? false : undefined,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      };

      const result = await storage.getReviews(filters);
      res.json(result);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch reviews" });
    }
  });

  app.put("/api/admin/reviews/:id", requireAuth, async (req, res) => {
    try {
      const updates = insertReviewSchema.partial().parse(req.body);
      const review = await storage.updateReview(req.params.id, updates);
      if (!review) {
        return res.status(404).json({ error: "Review not found" });
      }
      res.json(review);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update review" });
    }
  });

  app.delete("/api/admin/reviews/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteReview(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Review not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete review" });
    }
  });

  // Banners Management
  app.get("/api/admin/banners", requireAuth, async (req, res) => {
    try {
      const { type } = req.query;
      const banners = await storage.getBanners(type as string);
      res.json(banners);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch banners" });
    }
  });

  app.post("/api/admin/banners", requireAuth, async (req, res) => {
    try {
      const bannerData = insertBannerSchema.parse(req.body);
      const banner = await storage.createBanner(bannerData);
      res.status(201).json(banner);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create banner" });
    }
  });

  app.put("/api/admin/banners/:id", requireAuth, async (req, res) => {
    try {
      const updates = insertBannerSchema.partial().parse(req.body);
      const banner = await storage.updateBanner(req.params.id, updates);
      if (!banner) {
        return res.status(404).json({ error: "Banner not found" });
      }
      res.json(banner);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update banner" });
    }
  });

  app.delete("/api/admin/banners/:id", requireAuth, async (req, res) => {
    try {
      const success = await storage.deleteBanner(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Banner not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete banner" });
    }
  });

  // Festival Themes Management
  app.get("/api/admin/themes", requireAuth, async (req, res) => {
    try {
      const themes = await storage.getFestivalThemes();
      res.json(themes);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch themes" });
    }
  });

  app.post("/api/admin/themes", requireAuth, async (req, res) => {
    try {
      const themeData = insertFestivalThemeSchema.parse(req.body);
      const theme = await storage.createFestivalTheme(themeData);
      res.status(201).json(theme);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to create theme" });
    }
  });

  app.put("/api/admin/themes/:id/activate", requireAuth, async (req, res) => {
    try {
      const success = await storage.activateFestivalTheme(req.params.id);
      if (!success) {
        return res.status(404).json({ error: "Theme not found" });
      }
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to activate theme" });
    }
  });

  // Shop Settings
  app.get("/api/admin/settings", requireAuth, async (req, res) => {
    try {
      const settings = await storage.getShopSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch settings" });
    }
  });

  app.put("/api/admin/settings", requireAuth, async (req, res) => {
    try {
      const updates = insertShopSettingsSchema.partial().parse(req.body);
      const settings = await storage.updateShopSettings(updates);
      res.json(settings);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ error: error.errors });
      }
      res.status(500).json({ error: "Failed to update settings" });
    }
  });

  // Reports
  app.get("/api/admin/reports/sales", requireAuth, async (req, res) => {
    try {
      const { dateFrom, dateTo } = req.query;
      
      if (!dateFrom || !dateTo) {
        return res.status(400).json({ error: "dateFrom and dateTo are required" });
      }
      
      const report = await storage.getSalesReport(
        new Date(dateFrom as string),
        new Date(dateTo as string)
      );
      
      res.json(report);
    } catch (error) {
      res.status(500).json({ error: "Failed to generate sales report" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

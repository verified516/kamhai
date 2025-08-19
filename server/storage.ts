import { 
  users, categories, products, customers, bills, reviews, banners, 
  festivalThemes, shopSettings, stockTransactions,
  type User, type InsertUser, type Category, type InsertCategory,
  type Product, type InsertProduct, type Customer, type InsertCustomer,
  type Bill, type InsertBill, type Review, type InsertReview,
  type Banner, type InsertBanner, type FestivalTheme, type InsertFestivalTheme,
  type ShopSettings, type InsertShopSettings, type StockTransaction
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, asc, like, and, or, gte, lte, sql, count } from "drizzle-orm";
import session from "express-session";
import connectPg from "connect-pg-simple";
import { pool } from "./db";

const PostgresSessionStore = connectPg(session);

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  
  // Categories
  getCategories(): Promise<Category[]>;
  getCategory(id: string): Promise<Category | undefined>;
  createCategory(category: InsertCategory): Promise<Category>;
  updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined>;
  deleteCategory(id: string): Promise<boolean>;
  
  // Products
  getProducts(filters?: {
    categoryId?: string;
    search?: string;
    isFeatured?: boolean;
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ products: Product[]; total: number }>;
  getProduct(id: string): Promise<Product | undefined>;
  getProductBySku(sku: string): Promise<Product | undefined>;
  createProduct(product: InsertProduct): Promise<Product>;
  updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined>;
  deleteProduct(id: string): Promise<boolean>;
  updateProductStock(id: string, quantity: number, type: 'in' | 'out' | 'adjustment', reason: string, userId: string, billId?: string): Promise<boolean>;
  getLowStockProducts(): Promise<Product[]>;
  
  // Customers
  getCustomers(filters?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ customers: Customer[]; total: number }>;
  getCustomer(id: string): Promise<Customer | undefined>;
  getCustomerByPhone(phone: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer | undefined>;
  
  // Bills
  getBills(filters?: {
    customerId?: string;
    paymentStatus?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  }): Promise<{ bills: Bill[]; total: number }>;
  getBill(id: string): Promise<Bill | undefined>;
  getBillByNumber(billNumber: string): Promise<Bill | undefined>;
  createBill(bill: InsertBill): Promise<Bill>;
  updateBill(id: string, updates: Partial<InsertBill>): Promise<Bill | undefined>;
  generateBillNumber(): Promise<string>;
  
  // Reviews
  getReviews(filters?: {
    productId?: string;
    isApproved?: boolean;
    isPublished?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ reviews: Review[]; total: number }>;
  getReview(id: string): Promise<Review | undefined>;
  createReview(review: InsertReview): Promise<Review>;
  updateReview(id: string, updates: Partial<InsertReview>): Promise<Review | undefined>;
  deleteReview(id: string): Promise<boolean>;
  
  // Banners
  getBanners(type?: string): Promise<Banner[]>;
  getBanner(id: string): Promise<Banner | undefined>;
  createBanner(banner: InsertBanner): Promise<Banner>;
  updateBanner(id: string, updates: Partial<InsertBanner>): Promise<Banner | undefined>;
  deleteBanner(id: string): Promise<boolean>;
  
  // Festival Themes
  getFestivalThemes(): Promise<FestivalTheme[]>;
  getFestivalTheme(id: string): Promise<FestivalTheme | undefined>;
  getActiveFestivalTheme(): Promise<FestivalTheme | undefined>;
  createFestivalTheme(theme: InsertFestivalTheme): Promise<FestivalTheme>;
  updateFestivalTheme(id: string, updates: Partial<InsertFestivalTheme>): Promise<FestivalTheme | undefined>;
  activateFestivalTheme(id: string): Promise<boolean>;
  
  // Shop Settings
  getShopSettings(): Promise<ShopSettings | undefined>;
  updateShopSettings(updates: Partial<InsertShopSettings>): Promise<ShopSettings | undefined>;
  
  // Reports
  getSalesReport(dateFrom: Date, dateTo: Date): Promise<{
    totalSales: number;
    totalBills: number;
    totalProfit: number;
    totalTax: number;
    paidAmount: number;
    dueAmount: number;
  }>;
  getTopProducts(limit: number, dateFrom?: Date, dateTo?: Date): Promise<Array<{
    productId: string;
    productName: string;
    totalQuantity: number;
    totalRevenue: number;
  }>>;
  
  sessionStore: session.Store;
}

export class DatabaseStorage implements IStorage {
  sessionStore: session.Store;

  constructor() {
    this.sessionStore = new PostgresSessionStore({ 
      pool, 
      createTableIfMissing: true 
    });
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.username, username));
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set(updates)
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  // Categories
  async getCategories(): Promise<Category[]> {
    return await db
      .select()
      .from(categories)
      .where(eq(categories.isActive, true))
      .orderBy(asc(categories.sortOrder), asc(categories.name));
  }

  async getCategory(id: string): Promise<Category | undefined> {
    const [category] = await db.select().from(categories).where(eq(categories.id, id));
    return category || undefined;
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  async updateCategory(id: string, updates: Partial<InsertCategory>): Promise<Category | undefined> {
    const [category] = await db
      .update(categories)
      .set(updates)
      .where(eq(categories.id, id))
      .returning();
    return category || undefined;
  }

  async deleteCategory(id: string): Promise<boolean> {
    const result = await db.delete(categories).where(eq(categories.id, id));
    return result.rowCount > 0;
  }

  // Products
  async getProducts(filters?: {
    categoryId?: string;
    search?: string;
    isFeatured?: boolean;
    isActive?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ products: Product[]; total: number }> {
    const conditions = [];
    
    if (filters?.categoryId) {
      conditions.push(eq(products.categoryId, filters.categoryId));
    }
    if (filters?.search) {
      conditions.push(
        or(
          like(products.name, `%${filters.search}%`),
          like(products.description, `%${filters.search}%`),
          like(products.sku, `%${filters.search}%`)
        )
      );
    }
    if (filters?.isFeatured !== undefined) {
      conditions.push(eq(products.isFeatured, filters.isFeatured));
    }
    if (filters?.isActive !== undefined) {
      conditions.push(eq(products.isActive, filters.isActive));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(products)
      .where(whereClause);

    const productsQuery = db
      .select()
      .from(products)
      .where(whereClause)
      .orderBy(desc(products.createdAt));

    if (filters?.limit) {
      productsQuery.limit(filters.limit);
    }
    if (filters?.offset) {
      productsQuery.offset(filters.offset);
    }

    const productsList = await productsQuery;

    return {
      products: productsList,
      total: totalResult.count
    };
  }

  async getProduct(id: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.id, id));
    return product || undefined;
  }

  async getProductBySku(sku: string): Promise<Product | undefined> {
    const [product] = await db.select().from(products).where(eq(products.sku, sku));
    return product || undefined;
  }

  async createProduct(product: InsertProduct): Promise<Product> {
    const [newProduct] = await db.insert(products).values({
      ...product,
      updatedAt: sql`now()`
    }).returning();
    return newProduct;
  }

  async updateProduct(id: string, updates: Partial<InsertProduct>): Promise<Product | undefined> {
    const [product] = await db
      .update(products)
      .set({
        ...updates,
        updatedAt: sql`now()`
      })
      .where(eq(products.id, id))
      .returning();
    return product || undefined;
  }

  async deleteProduct(id: string): Promise<boolean> {
    const result = await db.delete(products).where(eq(products.id, id));
    return result.rowCount > 0;
  }

  async updateProductStock(
    id: string, 
    quantity: number, 
    type: 'in' | 'out' | 'adjustment', 
    reason: string, 
    userId: string, 
    billId?: string
  ): Promise<boolean> {
    const product = await this.getProduct(id);
    if (!product) return false;

    let newStock = product.currentStock;
    if (type === 'in') {
      newStock += quantity;
    } else if (type === 'out') {
      newStock -= quantity;
    } else {
      newStock = quantity; // adjustment sets absolute value
    }

    newStock = Math.max(0, newStock); // Ensure stock doesn't go negative

    // Update product stock
    await db
      .update(products)
      .set({ 
        currentStock: newStock,
        updatedAt: sql`now()`
      })
      .where(eq(products.id, id));

    // Create stock transaction record
    await db.insert(stockTransactions).values({
      productId: id,
      type,
      quantity: type === 'adjustment' ? quantity - product.currentStock : quantity,
      reason,
      billId,
      createdBy: userId
    });

    return true;
  }

  async getLowStockProducts(): Promise<Product[]> {
    return await db
      .select()
      .from(products)
      .where(
        and(
          eq(products.isActive, true),
          sql`${products.currentStock} <= ${products.minStock}`
        )
      )
      .orderBy(asc(products.currentStock));
  }

  // Customers
  async getCustomers(filters?: {
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ customers: Customer[]; total: number }> {
    const conditions = [];
    
    if (filters?.search) {
      conditions.push(
        or(
          like(customers.name, `%${filters.search}%`),
          like(customers.phone, `%${filters.search}%`),
          like(customers.email, `%${filters.search}%`)
        )
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(customers)
      .where(whereClause);

    const customersQuery = db
      .select()
      .from(customers)
      .where(whereClause)
      .orderBy(desc(customers.createdAt));

    if (filters?.limit) {
      customersQuery.limit(filters.limit);
    }
    if (filters?.offset) {
      customersQuery.offset(filters.offset);
    }

    const customersList = await customersQuery;

    return {
      customers: customersList,
      total: totalResult.count
    };
  }

  async getCustomer(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer || undefined;
  }

  async getCustomerByPhone(phone: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.phone, phone));
    return customer || undefined;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer | undefined> {
    const [customer] = await db
      .update(customers)
      .set(updates)
      .where(eq(customers.id, id))
      .returning();
    return customer || undefined;
  }

  // Bills
  async getBills(filters?: {
    customerId?: string;
    paymentStatus?: string;
    dateFrom?: Date;
    dateTo?: Date;
    limit?: number;
    offset?: number;
  }): Promise<{ bills: Bill[]; total: number }> {
    const conditions = [];
    
    if (filters?.customerId) {
      conditions.push(eq(bills.customerId, filters.customerId));
    }
    if (filters?.paymentStatus) {
      conditions.push(eq(bills.paymentStatus, filters.paymentStatus));
    }
    if (filters?.dateFrom) {
      conditions.push(gte(bills.createdAt, filters.dateFrom));
    }
    if (filters?.dateTo) {
      conditions.push(lte(bills.createdAt, filters.dateTo));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(bills)
      .where(whereClause);

    const billsQuery = db
      .select()
      .from(bills)
      .where(whereClause)
      .orderBy(desc(bills.createdAt));

    if (filters?.limit) {
      billsQuery.limit(filters.limit);
    }
    if (filters?.offset) {
      billsQuery.offset(filters.offset);
    }

    const billsList = await billsQuery;

    return {
      bills: billsList,
      total: totalResult.count
    };
  }

  async getBill(id: string): Promise<Bill | undefined> {
    const [bill] = await db.select().from(bills).where(eq(bills.id, id));
    return bill || undefined;
  }

  async getBillByNumber(billNumber: string): Promise<Bill | undefined> {
    const [bill] = await db.select().from(bills).where(eq(bills.billNumber, billNumber));
    return bill || undefined;
  }

  async createBill(bill: InsertBill): Promise<Bill> {
    const [newBill] = await db.insert(bills).values({
      ...bill,
      updatedAt: sql`now()`
    }).returning();

    // Update customer totals
    await db
      .update(customers)
      .set({
        totalPurchases: sql`${customers.totalPurchases} + ${newBill.totalAmount}`,
        totalDue: sql`${customers.totalDue} + ${newBill.dueAmount}`
      })
      .where(eq(customers.id, newBill.customerId));

    return newBill;
  }

  async updateBill(id: string, updates: Partial<InsertBill>): Promise<Bill | undefined> {
    const [bill] = await db
      .update(bills)
      .set({
        ...updates,
        updatedAt: sql`now()`
      })
      .where(eq(bills.id, id))
      .returning();
    return bill || undefined;
  }

  async generateBillNumber(): Promise<string> {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    
    const prefix = `JE${year}${month}`;
    
    const [result] = await db
      .select({ count: count() })
      .from(bills)
      .where(like(bills.billNumber, `${prefix}%`));
    
    const sequence = String(result.count + 1).padStart(4, '0');
    return `${prefix}${sequence}`;
  }

  // Reviews
  async getReviews(filters?: {
    productId?: string;
    isApproved?: boolean;
    isPublished?: boolean;
    limit?: number;
    offset?: number;
  }): Promise<{ reviews: Review[]; total: number }> {
    const conditions = [];
    
    if (filters?.productId) {
      conditions.push(eq(reviews.productId, filters.productId));
    }
    if (filters?.isApproved !== undefined) {
      conditions.push(eq(reviews.isApproved, filters.isApproved));
    }
    if (filters?.isPublished !== undefined) {
      conditions.push(eq(reviews.isPublished, filters.isPublished));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(reviews)
      .where(whereClause);

    const reviewsQuery = db
      .select()
      .from(reviews)
      .where(whereClause)
      .orderBy(desc(reviews.createdAt));

    if (filters?.limit) {
      reviewsQuery.limit(filters.limit);
    }
    if (filters?.offset) {
      reviewsQuery.offset(filters.offset);
    }

    const reviewsList = await reviewsQuery;

    return {
      reviews: reviewsList,
      total: totalResult.count
    };
  }

  async getReview(id: string): Promise<Review | undefined> {
    const [review] = await db.select().from(reviews).where(eq(reviews.id, id));
    return review || undefined;
  }

  async createReview(review: InsertReview): Promise<Review> {
    const [newReview] = await db.insert(reviews).values(review).returning();
    return newReview;
  }

  async updateReview(id: string, updates: Partial<InsertReview>): Promise<Review | undefined> {
    const [review] = await db
      .update(reviews)
      .set(updates)
      .where(eq(reviews.id, id))
      .returning();
    return review || undefined;
  }

  async deleteReview(id: string): Promise<boolean> {
    const result = await db.delete(reviews).where(eq(reviews.id, id));
    return result.rowCount > 0;
  }

  // Banners
  async getBanners(type?: string): Promise<Banner[]> {
    const conditions = [eq(banners.isActive, true)];
    if (type) {
      conditions.push(eq(banners.type, type));
    }

    return await db
      .select()
      .from(banners)
      .where(and(...conditions))
      .orderBy(asc(banners.sortOrder), desc(banners.createdAt));
  }

  async getBanner(id: string): Promise<Banner | undefined> {
    const [banner] = await db.select().from(banners).where(eq(banners.id, id));
    return banner || undefined;
  }

  async createBanner(banner: InsertBanner): Promise<Banner> {
    const [newBanner] = await db.insert(banners).values(banner).returning();
    return newBanner;
  }

  async updateBanner(id: string, updates: Partial<InsertBanner>): Promise<Banner | undefined> {
    const [banner] = await db
      .update(banners)
      .set(updates)
      .where(eq(banners.id, id))
      .returning();
    return banner || undefined;
  }

  async deleteBanner(id: string): Promise<boolean> {
    const result = await db.delete(banners).where(eq(banners.id, id));
    return result.rowCount > 0;
  }

  // Festival Themes
  async getFestivalThemes(): Promise<FestivalTheme[]> {
    return await db
      .select()
      .from(festivalThemes)
      .orderBy(desc(festivalThemes.isActive), asc(festivalThemes.name));
  }

  async getFestivalTheme(id: string): Promise<FestivalTheme | undefined> {
    const [theme] = await db.select().from(festivalThemes).where(eq(festivalThemes.id, id));
    return theme || undefined;
  }

  async getActiveFestivalTheme(): Promise<FestivalTheme | undefined> {
    const [theme] = await db
      .select()
      .from(festivalThemes)
      .where(eq(festivalThemes.isActive, true));
    return theme || undefined;
  }

  async createFestivalTheme(theme: InsertFestivalTheme): Promise<FestivalTheme> {
    const [newTheme] = await db.insert(festivalThemes).values(theme).returning();
    return newTheme;
  }

  async updateFestivalTheme(id: string, updates: Partial<InsertFestivalTheme>): Promise<FestivalTheme | undefined> {
    const [theme] = await db
      .update(festivalThemes)
      .set(updates)
      .where(eq(festivalThemes.id, id))
      .returning();
    return theme || undefined;
  }

  async activateFestivalTheme(id: string): Promise<boolean> {
    // Deactivate all themes first
    await db
      .update(festivalThemes)
      .set({ isActive: false });

    // Activate the selected theme
    const result = await db
      .update(festivalThemes)
      .set({ isActive: true })
      .where(eq(festivalThemes.id, id));

    return result.rowCount > 0;
  }

  // Shop Settings
  async getShopSettings(): Promise<ShopSettings | undefined> {
    const [settings] = await db.select().from(shopSettings).limit(1);
    return settings || undefined;
  }

  async updateShopSettings(updates: Partial<InsertShopSettings>): Promise<ShopSettings | undefined> {
    const existingSettings = await this.getShopSettings();
    
    if (existingSettings) {
      const [settings] = await db
        .update(shopSettings)
        .set({
          ...updates,
          updatedAt: sql`now()`
        })
        .where(eq(shopSettings.id, existingSettings.id))
        .returning();
      return settings || undefined;
    } else {
      const [settings] = await db
        .insert(shopSettings)
        .values(updates as InsertShopSettings)
        .returning();
      return settings;
    }
  }

  // Reports
  async getSalesReport(dateFrom: Date, dateTo: Date): Promise<{
    totalSales: number;
    totalBills: number;
    totalProfit: number;
    totalTax: number;
    paidAmount: number;
    dueAmount: number;
  }> {
    const [result] = await db
      .select({
        totalSales: sql<number>`COALESCE(SUM(${bills.totalAmount}), 0)`,
        totalBills: sql<number>`COUNT(*)`,
        totalTax: sql<number>`COALESCE(SUM(${bills.cgst} + ${bills.sgst} + ${bills.igst}), 0)`,
        paidAmount: sql<number>`COALESCE(SUM(${bills.paidAmount}), 0)`,
        dueAmount: sql<number>`COALESCE(SUM(${bills.dueAmount}), 0)`,
      })
      .from(bills)
      .where(
        and(
          gte(bills.createdAt, dateFrom),
          lte(bills.createdAt, dateTo)
        )
      );

    return {
      ...result,
      totalProfit: 0 // TODO: Calculate based on cost vs selling price
    };
  }

  async getTopProducts(limit: number, dateFrom?: Date, dateTo?: Date): Promise<Array<{
    productId: string;
    productName: string;
    totalQuantity: number;
    totalRevenue: number;
  }>> {
    // This would require joining bills with their items array
    // For now, return empty array as it requires complex JSON aggregation
    return [];
  }
}

export const storage = new DatabaseStorage();

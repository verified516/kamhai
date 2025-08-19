# Jay Electronics Admin Panel - User Guide

## Getting Started

The Jay Electronics admin panel provides comprehensive tools for managing your electronics business, from product catalog to customer billing with GST compliance and festival theme management.

### Accessing the Admin Panel

1. Navigate to `/auth` on your website
2. Use the **Login** tab if you already have an account
3. Use the **Register** tab to create the first admin account
4. After login, you'll be redirected to the admin dashboard

## Dashboard Overview

The admin dashboard provides a quick overview of your business:

### Key Metrics Cards
- **Today's Sales**: Total revenue for current day
- **Total Products**: Number of products in catalog
- **Low Stock Items**: Products below minimum stock level
- **Pending Bills**: Outstanding amount from unpaid bills

### Quick Actions
- **New Bill**: Create customer invoices
- **Add Product**: Add new products to catalog
- **Manage Stock**: Adjust inventory levels
- **View Reports**: Access sales and performance reports

## Product Management

### Adding Products

1. **Navigate**: Products → Add Product
2. **Basic Information**:
   - Product Name: Clear, descriptive name
   - SKU: Unique product identifier
   - Category: Select from existing categories
   - Brand: Product manufacturer
   - Model: Product model number

3. **Descriptions**:
   - Short Description: Brief product summary (for product cards)
   - Detailed Description: Complete product information

4. **Pricing**:
   - Selling Price: Customer-facing price
   - Original Price: For showing discounts
   - Cost Price: For profit calculations

5. **Inventory**:
   - Current Stock: Available quantity
   - Minimum Stock: Low stock alert threshold
   - Maximum Stock: Storage capacity

6. **Product Details**:
   - Warranty Information
   - Weight and Dimensions
   - Technical Specifications (dynamic key-value pairs)

7. **Settings**:
   - ✅ Featured Product: Show on homepage
   - ✅ Active: Available for purchase

### Managing Product Categories

#### Adding Categories
1. **Navigate**: Products → Add Category
2. **Fill Details**:
   - Category Name: E.g., "Inverter Batteries"
   - Slug: URL-friendly version (auto-generated)
   - Description: Category purpose and contents
   - Icon: Font Awesome icon class (e.g., "fas fa-battery-full")

#### Category Icons
Use Font Awesome icons for visual representation:
- Batteries: `fas fa-battery-full`
- Inverters: `fas fa-plug`
- Solar Panels: `fas fa-solar-panel`
- UPS Systems: `fas fa-server`

### Product Specifications

Add dynamic specifications as key-value pairs:
- **Inverters**: Power Output, Input Voltage, Output Voltage, Backup Time
- **Batteries**: Capacity, Technology, Backup Time, Warranty
- **Solar Panels**: Wattage, Efficiency, Warranty, Technology

### Product Images

Currently supports image URLs. Best practices:
- Use high-quality product images
- Multiple angles if available
- Consistent image sizes
- External hosting (e.g., cloud storage)

## Billing System

### Creating Bills

1. **Navigate**: Billing → New Bill

2. **Customer Selection**:
   - Choose existing customer from dropdown
   - Or click "New Customer" to create one
   - Fill customer details (name, phone, address)

3. **Adding Products**:
   - Click "Add Product" for each item
   - Select product from searchable dropdown
   - Enter quantity and adjust unit price if needed
   - System automatically calculates line totals

4. **Tax Calculations** (Automatic):
   - Subtotal: Sum of all line items
   - CGST: 9% (Central GST)
   - SGST: 9% (State GST)
   - Total includes all taxes

5. **Payment Details**:
   - Amount Paid: Customer payment amount
   - Payment Method: Cash, Card, UPI, Bank Transfer
   - System automatically calculates due amount
   - Payment Status: Automatically set (Paid/Due/Partial)

6. **Bill Actions**:
   - **Save**: Store bill in system
   - **Reset**: Clear all fields
   - Bills are automatically numbered (JE202401001 format)

### Bill Management

- **Bill History**: View all generated bills
- **Filter Options**: By customer, payment status, date range
- **Due Payments**: Track outstanding amounts
- **Bill Details**: View complete bill information

### WhatsApp Integration

Bills can be shared with customers via WhatsApp:
- Formatted message with complete bill details
- Customer contact information
- Professional presentation
- Direct communication channel

## Customer Management

### Adding Customers

1. **Navigate**: Customers → Add Customer
2. **Basic Information**:
   - Name: Customer full name
   - Phone: Primary contact (required)
   - Email: Optional email address
   - Address: Billing/shipping address

3. **Business Information** (Optional):
   - GST Number: For business customers
   - PAN Number: For tax purposes

### Customer Tracking

System automatically tracks:
- **Total Purchases**: Lifetime customer value
- **Outstanding Dues**: Unpaid amounts
- **Purchase History**: All customer bills
- **Payment Patterns**: Track payment reliability

## Inventory Management

### Stock Monitoring

The inventory system provides:
- **Real-time stock levels** for all products
- **Automatic alerts** for low stock items
- **Stock status indicators**: In Stock, Low Stock, Out of Stock
- **Stock movement tracking** with transaction history

### Stock Adjustments

1. **Navigate**: Inventory → Select Product → Adjust Stock
2. **Adjustment Types**:
   - **Stock In**: Add inventory (new purchases)
   - **Stock Out**: Remove inventory (damage, transfer)
   - **Set Exact Amount**: Set absolute stock level

3. **Reasons for Adjustment**:
   - New Purchase
   - Sale (automatic from billing)
   - Customer Return
   - Damaged/Lost
   - Manual Adjustment
   - Stock Transfer

4. **Documentation**: Add notes for audit trail

### Stock Alerts

System automatically monitors:
- **Out of Stock**: Zero inventory items
- **Low Stock**: Below minimum threshold
- **Alert Dashboard**: Prominently displays urgent items

## Festival Theme Management

### Available Themes

Pre-configured themes for Indian festivals:

#### Diwali Theme 🪔
- **Colors**: Orange primary, gold accents
- **Best for**: October-November festival season
- **Mood**: Warm, celebratory, traditional

#### Dussehra Theme 🏹
- **Colors**: Red primary, gold accents
- **Best for**: September-October festival
- **Mood**: Bold, victorious, energetic

#### Holi Theme 🌈
- **Colors**: Pink/purple primary, vibrant accents
- **Best for**: March spring festival
- **Mood**: Colorful, joyful, playful

#### Default Theme ⚡
- **Colors**: Professional blue scheme
- **Best for**: Non-festival periods
- **Mood**: Professional, trustworthy, clean

### Activating Themes

1. **Navigate**: Festival Themes
2. **Select Theme**: Choose from available options
3. **Click Activate**: Theme applies immediately
4. **Verify**: Check customer website for theme changes

### Creating Custom Themes

1. **Navigate**: Festival Themes → Create Theme
2. **Theme Details**:
   - Theme Name: Internal identifier
   - Display Name: User-facing name
   - Description: Theme purpose

3. **Color Configuration**:
   - Primary Color: Main brand color
   - Secondary Color: Supporting color
   - Accent Color: Highlights and buttons
   - Background Color: Base background

4. **Preview**: Colors show immediately in admin
5. **Activate**: Apply to customer website

## Banner Management

### Creating Promotional Banners

1. **Navigate**: Banners → Add Banner
2. **Banner Details**:
   - Title: Banner headline
   - Description: Supporting text
   - Image URL: Banner graphic
   - Link URL: Click destination (optional)

3. **Banner Types**:
   - **Hero**: Main homepage banner
   - **Offer**: Promotional banners
   - **Category**: Category-specific promotions

4. **Scheduling**:
   - Start Date: Banner activation
   - End Date: Automatic deactivation
   - Active Status: Manual control

### Banner Best Practices

- **High-quality images**: Professional appearance
- **Clear messaging**: Concise, compelling text
- **Call-to-action**: Encourage customer action
- **Mobile-friendly**: Ensure mobile compatibility
- **Seasonal relevance**: Match current themes/festivals

## Review Management

### Customer Reviews

Monitor and manage customer feedback:
- **Pending Reviews**: Require approval
- **Published Reviews**: Live on website
- **Review Moderation**: Approve/reject system
- **Rating Display**: Automatic rating calculations

### Review Workflow

1. **Customer Submission**: Reviews submitted via product pages
2. **Admin Review**: Appears in pending reviews
3. **Moderation**: Approve or reject with reasons
4. **Publication**: Approved reviews show on website
5. **Management**: Edit or remove published reviews

## Reports and Analytics

### Sales Reports

Generate comprehensive business reports:
- **Date Range Selection**: Custom time periods
- **Sales Summary**: Revenue, bills, profit
- **Tax Reports**: CGST, SGST totals
- **Payment Status**: Paid vs. due amounts

### Key Metrics

Track important business indicators:
- **Daily/Weekly/Monthly Sales**
- **Product Performance**: Best sellers
- **Customer Analysis**: Top customers
- **Inventory Turnover**: Stock movement
- **Payment Collection**: Due vs. paid ratios

## Shop Settings

### Basic Information

Configure your shop details:
- **Shop Name**: Business name
- **Tagline**: Business description
- **Contact Information**: Address, phone, email
- **WhatsApp Number**: Customer communication

### Tax Configuration

Set up GST compliance:
- **CGST Rate**: Central GST percentage (default 9%)
- **SGST Rate**: State GST percentage (default 9%)
- **IGST Rate**: Inter-state GST percentage (default 18%)
- **GST Number**: Your business GST registration

### Business Details

- **Logo URL**: Business logo image
- **Operating Hours**: Business timings
- **Social Media**: Links to business profiles

## Best Practices

### Product Management
- **Consistent Naming**: Use clear, searchable product names
- **Complete Specifications**: Add all relevant technical details
- **Accurate Pricing**: Regular price updates
- **Stock Monitoring**: Set appropriate minimum stock levels

### Customer Service
- **Prompt Responses**: Quick WhatsApp replies
- **Accurate Information**: Correct product details
- **Professional Communication**: Business-appropriate language
- **Follow-up**: Post-purchase customer contact

### Inventory Control
- **Regular Audits**: Physical stock verification
- **Reorder Points**: Timely restocking
- **Supplier Relationships**: Reliable vendor network
- **Seasonal Planning**: Festival demand preparation

### Financial Management
- **Daily Reconciliation**: Match payments with bills
- **Due Follow-up**: Regular collection efforts
- **Tax Compliance**: Timely GST filings
- **Profit Analysis**: Regular margin review

## Troubleshooting

### Common Issues

#### Login Problems
- **Clear Browser Cache**: Remove stored data
- **Check Credentials**: Verify username/password
- **Session Timeout**: Re-login after inactivity

#### Product Upload Issues
- **Image URLs**: Verify image accessibility
- **Required Fields**: Complete all mandatory fields
- **Category Selection**: Ensure category exists

#### Billing Errors
- **Customer Information**: Verify contact details
- **Product Selection**: Confirm product availability
- **Tax Calculations**: Check GST rate settings

#### Theme Not Applying
- **Clear Cache**: Refresh browser cache
- **Check Activation**: Verify theme is active
- **Mobile Testing**: Test on different devices

### Getting Help

For technical support:
1. **Check Documentation**: Review setup and detail guides
2. **Error Messages**: Note specific error texts
3. **Browser Console**: Check for technical errors
4. **System Logs**: Review server logs if accessible

## Security Guidelines

### Password Security
- **Strong Passwords**: Use complex combinations
- **Regular Updates**: Change passwords periodically
- **Unique Credentials**: Don't reuse passwords
- **Secure Storage**: Never share login details

### Data Protection
- **Regular Backups**: Protect business data
- **Access Control**: Limit admin access
- **Customer Privacy**: Protect customer information
- **Session Management**: Logout when done

### Business Continuity
- **Backup Strategy**: Regular data backups
- **Update Procedures**: Keep system updated
- **Disaster Recovery**: Plan for emergencies
- **Staff Training**: Train multiple administrators

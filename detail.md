# Jay Electronics - Technical Implementation Details

## Architecture Overview

Jay Electronics is a full-stack e-commerce platform built with modern web technologies, specifically designed for Indian electronics businesses with festival-themed UI and GST-compliant billing.

## Technology Stack

### Frontend
- **React 18** with TypeScript for type safety
- **Wouter** for client-side routing
- **TanStack Query (React Query)** for server state management
- **Tailwind CSS** for styling with custom festival themes
- **Shadcn/UI** for component library
- **React Hook Form** with Zod validation
- **Framer Motion** for animations

### Backend
- **Express.js** with TypeScript
- **Passport.js** with local strategy for authentication
- **Express Session** for session management
- **Drizzle ORM** for database operations
- **Zod** for runtime validation

### Database
- **PostgreSQL** with connection pooling
- **Drizzle Kit** for migrations
- **Connect-PG-Simple** for session storage

## File Structure and Responsibilities

### Client-Side Files

#### Core Application Files
- `client/src/App.tsx` - Main application component with routing setup
- `client/src/main.tsx` - Application entry point
- `client/index.html` - HTML template with font imports

#### Pages
- `client/src/pages/home-page.tsx` - Customer homepage with festival themes
- `client/src/pages/products-page.tsx` - Product listing with filters
- `client/src/pages/product-details.tsx` - Individual product details with reviews
- `client/src/pages/auth-page.tsx` - Admin login/registration with two-column layout
- `client/src/pages/admin-dashboard.tsx` - Admin panel main dashboard
- `client/src/pages/not-found.tsx` - 404 error page

#### Layout Components
- `client/src/components/layout/header.tsx` - Site header with navigation and search
- `client/src/components/layout/footer.tsx` - Site footer with contact information

#### Product Components
- `client/src/components/product/product-card.tsx` - Reusable product display card

#### Admin Components
- `client/src/components/admin/admin-sidebar.tsx` - Admin panel navigation
- `client/src/components/admin/product-management.tsx` - Product CRUD operations
- `client/src/components/admin/billing-system.tsx` - Invoice creation and management
- `client/src/components/admin/inventory-management.tsx` - Stock tracking and adjustments
- `client/src/components/admin/theme-manager.tsx` - Festival theme configuration

#### Utility Files
- `client/src/lib/whatsapp.ts` - WhatsApp integration utilities
- `client/src/lib/queryClient.ts` - TanStack Query configuration
- `client/src/lib/utils.ts` - Common utility functions
- `client/src/lib/protected-route.tsx` - Authentication route wrapper

#### Theming
- `client/src/components/theme/theme-provider.tsx` - Theme context and management
- `client/src/index.css` - Global styles with festival theme variables
- `tailwind.config.ts` - Tailwind configuration with custom colors

#### Hooks
- `client/src/hooks/use-auth.tsx` - Authentication state management
- `client/src/hooks/use-toast.ts` - Toast notification system
- `client/src/hooks/use-mobile.tsx` - Mobile device detection

### Server-Side Files

#### Core Server Files
- `server/index.ts` - Express server setup and middleware
- `server/routes.ts` - API route definitions and handlers
- `server/vite.ts` - Vite development server integration

#### Database Layer
- `server/db.ts` - Database connection and Drizzle setup
- `server/storage.ts` - Data access layer with CRUD operations
- `shared/schema.ts` - Database schema definitions and types

#### Authentication
- `server/auth.ts` - Passport.js authentication setup
- Session management with PostgreSQL storage

#### Configuration Files
- `drizzle.config.ts` - Drizzle ORM configuration
- `package.json` - Dependencies and scripts
- `tsconfig.json` - TypeScript configuration
- `vite.config.ts` - Vite build configuration
- `postcss.config.js` - PostCSS configuration

## Database Schema Details

### Core Tables

#### Users Table
```sql
users (
  id: UUID PRIMARY KEY,
  username: TEXT UNIQUE NOT NULL,
  password: TEXT NOT NULL (hashed),
  role: TEXT DEFAULT 'admin',
  name: TEXT NOT NULL,
  email: TEXT,
  phone: TEXT,
  is_active: BOOLEAN DEFAULT true,
  created_at: TIMESTAMP DEFAULT NOW()
)

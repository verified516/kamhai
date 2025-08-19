# Jay Electronics E-Commerce Platform

## Overview

Jay Electronics is a comprehensive e-commerce platform designed specifically for Indian electronics businesses, particularly those specializing in power solutions like inverters, batteries, and solar panels. The platform features a customer-facing website with festival-themed UI and a full-featured admin panel for managing products, customers, billing with GST compliance, and inventory management.

The system is built as a full-stack TypeScript application with a React frontend and Express.js backend, designed to handle real-world business operations including WhatsApp integration for customer communication, dynamic festival theming, and comprehensive product management with specifications and variants.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **React 18** with TypeScript for type safety and modern development
- **Wouter** for lightweight client-side routing instead of React Router
- **TanStack Query (React Query)** for server state management and caching
- **Tailwind CSS** with custom festival theme system for dynamic styling
- **Shadcn/UI** component library for consistent, accessible UI components
- **React Hook Form** with Zod validation for robust form handling

The frontend follows a page-based structure with shared layout components and implements protected routes for admin functionality. The theme system allows dynamic switching between festival themes (Diwali, Dussehra, Holi) with custom color schemes.

### Backend Architecture
- **Express.js** with TypeScript for type-safe server development
- **Passport.js** with local strategy for session-based authentication
- **Express Session** for maintaining user sessions across requests
- **Drizzle ORM** for type-safe database operations and migrations
- **Zod** for runtime input validation and schema enforcement

The API follows RESTful conventions with separate routes for public customer endpoints and protected admin endpoints. Authentication middleware protects admin routes.

### Database Design
- **PostgreSQL** as the primary database with connection pooling
- **Drizzle Kit** for database migrations and schema management
- **Connect-PG-Simple** for PostgreSQL-backed session storage

The schema includes comprehensive tables for products, categories, customers, bills, reviews, banners, festival themes, shop settings, and stock transactions. Products support dynamic specifications, variants, and multiple images.

### Authentication & Authorization
- Session-based authentication using Passport.js local strategy
- Password hashing using Node.js crypto scrypt for security
- Role-based access control with admin, staff, and accountant roles
- Protected route middleware for admin panel access

### External Integrations
- **WhatsApp Business API** integration for customer communication and order notifications
- **Google Maps** integration for shop location display
- **Font Awesome** icons for consistent iconography
- **Google Fonts** (Inter, Poppins) for typography

The WhatsApp integration allows customers to initiate conversations with pre-filled product information and enables automatic bill sharing with formatted messages.

## External Dependencies

### Core Framework Dependencies
- **@neondatabase/serverless** - Neon PostgreSQL serverless database client
- **drizzle-orm** - TypeScript-first ORM for database operations
- **express** - Node.js web application framework
- **react** - Frontend UI library
- **typescript** - Type safety across the entire codebase

### UI and Styling
- **@radix-ui/* packages** - Headless UI primitives for accessibility
- **tailwindcss** - Utility-first CSS framework
- **class-variance-authority** - Variant-based component styling
- **framer-motion** - Animation library for smooth transitions

### State Management and Data Fetching
- **@tanstack/react-query** - Server state management and caching
- **react-hook-form** - Performant form library
- **@hookform/resolvers** - Form validation resolvers

### Authentication and Security
- **passport** - Authentication middleware
- **passport-local** - Username/password authentication strategy
- **express-session** - Session middleware
- **connect-pg-simple** - PostgreSQL session store

### Development and Build Tools
- **vite** - Fast build tool and development server
- **tsx** - TypeScript execution environment
- **esbuild** - JavaScript bundler for production builds
- **drizzle-kit** - Database migration toolkit

The application is designed to be deployed on platforms that support Node.js with PostgreSQL databases, with environment variables for database connection and session management.
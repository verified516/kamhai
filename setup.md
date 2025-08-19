# Jay Electronics E-Commerce Platform - Setup Guide

## Overview

This is a complete e-commerce solution for Jay Electronics, featuring a customer-facing website and comprehensive admin panel for managing products, customers, billing, and inventory with Indian festival themes and WhatsApp integration.

## Prerequisites

- Node.js (v18 or higher)
- PostgreSQL database
- npm or yarn package manager

## Environment Setup

### 1. Database Configuration

Create a PostgreSQL database and obtain the connection URL. Set the following environment variables:

```bash
DATABASE_URL=postgresql://username:password@host:port/database_name
PGHOST=your_host
PGPORT=5432
PGDATABASE=your_database
PGUSER=your_username
PGPASSWORD=your_password

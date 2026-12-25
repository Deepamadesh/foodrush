# FoodRush

**Cravings Delivered. Happiness Unlocked.**

FoodRush is a modern, responsive multi-portal food ordering and delivery ecosystem built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Router, Recharts, Node.js/Express, and Supabase PostgreSQL.

## Live Demo

- **Public Platform (Vercel):** [https://foodrush-screenshot-studio-main.vercel.app](https://foodrush-screenshot-studio-main.vercel.app)
- **Standalone Admin Console (Vercel):** [https://foodrush-admin.vercel.app](https://foodrush-admin.vercel.app)
- **Repository:** [https://github.com/Deepamadesh/foodrush](https://github.com/Deepamadesh/foodrush)

## Portals & Routes

- **Public:** `/` (Landing), `/explore` (Dish Discovery & Filters), `/restaurants` (Directory), `/offers` (Coupons), `/community`, `/login`, `/register`
- **Customer Portal:** `/customer` (Dashboard, Smart Recommendations, Orders, Favorites, Smart Meal Planner, Group Ordering, Food Comparison, Sustainability Dashboard, RushPoints Rewards, Profile & Addresses)
- **Restaurant Owner Portal:** `/restaurant-panel` (Orders Workflow, Menu CRUD with Image Preview, Inventory & Low-Stock Alerts, Analytics Charts, Offers, Reviews, Settings & Staff)
- **Delivery Partner Portal:** `/delivery` (Online/Offline Toggle, Incoming Requests, 7-Step Live Delivery Workflow, History, Earnings Dashboard, Profile)
- **Super Admin Portal (Separate Access):** `/admin-login` → `/admin` (Users, Restaurant Approvals, Delivery Fleet, Orders, Complaints, Coupons, Platform Analytics, Audit Logs)
- **Extra Features:** Floating **RushBot** food assistant, Smart Cart with GST/delivery/coupon calculations, and simulated live SVG route tracking map

## Project Structure

```text
foodrush/
  src/            # React + TypeScript frontend (Tailwind CSS, shadcn/ui, Recharts, TanStack Router)
    components/   # Shared header, footer, cart drawer, RushBot, tracking map, status badges, UI primitives
    context/      # Persistent LocalStorage store connecting all 4 portals
    data/         # Realistic Indian restaurant, dish, order, rider, coupon & analytics mock data
    routes/       # All public and portal routes
    services/     # Typed REST API client (api.ts) & Supabase Realtime helpers (realtime.ts)
    types/        # Strict TypeScript interfaces
  backend/        # Node.js + Express + TypeScript REST API (/api/*)
  admin/          # Standalone Super Admin web app (deployed separately on Vercel)
  supabase/       # Complete PostgreSQL migration, RLS policies, atomic RPCs, storage buckets, seed & admin SQL
  docs/           # API Documentation, Database Schema & Setup Guide
  public/         # Custom FoodRush SVG favicon & static assets
```

## Quick Start

### Frontend
```sh
npm install
npm run dev
```
Open `http://localhost:5173`.

### Backend API
```sh
cd backend
cp .env.example .env
# Add SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```
Health check: `http://localhost:5000/api/health`.

### Database Setup (Supabase)
Run the following in your Supabase **SQL Editor**:
1. `supabase/migrations/20261225000000_foodrush_complete_schema.sql`
2. `supabase/seed.sql`

### Setting Super Admin Access
Public registration never creates `super_admin` accounts. After registering your admin email normally, update the email in `supabase/promote_admin.sql` and run it in the Supabase SQL Editor.

For the frontend demo mode, use **`/admin-login`** with `admin@foodrush.in`.

## Documentation
- [API Documentation](docs/API_DOCUMENTATION.md)
- [Database Schema](docs/DATABASE_SCHEMA.md)
- [Setup Guide](docs/SETUP_GUIDE.md)

## Security Notes
- Never commit `.env` or `backend/.env` files.
- Keep `SUPABASE_SERVICE_ROLE_KEY` strictly on the backend server.
- Cart totals, coupon discounts, and user roles are validated server-side.

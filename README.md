# FoodRush

**Cravings Delivered. Happiness Unlocked.**

FoodRush is a modern, responsive multi-portal food ordering and delivery platform built with React, TypeScript, Vite, Tailwind CSS, shadcn/ui, TanStack Router, Node.js/Express, and Supabase PostgreSQL.

## Portals & Routes

- **Public:** `/` (Landing), `/explore` (Dish Discovery), `/restaurants` (Directory), `/offers` (Coupons), `/community`, `/login`, `/register`
- **Customer Portal:** `/customer` (Dashboard, Recommendations, Orders, Favorites, Smart Meal Planner, Group Ordering, Food Comparison, Sustainability Dashboard, RushPoints Rewards, Profile & Addresses)
- **Restaurant Owner Portal:** `/restaurant-panel` (Orders, Menu CRUD, Inventory, Analytics, Offers, Reviews, Settings & Staff)
- **Delivery Partner Portal:** `/delivery` (Online/Offline Toggle, Incoming Requests, 7-Step Live Workflow, History, Earnings, Profile)
- **Super Admin Portal (Separate Access):** `/admin-login` → `/admin` (Users, Restaurant Approvals, Fleet, Orders, Complaints, Coupons, Platform Analytics, Audit Logs)

## Architecture

- `src/` — React + TypeScript frontend (Tailwind CSS, shadcn/ui, Recharts, TanStack Router, LocalStorage demo store + typed REST & Realtime clients in `src/services/`)
- `backend/` — Node.js + Express + TypeScript REST API (`/api/*`) with Zod validation, JWT + DB-backed RBAC, rate limiting, server-side checkout totals, and Razorpay-ready webhook verification
- `supabase/` — Complete PostgreSQL schema migration (`20261225000000_foodrush_complete_schema.sql`), RLS policies, atomic delivery assignment RPC, storage buckets, `seed.sql`, and `promote_admin.sql`
- `docs/` — [API Documentation](docs/API_DOCUMENTATION.md), [Database Schema](docs/DATABASE_SCHEMA.md), and [Setup Guide](docs/SETUP_GUIDE.md)

## Quick Start

### Frontend
```sh
npm install
npm run dev
```

### Backend API
```sh
cd backend
cp .env.example .env
# Add SUPABASE_URL, SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY
npm install
npm run dev
```

Health check: `http://localhost:5000/api/health`

### Set Super Admin in Supabase
Public signup never creates `super_admin` accounts. After registering your admin email normally, run `supabase/promote_admin.sql` in the Supabase SQL Editor.

## Security Notes
- Never commit `.env` or `backend/.env` files.
- Keep `SUPABASE_SERVICE_ROLE_KEY` strictly on the backend.
- Prices, coupons, and role permissions are validated server-side.

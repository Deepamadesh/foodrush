# FoodRush Full-Stack Setup Guide

## 1. Apply Supabase Database Schema
1. Create a project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in Supabase and run:
   - `supabase/migrations/20261225000000_foodrush_complete_schema.sql`
   - `supabase/seed.sql`
3. Verify the 5 storage buckets were created under **Storage**.

## 2. Configure & Run Backend API
```powershell
cd backend
copy .env.example .env
# Fill in SUPABASE_URL, SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY
npm.cmd install
npm.cmd run dev
```
Health check: `http://localhost:5000/api/health`

## 3. Configure Frontend Env
Add to root `.env`:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_anon_key
VITE_API_BASE_URL=http://localhost:5000/api
```

## 4. Run Frontend
```powershell
npm.cmd run dev
```

## 5. Optional: Razorpay Test Mode
Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` in `backend/.env` to enable live test-mode payment signatures and webhook verification. Do **not** expose secret keys to the frontend.

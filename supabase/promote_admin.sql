-- =============================================================================
-- Promote an existing registered user to Super Admin in Supabase
-- 1. Register the user normally first so they exist in auth.users & public.users.
-- 2. Replace the email below and run this script in Supabase SQL Editor.
-- =============================================================================

UPDATE public.users
SET role = 'super_admin',
    account_status = 'active',
    updated_at = NOW()
WHERE lower(email) = lower('admin@foodrush.in');

-- Verify the updated admin account:
SELECT id, full_name, email, role, account_status
FROM public.users
WHERE role = 'super_admin';

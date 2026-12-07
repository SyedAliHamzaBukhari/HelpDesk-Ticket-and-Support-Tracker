-- ---------------------------------------------------------------------------
-- 003 — promote the demo users created in the Supabase dashboard
-- ---------------------------------------------------------------------------
-- Create the three accounts first (Authentication → Users → Add user), with
-- "Auto Confirm User" enabled, then run this to give them their roles.
--
--   customer@demo.test  → stays `customer` (the trigger default)
--   agent@demo.test     → `agent`
--   admin@demo.test     → `admin`
--
-- Replace the addresses with your own if you used different ones.
-- ---------------------------------------------------------------------------

update public.profiles
   set role = 'agent', updated_at = now()
 where email = 'agent@demo.test';

update public.profiles
   set role = 'admin', updated_at = now()
 where email = 'admin@demo.test';

-- Verify:
select id, email, role from public.profiles order by role;

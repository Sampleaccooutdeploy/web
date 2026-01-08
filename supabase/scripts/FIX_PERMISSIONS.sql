-- 🛠️ FIX PERMISSIONS SCRIPT
-- Run this in the Supabase SQL Editor

-- 1. Check who you are currently logged in as (Optional debug)
-- select auth.uid();

-- 2. INSERT ALL EXISTING USERS AS ADMINS
-- This effectively makes every signed-up user an Admin. 
-- Useful for development to bypass the "I created a user but forgot to add to admins table" loop.
insert into public.admins (id, email, full_name)
select id, email, raw_user_meta_data->>'full_name'
from auth.users
on conflict (id) do nothing;

-- 3. Verify Admin Status
select * from public.admins;

-- 4. (Emergency Fallback Only) Disable RLS on colleges temporarily if the above doesn't work
-- alter table colleges disable row level security;

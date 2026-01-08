-- 🛠️ FIX RLS POLICIES SCRIPT
-- Run this in the Supabase SQL Editor to resolve the "violation" errors and address security warnings.

-- 1. CLEANUP OLD POLICIES (Make script idempotent)
drop policy if exists "Admins can manage colleges" on colleges;
drop policy if exists "Public can view colleges" on colleges;
drop policy if exists "Admins can insert colleges" on colleges;
drop policy if exists "Admins can update colleges" on colleges;
drop policy if exists "Admins can delete colleges" on colleges;

drop policy if exists "Admins can manage departments" on departments;
drop policy if exists "Public can view departments" on departments;
drop policy if exists "Admins can insert departments" on departments;
drop policy if exists "Admins can update departments" on departments;
drop policy if exists "Admins can delete departments" on departments;

-- 2. CREATE BETTER POLICIES FOR COLLEGES

-- Allow Public Read Access (so visitors can verify organizations if needed, or just for general UI availability)
create policy "Public can view colleges" 
on colleges for select 
using (true);

-- Allow Admins Full Access (Insert/Update/Delete) with Strict Checks
create policy "Admins can insert colleges" 
on colleges for insert 
with check (exists (select 1 from admins where id = auth.uid()));

create policy "Admins can update colleges" 
on colleges for update 
using (exists (select 1 from admins where id = auth.uid()))
with check (exists (select 1 from admins where id = auth.uid()));

create policy "Admins can delete colleges" 
on colleges for delete 
using (exists (select 1 from admins where id = auth.uid()));


-- 3. CREATE BETTER POLICIES FOR DEPARTMENTS

-- Allow Public Read Access
create policy "Public can view departments" 
on departments for select 
using (true);

-- Allow Admins Full Access
create policy "Admins can insert departments" 
on departments for insert 
with check (exists (select 1 from admins where id = auth.uid()));

create policy "Admins can update departments" 
on departments for update 
using (exists (select 1 from admins where id = auth.uid()))
with check (exists (select 1 from admins where id = auth.uid()));

create policy "Admins can delete departments" 
on departments for delete 
using (exists (select 1 from admins where id = auth.uid()));

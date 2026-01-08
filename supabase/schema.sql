-- Drop existing tables if they exist to start fresh
drop table if exists audit_logs;
drop table if exists departments;
drop table if exists visitor_entries;
drop table if exists colleges;
drop table if exists admins;

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- 1. Admins Table (Simple role mapping)
create table admins (
  id uuid references auth.users not null primary key,
  email text not null,
  full_name text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 2. Colleges Table
create table colleges (
  id uuid default uuid_generate_v4() primary key,
  name text not null unique,
  location text,
  email text not null, -- Official communication email
  website text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. Departments Table (Linked to Colleges)
create table departments (
  id uuid default uuid_generate_v4() primary key,
  college_id uuid references colleges(id) on delete cascade not null,
  name text not null, -- e.g., "Computer Science", "Registrar"
  contact_person text,
  email text not null, -- Department specific email for leads
  phone text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. Visitor Entries Table (Public submissions)
create table visitor_entries (
  id uuid default uuid_generate_v4() primary key,
  visitor_name text not null,
  visitor_email text not null,
  visitor_phone text not null,
  purpose text not null,
  organization text, -- Where the visitor is from
  status text check (status in ('pending', 'forwarded', 'rejected', 'completed')) default 'pending',
  admin_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. Audit Logs Table (Immutable record of all actions)
create table audit_logs (
  id uuid default uuid_generate_v4() primary key,
  timestamp timestamp with time zone default timezone('utc'::text, now()) not null,
  
  -- Who performed the action (Admin)
  admin_id uuid references auth.users(id),
  
  -- Context
  visitor_entry_id uuid references visitor_entries(id),
  action_type text not null check (action_type in ('create_college', 'create_department', 'forward_lead', 'reject_lead', 'login')),
  
  -- Details of the action (JSONB for flexibility)
  details jsonb default '{}'::jsonb,
  
  -- Email Tracking (Specific to forwarding actions)
  college_name text,
  department_name text,
  recipient_email text,
  email_status text check (email_status in ('sent', 'failed')) -- Fixed typo here
);

-- Row Level Security (RLS) Configuration

-- Enable RLS on all tables
alter table admins enable row level security;
alter table colleges enable row level security;
alter table departments enable row level security;
alter table visitor_entries enable row level security;
alter table audit_logs enable row level security;

-- Policies

-- Admins: Viewable by self, editable by self (or super admin in future)
create policy "Admins can view own profile" on admins for select using (auth.uid() = id);

-- Colleges: Public read (for visitors? maybe), Admin write
create policy "Admins can manage colleges" on colleges for all using (exists (select 1 from admins where id = auth.uid()));

-- Departments: Admin manage
create policy "Admins can manage departments" on departments for all using (exists (select 1 from admins where id = auth.uid()));

-- Visitor Entries: Public Insert (Anon), Admin Manage
create policy "Public can submit entries" on visitor_entries for insert with check (true);
create policy "Admins can view and update entries" on visitor_entries for all using (exists (select 1 from admins where id = auth.uid()));

-- Audit Logs: Admin Read Only (Immutable)
create policy "Admins can view audit logs" on audit_logs for select using (exists (select 1 from admins where id = auth.uid()));
-- No update/delete policy for audit_logs ensures immutabilitye row level security;
create policy "Admins view logs" on audit_logs for select using (exists (select 1 from admins where id = auth.uid()));
-- NO UPDATE/DELETE POLICY for audit_logs (Immutable)

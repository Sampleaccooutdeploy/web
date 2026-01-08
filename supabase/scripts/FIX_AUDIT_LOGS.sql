-- 1. Enable RLS (Ensure it is on)
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;

-- 2. Drop existing generic policies if they exist to avoid conflicts
DROP POLICY IF EXISTS "Enable insert for authenticated users" ON public.audit_logs;
DROP POLICY IF EXISTS "Enable read access for authenticated users" ON public.audit_logs;
DROP POLICY IF EXISTS "Allow individual insert" ON public.audit_logs;
DROP POLICY IF EXISTS "Allow individual select" ON public.audit_logs;

-- 3. Create INSERT Policy
-- Allows any logged-in user (admin) to create an audit log entry.
-- This fixes the "42501" error by explicitly granting permission.
CREATE POLICY "Enable insert for authenticated users" 
ON public.audit_logs 
FOR INSERT 
TO authenticated 
WITH CHECK (true);

-- 4. Create SELECT Policy
-- Allows logged-in users to view the logs.
CREATE POLICY "Enable read access for authenticated users" 
ON public.audit_logs 
FOR SELECT 
TO authenticated 
USING (true);

-- 5. Optional: Grant strict permissions to matching roles if needed.
-- But the above 'authenticated' role is standard for Supabase apps where 'admin' logic is application-level or profile-based.

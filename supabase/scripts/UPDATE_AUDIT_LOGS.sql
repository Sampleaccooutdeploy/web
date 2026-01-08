-- 🛠️ UPDATE AUDIT LOGS POLICY
-- Allow Admins to DELETE audit logs

-- 1. Drop existing policy if it exists (although we only had 'view' policies before)
drop policy if exists "Admins can delete audit logs" on audit_logs;

-- 2. Create Delete Policy
create policy "Admins can delete audit logs" 
on audit_logs for delete 
using (exists (select 1 from admins where id = auth.uid()));

-- 3. Ensure Realtime is enabled for audit_logs
alter publication supabase_realtime add table audit_logs;

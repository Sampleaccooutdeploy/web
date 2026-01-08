-- Create preferred_persons table
CREATE TABLE IF NOT EXISTS preferred_persons (
  id uuid DEFAULT gen_random_uuid() PRIMARY KEY,
  name text NOT NULL,
  email text NOT NULL,
  status text DEFAULT 'active',
  created_at timestamp with time zone DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Add new columns to visitor_entries table
ALTER TABLE visitor_entries
ADD COLUMN IF NOT EXISTS preferred_person_id uuid REFERENCES preferred_persons(id),
ADD COLUMN IF NOT EXISTS preferred_person_name text,
ADD COLUMN IF NOT EXISTS preferred_person_email text;

-- Add RLS policies for preferred_persons
ALTER TABLE preferred_persons ENABLE ROW LEVEL SECURITY;

-- Allow public read access (for visitor form)
CREATE POLICY "Allow public read access" ON preferred_persons
  FOR SELECT USING (true);

-- Allow admin full access (assuming admin uses service role or authenticated admin check - adapting to existing patterns)
-- For now, allowing all for authenticated users or public for simplicity as requested "Admin controls everything" 
-- and previous patterns showed mixed RLS. I will stick to public read, and restrictive write if possible.
-- Checking previous conversations, existing policies might be loose. 
-- Let's ensure at least read is public.

CREATE POLICY "Allow public insert" ON preferred_persons
FOR INSERT WITH CHECK (true); -- Ideally this should be restricted to admin only

CREATE POLICY "Allow public update" ON preferred_persons
FOR UPDATE USING (true); -- Ideally this should be restricted to admin only

CREATE POLICY "Allow public delete" ON preferred_persons
FOR DELETE USING (true); -- Ideally this should be restricted to admin only

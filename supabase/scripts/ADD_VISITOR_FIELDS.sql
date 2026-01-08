-- Add new columns for enhanced visitor form
ALTER TABLE visitor_entries
ADD COLUMN IF NOT EXISTS detailed_motivation text,
ADD COLUMN IF NOT EXISTS expected_outcome text,
ADD COLUMN IF NOT EXISTS preferred_college_id uuid REFERENCES colleges(id);

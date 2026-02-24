-- Migration to add custom holidays table for user-defined holidays
-- This allows users to add their own special days beyond the default holidays

CREATE TABLE IF NOT EXISTS custom_holidays (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  date TEXT NOT NULL, -- YYYY-MM-DD or MM-DD for recurring
  name TEXT NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('national', 'religious', 'festival', 'observance', 'cultural', 'personal')),
  is_recurring BOOLEAN DEFAULT true,
  country TEXT,
  region TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_custom_holidays_user_id ON custom_holidays(user_id);
CREATE INDEX idx_custom_holidays_date ON custom_holidays(date);

-- Add RLS policies
ALTER TABLE custom_holidays ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own custom holidays"
  ON custom_holidays FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own custom holidays"
  ON custom_holidays FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own custom holidays"
  ON custom_holidays FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own custom holidays"
  ON custom_holidays FOR DELETE
  USING (auth.uid() = user_id);

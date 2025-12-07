-- Update users table to match the required schema
-- This migration adds missing columns and updates the structure

-- Add missing columns if they don't exist
DO $$ 
BEGIN
  -- Add name column if it doesn't exist (rename from full_name if needed)
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'name') THEN
    ALTER TABLE public.users ADD COLUMN name VARCHAR(255);
    -- Copy data from full_name if it exists
    UPDATE public.users SET name = full_name WHERE name IS NULL AND full_name IS NOT NULL;
  END IF;

  -- Add timezone column
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'timezone') THEN
    ALTER TABLE public.users ADD COLUMN timezone VARCHAR(50) DEFAULT 'UTC';
  END IF;

  -- Add locale column
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'locale') THEN
    ALTER TABLE public.users ADD COLUMN locale VARCHAR(10) DEFAULT 'en-US';
  END IF;

  -- Add profile_preferences column
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'profile_preferences') THEN
    ALTER TABLE public.users ADD COLUMN profile_preferences JSONB DEFAULT '{}'::jsonb;
  END IF;

  -- Add saved_people column
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'saved_people') THEN
    ALTER TABLE public.users ADD COLUMN saved_people JSONB DEFAULT '[]'::jsonb;
  END IF;

  -- Add favorite_vendors column
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'favorite_vendors') THEN
    ALTER TABLE public.users ADD COLUMN favorite_vendors UUID[] DEFAULT '{}'::uuid[];
  END IF;

  -- Add onboarding_completed column
  IF NOT EXISTS (SELECT 1 FROM information_schema.columns 
                 WHERE table_schema = 'public' 
                 AND table_name = 'users' 
                 AND column_name = 'onboarding_completed') THEN
    ALTER TABLE public.users ADD COLUMN onboarding_completed BOOLEAN DEFAULT FALSE;
  END IF;

  -- Update email column to VARCHAR(255) if it's TEXT
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'users' 
             AND column_name = 'email'
             AND data_type = 'text') THEN
    ALTER TABLE public.users ALTER COLUMN email TYPE VARCHAR(255);
  END IF;

  -- Update phone column to VARCHAR(20) if it exists as TEXT
  IF EXISTS (SELECT 1 FROM information_schema.columns 
             WHERE table_schema = 'public' 
             AND table_name = 'users' 
             AND column_name = 'phone'
             AND data_type = 'text') THEN
    ALTER TABLE public.users ALTER COLUMN phone TYPE VARCHAR(20);
  END IF;
END $$;

-- Create indexes if they don't exist
CREATE INDEX IF NOT EXISTS idx_users_preferences ON public.users USING gin (profile_preferences);
CREATE INDEX IF NOT EXISTS idx_users_favorite_vendors ON public.users USING gin (favorite_vendors);
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users USING btree (email);

-- Update the trigger function to handle new columns
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (
    id, 
    email, 
    name,
    phone,
    timezone,
    locale,
    profile_preferences,
    saved_people,
    favorite_vendors,
    onboarding_completed,
    created_at, 
    updated_at
  )
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'name', NEW.email),
    NEW.raw_user_meta_data->>'phone',
    COALESCE(NEW.raw_user_meta_data->>'timezone', 'UTC'),
    COALESCE(NEW.raw_user_meta_data->>'locale', 'en-US'),
    COALESCE(NEW.raw_user_meta_data->'profile_preferences', '{}'::jsonb),
    COALESCE(NEW.raw_user_meta_data->'saved_people', '[]'::jsonb),
    '{}'::uuid[],
    FALSE,
    NOW(),
    NOW()
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;


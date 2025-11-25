-- Add user preferences columns to users table
ALTER TABLE public.users
ADD COLUMN IF NOT EXISTS timezone TEXT DEFAULT 'America/New_York',
ADD COLUMN IF NOT EXISTS locale TEXT DEFAULT 'en-US',
ADD COLUMN IF NOT EXISTS profile_preferences JSONB DEFAULT '{
  "ai_assistance_level": "medium",
  "notification_preferences": {
    "email": true,
    "push": true,
    "sms": false
  },
  "event_preferences": {
    "preferred_event_types": [],
    "budget_range": {
      "min": 0,
      "max": 10000
    },
    "preferred_locations": [],
    "typical_guest_count": 50
  },
  "vendor_preferences": {
    "preferred_categories": [],
    "price_range_preference": "medium"
  }
}'::jsonb,
ADD COLUMN IF NOT EXISTS saved_people JSONB DEFAULT '[]'::jsonb,
ADD COLUMN IF NOT EXISTS favorite_vendors UUID[] DEFAULT ARRAY[]::UUID[],
ADD COLUMN IF NOT EXISTS onboarding_completed BOOLEAN DEFAULT FALSE;

-- Create index for faster preference queries
CREATE INDEX IF NOT EXISTS idx_users_preferences ON public.users USING GIN (profile_preferences);
CREATE INDEX IF NOT EXISTS idx_users_favorite_vendors ON public.users USING GIN (favorite_vendors);

-- Create user_activity table for AI learning
CREATE TABLE IF NOT EXISTS public.user_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL CHECK (activity_type IN ('event_created', 'vendor_viewed', 'vendor_favorited', 'search_performed', 'budget_set', 'preference_updated')),
  activity_data JSONB NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for activity queries
CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON public.user_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_type ON public.user_activity(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_created_at ON public.user_activity(created_at DESC);

-- Function to update user preferences based on activity
CREATE OR REPLACE FUNCTION update_user_preferences_from_activity()
RETURNS TRIGGER AS $$
BEGIN
  -- Update preferred event types when user creates events
  IF NEW.activity_type = 'event_created' THEN
    UPDATE public.users
    SET profile_preferences = jsonb_set(
      profile_preferences,
      '{event_preferences,preferred_event_types}',
      (
        SELECT jsonb_agg(DISTINCT elem)
        FROM (
          SELECT jsonb_array_elements_text(profile_preferences->'event_preferences'->'preferred_event_types') AS elem
          UNION
          SELECT NEW.activity_data->>'occasion_type' AS elem
        ) AS combined
      )
    )
    WHERE id = NEW.user_id;
  END IF;

  -- Update preferred vendor categories when user favorites vendors
  IF NEW.activity_type = 'vendor_favorited' THEN
    UPDATE public.users
    SET profile_preferences = jsonb_set(
      profile_preferences,
      '{vendor_preferences,preferred_categories}',
      (
        SELECT jsonb_agg(DISTINCT elem)
        FROM (
          SELECT jsonb_array_elements_text(profile_preferences->'vendor_preferences'->'preferred_categories') AS elem
          UNION
          SELECT NEW.activity_data->>'category' AS elem
        ) AS combined
      )
    )
    WHERE id = NEW.user_id;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic preference learning
CREATE TRIGGER trigger_update_preferences
AFTER INSERT ON public.user_activity
FOR EACH ROW
EXECUTE FUNCTION update_user_preferences_from_activity();

-- Add RLS policies for user_activity
ALTER TABLE public.user_activity ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their own activity"
  ON public.user_activity FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activity"
  ON public.user_activity FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Update existing users to have default preferences
UPDATE public.users
SET 
  onboarding_completed = TRUE,
  profile_preferences = COALESCE(profile_preferences, '{
    "ai_assistance_level": "medium",
    "notification_preferences": {
      "email": true,
      "push": true,
      "sms": false
    },
    "event_preferences": {
      "preferred_event_types": [],
      "budget_range": {
        "min": 0,
        "max": 10000
      },
      "preferred_locations": [],
      "typical_guest_count": 50
    },
    "vendor_preferences": {
      "preferred_categories": [],
      "price_range_preference": "medium"
    }
  }'::jsonb)
WHERE profile_preferences IS NULL;

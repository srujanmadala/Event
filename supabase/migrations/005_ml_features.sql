-- Migration for ML Features
-- Gift interactions tracking for collaborative filtering

-- Gift interactions table for collaborative filtering
CREATE TABLE IF NOT EXISTS gift_interactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  gift_id TEXT NOT NULL,
  interaction_type TEXT NOT NULL CHECK (interaction_type IN ('viewed', 'purchased', 'favorited', 'rated')),
  rating INTEGER CHECK (rating >= 1 AND rating <= 5),
  metadata JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gift_interactions_user_id ON gift_interactions(user_id);
CREATE INDEX IF NOT EXISTS idx_gift_interactions_gift_id ON gift_interactions(gift_id);
CREATE INDEX IF NOT EXISTS idx_gift_interactions_created_at ON gift_interactions(created_at);

-- User activity tracking for preference learning
CREATE TABLE IF NOT EXISTS user_activity (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  activity_type TEXT NOT NULL,
  activity_data JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_activity_user_id ON user_activity(user_id);
CREATE INDEX IF NOT EXISTS idx_user_activity_type ON user_activity(activity_type);
CREATE INDEX IF NOT EXISTS idx_user_activity_created_at ON user_activity(created_at);

-- Event recommendations cache
CREATE TABLE IF NOT EXISTS event_recommendations (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  occasion_type TEXT NOT NULL,
  recommendations JSONB NOT NULL,
  confidence_score DECIMAL(3, 2),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  expires_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_event_recommendations_user_id ON event_recommendations(user_id);
CREATE INDEX IF NOT EXISTS idx_event_recommendations_occasion ON event_recommendations(occasion_type);

-- Vendor rankings and scores
CREATE TABLE IF NOT EXISTS vendor_ml_scores (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  vendor_id UUID NOT NULL,
  user_id UUID,
  category TEXT NOT NULL,
  match_score DECIMAL(5, 2) NOT NULL,
  popularity_score DECIMAL(5, 2),
  sentiment_score DECIMAL(3, 2),
  price_alignment_score DECIMAL(3, 2),
  location_score DECIMAL(3, 2),
  calculated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_vendor_ml_scores_vendor_id ON vendor_ml_scores(vendor_id);
CREATE INDEX IF NOT EXISTS idx_vendor_ml_scores_user_id ON vendor_ml_scores(user_id);
CREATE INDEX IF NOT EXISTS idx_vendor_ml_scores_category ON vendor_ml_scores(category);

-- Budget predictions table
CREATE TABLE IF NOT EXISTS budget_predictions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL,
  guest_count INTEGER,
  predicted_total DECIMAL(10, 2) NOT NULL,
  category_allocations JSONB NOT NULL,
  confidence_level TEXT CHECK (confidence_level IN ('low', 'medium', 'high')),
  factors_considered JSONB DEFAULT '{}'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_budget_predictions_user_id ON budget_predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_budget_predictions_event_type ON budget_predictions(event_type);

-- Smart reminders optimization data
CREATE TABLE IF NOT EXISTS reminder_optimization (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  reminder_id UUID NOT NULL,
  optimal_time TIMESTAMP WITH TIME ZONE NOT NULL,
  priority_score INTEGER CHECK (priority_score >= 1 AND priority_score <= 10),
  user_behavior_pattern JSONB DEFAULT '{}'::jsonb,
  sent_at TIMESTAMP WITH TIME ZONE,
  user_response TEXT CHECK (user_response IN ('acted', 'dismissed', 'snoozed', 'ignored')),
  response_time INTERVAL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reminder_optimization_user_id ON reminder_optimization(user_id);
CREATE INDEX IF NOT EXISTS idx_reminder_optimization_reminder_id ON reminder_optimization(reminder_id);
CREATE INDEX IF NOT EXISTS idx_reminder_optimization_optimal_time ON reminder_optimization(optimal_time);

-- User preference clusters for ML grouping
CREATE TABLE IF NOT EXISTS user_preference_clusters (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  cluster_id INTEGER NOT NULL,
  cluster_name TEXT NOT NULL,
  characteristics JSONB NOT NULL,
  user_count INTEGER DEFAULT 0,
  centroid JSONB,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_user_preference_clusters_id ON user_preference_clusters(cluster_id);

-- User cluster assignments
CREATE TABLE IF NOT EXISTS user_cluster_assignments (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  cluster_id INTEGER NOT NULL,
  assignment_confidence DECIMAL(3, 2),
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, cluster_id)
);

CREATE INDEX IF NOT EXISTS idx_user_cluster_assignments_user_id ON user_cluster_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_cluster_assignments_cluster_id ON user_cluster_assignments(cluster_id);

-- Add RLS policies
ALTER TABLE gift_interactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_activity ENABLE ROW LEVEL SECURITY;
ALTER TABLE event_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE budget_predictions ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminder_optimization ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_cluster_assignments ENABLE ROW LEVEL SECURITY;

-- Policies for gift_interactions
CREATE POLICY "Users can view their own gift interactions"
  ON gift_interactions FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own gift interactions"
  ON gift_interactions FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policies for user_activity
CREATE POLICY "Users can view their own activity"
  ON user_activity FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own activity"
  ON user_activity FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- Policies for event_recommendations
CREATE POLICY "Users can view their own event recommendations"
  ON event_recommendations FOR SELECT
  USING (auth.uid() = user_id);

-- Policies for budget_predictions
CREATE POLICY "Users can view their own budget predictions"
  ON budget_predictions FOR SELECT
  USING (auth.uid() = user_id);

-- Policies for reminder_optimization
CREATE POLICY "Users can view their own reminder optimization data"
  ON reminder_optimization FOR SELECT
  USING (auth.uid() = user_id);

-- Policies for user_cluster_assignments
CREATE POLICY "Users can view their own cluster assignments"
  ON user_cluster_assignments FOR SELECT
  USING (auth.uid() = user_id);

-- Functions for ML analytics

-- Function to calculate user similarity for collaborative filtering
CREATE OR REPLACE FUNCTION calculate_user_similarity(user1_id UUID, user2_id UUID)
RETURNS DECIMAL(3, 2) AS $$
DECLARE
  common_interactions INTEGER;
  user1_total INTEGER;
  user2_total INTEGER;
  similarity DECIMAL(3, 2);
BEGIN
  -- Count common gift interactions
  SELECT COUNT(DISTINCT gi1.gift_id) INTO common_interactions
  FROM gift_interactions gi1
  JOIN gift_interactions gi2 ON gi1.gift_id = gi2.gift_id
  WHERE gi1.user_id = user1_id AND gi2.user_id = user2_id;
  
  -- Count total interactions for each user
  SELECT COUNT(DISTINCT gift_id) INTO user1_total
  FROM gift_interactions
  WHERE user_id = user1_id;
  
  SELECT COUNT(DISTINCT gift_id) INTO user2_total
  FROM gift_interactions
  WHERE user_id = user2_id;
  
  -- Calculate Jaccard similarity
  IF (user1_total + user2_total - common_interactions) > 0 THEN
    similarity := common_interactions::DECIMAL / (user1_total + user2_total - common_interactions);
  ELSE
    similarity := 0;
  END IF;
  
  RETURN similarity;
END;
$$ LANGUAGE plpgsql;

-- Function to get user's most interacted categories
CREATE OR REPLACE FUNCTION get_user_favorite_categories(target_user_id UUID, limit_count INTEGER DEFAULT 5)
RETURNS TABLE(category TEXT, interaction_count BIGINT) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    ua.activity_data->>'category' AS category,
    COUNT(*) AS interaction_count
  FROM user_activity ua
  WHERE ua.user_id = target_user_id
    AND ua.activity_type IN ('vendor_viewed', 'event_created')
    AND ua.activity_data->>'category' IS NOT NULL
  GROUP BY ua.activity_data->>'category'
  ORDER BY interaction_count DESC
  LIMIT limit_count;
END;
$$ LANGUAGE plpgsql;

COMMENT ON TABLE gift_interactions IS 'Tracks user interactions with gifts for collaborative filtering ML';
COMMENT ON TABLE user_activity IS 'General user activity tracking for preference learning';
COMMENT ON TABLE event_recommendations IS 'Cached AI-generated event recommendations';
COMMENT ON TABLE vendor_ml_scores IS 'ML-calculated vendor ranking scores';
COMMENT ON TABLE budget_predictions IS 'ML-predicted budget allocations';
COMMENT ON TABLE reminder_optimization IS 'Smart reminder timing optimization data';
COMMENT ON TABLE user_preference_clusters IS 'User clustering for preference grouping';
COMMENT ON TABLE user_cluster_assignments IS 'Assignment of users to preference clusters';

import { supabase } from '../../lib/supabase';

export interface UserActivity {
  userId: string;
  activityType: 'event_created' | 'vendor_viewed' | 'vendor_favorited' | 'search_performed' | 'budget_set' | 'preference_updated';
  activityData: any;
}

export const preferenceLearningService = {
  // Track user activity for AI learning
  async trackActivity(activity: UserActivity) {
    if (!supabase) return;

    try {
      await supabase.from('user_activity').insert({
        user_id: activity.userId,
        activity_type: activity.activityType,
        activity_data: activity.activityData,
      });
    } catch (error) {
      console.error('Error tracking activity:', error);
    }
  },

  // Get user preferences
  async getUserPreferences(userId: string) {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from('users')
        .select('profile_preferences')
        .eq('id', userId)
        .single();

      if (error) throw error;
      return data?.profile_preferences;
    } catch (error) {
      console.error('Error getting preferences:', error);
      return null;
    }
  },


  // Get AI recommendations based on user preferences and activity
  async getRecommendations(userId: string, type: 'vendors' | 'events' | 'budget') {
    if (!supabase) return [];

    try {
      const preferences = await this.getUserPreferences(userId);
      if (!preferences) return [];

      // Get recent activity
      const { data: activities } = await supabase
        .from('user_activity')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(50);

      // Analyze patterns and generate recommendations
      const recommendations = this.analyzeAndRecommend(preferences, activities || [], type);
      return recommendations;
    } catch (error) {
      console.error('Error getting recommendations:', error);
      return [];
    }
  },

  // Analyze user patterns and generate recommendations
  analyzeAndRecommend(preferences: any, activities: any[], type: string) {
    const recommendations: any[] = [];

    if (type === 'vendors') {
      // Recommend vendors based on preferred categories
      const preferredCategories = preferences?.vendor_preferences?.preferred_categories || [];
      const priceRange = preferences?.vendor_preferences?.price_range_preference || 'medium';
      
      recommendations.push({
        type: 'vendor_category',
        categories: preferredCategories,
        priceRange,
        reason: 'Based on your preferences',
      });
    }

    if (type === 'events') {
      // Recommend event types based on history
      const preferredTypes = preferences?.event_preferences?.preferred_event_types || [];
      const budgetRange = preferences?.event_preferences?.budget_range || { min: 0, max: 10000 };
      
      recommendations.push({
        type: 'event_type',
        eventTypes: preferredTypes,
        budgetRange,
        reason: 'Popular event types for you',
      });
    }

    if (type === 'budget') {
      // Recommend budget allocation based on past events
      const budgetRange = preferences?.event_preferences?.budget_range || { min: 0, max: 10000 };
      const guestCount = preferences?.event_preferences?.typical_guest_count || 50;
      
      recommendations.push({
        type: 'budget_allocation',
        suggestedBudget: budgetRange.max,
        perPerson: Math.round(budgetRange.max / guestCount),
        reason: 'Based on your typical events',
      });
    }

    return recommendations;
  },

  // Update preferences based on user behavior
  async updatePreferencesFromBehavior(userId: string) {
    // This is handled automatically by the database trigger
    // But we can add additional client-side logic here if needed
    console.log('Preferences will be updated automatically by database trigger');
  },
};

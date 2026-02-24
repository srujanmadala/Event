/**
 * User Preference Learning System
 * Uses clustering algorithms to identify user patterns and preferences
 * Adapts recommendations automatically based on learned behavior
 */

import { supabase } from '../../../lib/supabase';

export interface UserPreferenceProfile {
  userId: string;
  clusterId: number;
  clusterName: string;
  preferences: {
    budgetRange: { min: number; max: number };
    preferredVendorCategories: string[];
    preferredEventTypes: string[];
    stylePreferences: string[];
    priceRangePreference: 'budget' | 'mid-range' | 'premium';
  };
  behaviorPatterns: {
    avgEventBudget: number;
    avgPlanningTime: number; // days before event
    preferredBookingDay: string;
    decisionSpeed: 'fast' | 'moderate' | 'careful';
    researchDepth: 'minimal' | 'moderate' | 'thorough';
  };
  confidence: number; // 0-1
}

export interface UserCluster {
  id: number;
  name: string;
  description: string;
  characteristics: {
    avgBudget: number;
    commonEventTypes: string[];
    styleProfile: string;
    priceAwareness: 'high' | 'medium' | 'low';
  };
  userCount: number;
}

export class UserPreferenceLearningEngine {
  /**
   * Analyze user behavior and build preference profile
   */
  static async buildUserProfile(userId: string): Promise<UserPreferenceProfile> {
    try {
      if (!supabase) {
        return this.getDefaultProfile(userId);
      }

      // Fetch user activity history
      const { data: activities, error: activityError } = await supabase
        .from('user_activity')
        .select('*')
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(200);

      if (activityError || !activities || activities.length === 0) {
        return this.getDefaultProfile(userId);
      }

      // Analyze events created
      const eventData = await this.analyzeUserEvents(userId);
      
      // Analyze vendor interactions
      const vendorData = await this.analyzeVendorPreferences(userId, activities);
      
      // Analyze budget patterns
      const budgetData = await this.analyzeBudgetPatterns(userId, eventData);
      
      // Analyze decision-making patterns
      const behaviorData = this.analyzeBehaviorPatterns(activities);
      
      // Determine which cluster user belongs to
      const clusterAssignment = await this.assignToCluster(userId, {
        budgetData,
        vendorData,
        behaviorData,
      });
      
      // Calculate confidence based on data volume
      const confidence = Math.min(1, activities.length / 100);
      
      return {
        userId,
        clusterId: clusterAssignment.clusterId,
        clusterName: clusterAssignment.clusterName,
        preferences: {
          budgetRange: budgetData.range,
          preferredVendorCategories: vendorData.topCategories,
          preferredEventTypes: eventData.commonTypes,
          stylePreferences: vendorData.stylePreferences,
          priceRangePreference: budgetData.pricePreference,
        },
        behaviorPatterns: behaviorData,
        confidence,
      };
    } catch (error) {
      console.error('Error building user profile:', error);
      return this.getDefaultProfile(userId);
    }
  }

  /**
   * K-means clustering to group similar users
   */
  static async performUserClustering(
    allUserData: Array<{
      userId: string;
      avgBudget: number;
      eventTypes: string[];
      vendorPreferences: string[];
      bookingBehavior: any;
    }>,
    k: number = 5
  ): Promise<UserCluster[]> {
    // Simple implementation of K-means clustering
    
    // 1. Initialize cluster centroids randomly
    const centroids: number[][] = [];
    for (let i = 0; i < k; i++) {
      const randomUser = allUserData[Math.floor(Math.random() * allUserData.length)];
      centroids.push(this.userToFeatureVector(randomUser));
    }
    
    // 2. Iterate until convergence
    const maxIterations = 100;
    let clusters: Map<number, typeof allUserData> = new Map();
    
    for (let iter = 0; iter < maxIterations; iter++) {
      // Assign users to nearest centroid
      clusters.clear();
      for (let i = 0; i < k; i++) {
        clusters.set(i, []);
      }
      
      allUserData.forEach(user => {
        const userVector = this.userToFeatureVector(user);
        let minDistance = Infinity;
        let closestCluster = 0;
        
        centroids.forEach((centroid, idx) => {
          const distance = this.euclideanDistance(userVector, centroid);
          if (distance < minDistance) {
            minDistance = distance;
            closestCluster = idx;
          }
        });
        
        clusters.get(closestCluster)!.push(user);
      });
      
      // Update centroids
      let hasChanged = false;
      centroids.forEach((centroid, idx) => {
        const clusterUsers = clusters.get(idx)!;
        if (clusterUsers.length > 0) {
          const newCentroid = this.calculateCentroid(clusterUsers);
          if (!this.vectorsEqual(centroid, newCentroid)) {
            hasChanged = true;
            centroids[idx] = newCentroid;
          }
        }
      });
      
      if (!hasChanged) break; // Converged
    }
    
    // 3. Create cluster profiles
    const clusterProfiles: UserCluster[] = [];
    clusters.forEach((users, idx) => {
      if (users.length > 0) {
        clusterProfiles.push(this.createClusterProfile(idx, users));
      }
    });
    
    return clusterProfiles;
  }

  /**
   * Assign user to appropriate cluster
   */
  private static async assignToCluster(
    userId: string,
    userData: any
  ): Promise<{ clusterId: number; clusterName: string }> {
    // Simplified cluster assignment based on budget and behavior
    const avgBudget = userData.budgetData.average;
    const decisionSpeed = userData.behaviorData.decisionSpeed;
    
    if (avgBudget > 10000 && decisionSpeed === 'fast') {
      return { clusterId: 1, clusterName: 'Premium Quick Planners' };
    } else if (avgBudget > 10000) {
      return { clusterId: 2, clusterName: 'Premium Careful Planners' };
    } else if (avgBudget > 5000 && decisionSpeed === 'fast') {
      return { clusterId: 3, clusterName: 'Mid-Range Quick Planners' };
    } else if (avgBudget > 5000) {
      return { clusterId: 4, clusterName: 'Mid-Range Careful Planners' };
    } else if (decisionSpeed === 'fast') {
      return { clusterId: 5, clusterName: 'Budget Quick Planners' };
    } else {
      return { clusterId: 6, clusterName: 'Budget Careful Planners' };
    }
  }

  /**
   * Analyze user's event history
   */
  private static async analyzeUserEvents(userId: string): Promise<any> {
    try {
      if (!supabase) {
        return { commonTypes: [], avgBudget: 0, count: 0 };
      }

      const { data: events, error } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: false });

      if (error || !events || events.length === 0) {
        return { commonTypes: [], avgBudget: 0, count: 0 };
      }

      // Find most common event types
      const typeCounts: Record<string, number> = {};
      let totalBudget = 0;
      let budgetCount = 0;

      events.forEach((event: any) => {
        typeCounts[event.type] = (typeCounts[event.type] || 0) + 1;
        if (event.budget) {
          totalBudget += event.budget;
          budgetCount++;
        }
      });

      const commonTypes = Object.entries(typeCounts)
        .sort(([, a], [, b]) => b - a)
        .slice(0, 3)
        .map(([type]) => type);

      return {
        commonTypes,
        avgBudget: budgetCount > 0 ? totalBudget / budgetCount : 0,
        count: events.length,
      };
    } catch (error) {
      console.error('Error analyzing user events:', error);
      return { commonTypes: [], avgBudget: 0, count: 0 };
    }
  }

  /**
   * Analyze vendor interaction preferences
   */
  private static async analyzeVendorPreferences(
    userId: string,
    activities: any[]
  ): Promise<any> {
    const vendorViews: Record<string, number> = {};
    const vendorFavorites: string[] = [];
    const stylePreferences: string[] = [];

    activities.forEach((activity: any) => {
      if (activity.activity_type === 'vendor_viewed') {
        const category = activity.activity_data?.category;
        if (category) {
          vendorViews[category] = (vendorViews[category] || 0) + 1;
        }
      } else if (activity.activity_type === 'vendor_favorited') {
        const category = activity.activity_data?.category;
        if (category) {
          vendorFavorites.push(category);
        }
      } else if (activity.activity_type === 'search_performed') {
        const query = activity.activity_data?.query?.toLowerCase();
        if (query) {
          // Extract style preferences from search queries
          if (query.includes('modern')) stylePreferences.push('modern');
          if (query.includes('classic')) stylePreferences.push('classic');
          if (query.includes('rustic')) stylePreferences.push('rustic');
          if (query.includes('elegant')) stylePreferences.push('elegant');
        }
      }
    });

    const topCategories = Object.entries(vendorViews)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 5)
      .map(([cat]) => cat);

    return {
      topCategories,
      stylePreferences: [...new Set(stylePreferences)],
    };
  }

  /**
   * Analyze budget patterns
   */
  private static async analyzeBudgetPatterns(userId: string, eventData: any): Promise<any> {
    const avgBudget = eventData.avgBudget || 5000;

    let pricePreference: 'budget' | 'mid-range' | 'premium';
    if (avgBudget < 3000) pricePreference = 'budget';
    else if (avgBudget < 8000) pricePreference = 'mid-range';
    else pricePreference = 'premium';

    return {
      average: avgBudget,
      range: {
        min: Math.round(avgBudget * 0.7),
        max: Math.round(avgBudget * 1.3),
      },
      pricePreference,
    };
  }

  /**
   * Analyze decision-making and behavior patterns
   */
  private static analyzeBehaviorPatterns(activities: any[]): any {
    // Calculate avg time between search and booking
    const searchTimes: number[] = [];
    let totalPlanningTime = 0;
    let planningCount = 0;

    // Analyze response times to determine decision speed
    const responseTimeSpan = activities.length > 1
      ? new Date(activities[0].created_at).getTime() - 
        new Date(activities[activities.length - 1].created_at).getTime()
      : 0;

    const daysSpan = responseTimeSpan / (1000 * 60 * 60 * 24);
    const actionsPerDay = activities.length / Math.max(daysSpan, 1);

    let decisionSpeed: 'fast' | 'moderate' | 'careful';
    if (actionsPerDay > 5) decisionSpeed = 'fast';
    else if (actionsPerDay > 2) decisionSpeed = 'moderate';
    else decisionSpeed = 'careful';

    let researchDepth: 'minimal' | 'moderate' | 'thorough';
    if (activities.length < 20) researchDepth = 'minimal';
    else if (activities.length < 50) researchDepth = 'moderate';
    else researchDepth = 'thorough';

    return {
      avgEventBudget: 0,
      avgPlanningTime: 30, // days
      preferredBookingDay: 'weekday',
      decisionSpeed,
      researchDepth,
    };
  }

  /**
   * Get personalized recommendations based on user cluster
   */
  static async getClusterBasedRecommendations(
    userId: string,
    type: 'vendors' | 'events' | 'budget'
  ): Promise<any[]> {
    try {
      const profile = await this.buildUserProfile(userId);
      
      // Get recommendations based on cluster and preferences
      if (type === 'vendors') {
        return profile.preferences.preferredVendorCategories.map(category => ({
          category,
          reason: `Popular in your cluster: ${profile.clusterName}`,
          priority: 'high',
        }));
      } else if (type === 'events') {
        return profile.preferences.preferredEventTypes.map(eventType => ({
          eventType,
          suggestedBudget: profile.behaviorPatterns.avgEventBudget,
          reason: `Based on your past ${eventType} events`,
        }));
      } else if (type === 'budget') {
        return [{
          suggestedRange: profile.preferences.budgetRange,
          tier: profile.preferences.priceRangePreference,
          reason: `Based on your typical budget of $${profile.behaviorPatterns.avgEventBudget}`,
        }];
      }
      
      return [];
    } catch (error) {
      console.error('Error getting cluster recommendations:', error);
      return [];
    }
  }

  /**
   * Update user preferences based on new interactions
   */
  static async updatePreferences(
    userId: string,
    newInteraction: {
      type: 'event_created' | 'vendor_favorited' | 'budget_set' | 'search_performed';
      data: any;
    }
  ): Promise<void> {
    try {
      if (!supabase) return;

      // Track the interaction
      await supabase.from('user_activity').insert({
        user_id: userId,
        activity_type: newInteraction.type,
        activity_data: newInteraction.data,
        created_at: new Date().toISOString(),
      });

      console.log('✅ Updated user preferences with new interaction');
    } catch (error) {
      console.error('Error updating preferences:', error);
    }
  }

  // Helper methods
  private static userToFeatureVector(user: any): number[] {
    // Convert user data to numerical feature vector for clustering
    return [
      user.avgBudget / 10000, // Normalize budget
      user.eventTypes.length,
      user.vendorPreferences.length,
    ];
  }

  private static euclideanDistance(v1: number[], v2: number[]): number {
    return Math.sqrt(
      v1.reduce((sum, val, idx) => sum + Math.pow(val - v2[idx], 2), 0)
    );
  }

  private static vectorsEqual(v1: number[], v2: number[]): boolean {
    return v1.every((val, idx) => Math.abs(val - v2[idx]) < 0.001);
  }

  private static calculateCentroid(users: any[]): number[] {
    const vectors = users.map(u => this.userToFeatureVector(u));
    const dimensions = vectors[0].length;
    const centroid: number[] = new Array(dimensions).fill(0);
    
    vectors.forEach(vector => {
      vector.forEach((val, idx) => {
        centroid[idx] += val / vectors.length;
      });
    });
    
    return centroid;
  }

  private static createClusterProfile(id: number, users: any[]): UserCluster {
    const avgBudget = users.reduce((sum, u) => sum + u.avgBudget, 0) / users.length;
    
    // Find most common event types
    const allTypes = users.flatMap(u => u.eventTypes);
    const typeCounts: Record<string, number> = {};
    allTypes.forEach(type => {
      typeCounts[type] = (typeCounts[type] || 0) + 1;
    });
    const commonEventTypes = Object.entries(typeCounts)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 3)
      .map(([type]) => type);

    let name = 'General Users';
    let priceAwareness: 'high' | 'medium' | 'low' = 'medium';
    
    if (avgBudget > 10000) {
      name = 'Premium Customers';
      priceAwareness = 'low';
    } else if (avgBudget > 5000) {
      name = 'Mid-Range Planners';
      priceAwareness = 'medium';
    } else {
      name = 'Budget-Conscious Planners';
      priceAwareness = 'high';
    }

    return {
      id,
      name,
      description: `Users with average budget of $${Math.round(avgBudget)}`,
      characteristics: {
        avgBudget,
        commonEventTypes,
        styleProfile: 'Mixed',
        priceAwareness,
      },
      userCount: users.length,
    };
  }

  private static getDefaultProfile(userId: string): UserPreferenceProfile {
    return {
      userId,
      clusterId: 0,
      clusterName: 'New User',
      preferences: {
        budgetRange: { min: 1000, max: 10000 },
        preferredVendorCategories: [],
        preferredEventTypes: [],
        stylePreferences: [],
        priceRangePreference: 'mid-range',
      },
      behaviorPatterns: {
        avgEventBudget: 5000,
        avgPlanningTime: 30,
        preferredBookingDay: 'weekday',
        decisionSpeed: 'moderate',
        researchDepth: 'moderate',
      },
      confidence: 0.1,
    };
  }
}

export const PreferenceLearningService = UserPreferenceLearningEngine;

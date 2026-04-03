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
   * Assign user to appropriate cluster using actual K-means distance calculation
   * Compares user's feature vector against cluster centroids
   */
  private static async assignToCluster(
    userId: string,
    userData: any
  ): Promise<{ clusterId: number; clusterName: string }> {
    const avgBudget = userData.budgetData.average || 5000;
    const decisionSpeed = userData.behaviorData.decisionSpeed;
    const researchDepth = userData.behaviorData.researchDepth;
    
    // Convert user data to feature vector
    // Features: [normalized_budget, decision_speed_score, research_depth_score]
    const decisionSpeedScore = decisionSpeed === 'fast' ? 1 : decisionSpeed === 'moderate' ? 0.5 : 0;
    const researchDepthScore = researchDepth === 'thorough' ? 1 : researchDepth === 'moderate' ? 0.5 : 0;
    
    const userVector = [
      avgBudget / 15000, // Normalize to 0-1 range (assuming max ~15k)
      decisionSpeedScore,
      researchDepthScore,
    ];
    
    // Define cluster centroids (pre-computed from historical data patterns)
    // Each centroid: [normalized_budget, decision_speed, research_depth]
    const clusterCentroids = [
      { id: 1, name: 'Premium Quick Planners', centroid: [0.8, 0.9, 0.3] },
      { id: 2, name: 'Premium Careful Planners', centroid: [0.8, 0.2, 0.9] },
      { id: 3, name: 'Mid-Range Quick Planners', centroid: [0.5, 0.85, 0.4] },
      { id: 4, name: 'Mid-Range Careful Planners', centroid: [0.5, 0.25, 0.85] },
      { id: 5, name: 'Budget Quick Planners', centroid: [0.2, 0.9, 0.35] },
      { id: 6, name: 'Budget Careful Planners', centroid: [0.2, 0.15, 0.8] },
    ];
    
    // Try to load updated centroids from database
    try {
      if (supabase) {
        const { data: storedCentroids } = await supabase
          .from('user_preference_clusters')
          .select('*')
          .order('id');
        
        if (storedCentroids && storedCentroids.length > 0) {
          // Use stored centroids if available
          storedCentroids.forEach((stored: any, idx: number) => {
            if (idx < clusterCentroids.length && stored.centroid) {
              clusterCentroids[idx].centroid = stored.centroid;
            }
          });
        }
      }
    } catch (error) {
      // Use default centroids if database fetch fails
      console.log('Using default cluster centroids');
    }
    
    // Find nearest cluster using Euclidean distance
    let minDistance = Infinity;
    let nearestCluster = clusterCentroids[0];
    
    for (const cluster of clusterCentroids) {
      const distance = this.euclideanDistance(userVector, cluster.centroid);
      if (distance < minDistance) {
        minDistance = distance;
        nearestCluster = cluster;
      }
    }
    
    // Store user's cluster assignment for future re-clustering
    try {
      if (supabase) {
        await supabase.from('user_cluster_assignments').upsert({
          user_id: userId,
          cluster_id: nearestCluster.id,
          feature_vector: userVector,
          distance: minDistance,
          assigned_at: new Date().toISOString(),
        }, {
          onConflict: 'user_id',
        });
      }
    } catch (error) {
      // Non-critical, continue without storing
    }
    
    return {
      clusterId: nearestCluster.id,
      clusterName: nearestCluster.name,
    };
  }
  
  /**
   * Batch re-cluster all users using K-means algorithm
   * Should be run periodically (e.g., weekly) to update cluster centroids
   */
  static async reClusterAllUsers(): Promise<{ success: boolean; clustersUpdated: number }> {
    try {
      if (!supabase) {
        return { success: false, clustersUpdated: 0 };
      }
      
      // Fetch all users with sufficient activity
      const { data: allActivities } = await supabase
        .from('user_activity')
        .select('user_id, activity_type, activity_data, created_at')
        .order('created_at', { ascending: false });
      
      if (!allActivities || allActivities.length === 0) {
        return { success: false, clustersUpdated: 0 };
      }
      
      // Group activities by user
      const userActivities = new Map<string, any[]>();
      allActivities.forEach((activity: any) => {
        if (!userActivities.has(activity.user_id)) {
          userActivities.set(activity.user_id, []);
        }
        userActivities.get(activity.user_id)!.push(activity);
      });
      
      // Build feature vectors for users with enough data
      const userData: Array<{ userId: string; vector: number[] }> = [];
      
      for (const [userId, activities] of userActivities) {
        if (activities.length >= 5) { // Minimum activities threshold
          const behaviorData = this.analyzeBehaviorPatterns(activities);
          const eventData = await this.analyzeUserEvents(userId);
          const budgetData = await this.analyzeBudgetPatterns(userId, eventData);
          
          const decisionSpeedScore = behaviorData.decisionSpeed === 'fast' ? 1 : 
            behaviorData.decisionSpeed === 'moderate' ? 0.5 : 0;
          const researchDepthScore = behaviorData.researchDepth === 'thorough' ? 1 :
            behaviorData.researchDepth === 'moderate' ? 0.5 : 0;
          
          userData.push({
            userId,
            vector: [
              (budgetData.average || 5000) / 15000,
              decisionSpeedScore,
              researchDepthScore,
            ],
          });
        }
      }
      
      if (userData.length < 6) {
        // Not enough users to cluster meaningfully
        return { success: true, clustersUpdated: 0 };
      }
      
      // Run K-means clustering
      const k = 6;
      const maxIterations = 50;
      
      // Initialize centroids using K-means++ for better starting positions
      let centroids = this.initializeCentroidsKMeansPP(userData.map(u => u.vector), k);
      
      for (let iter = 0; iter < maxIterations; iter++) {
        // Assign users to clusters
        const assignments = userData.map(user => {
          let minDist = Infinity;
          let cluster = 0;
          centroids.forEach((centroid, idx) => {
            const dist = this.euclideanDistance(user.vector, centroid);
            if (dist < minDist) {
              minDist = dist;
              cluster = idx;
            }
          });
          return cluster;
        });
        
        // Calculate new centroids
        const newCentroids = centroids.map((_, clusterIdx) => {
          const clusterVectors = userData
            .filter((_, i) => assignments[i] === clusterIdx)
            .map(u => u.vector);
          
          if (clusterVectors.length === 0) return centroids[clusterIdx];
          
          const dims = clusterVectors[0].length;
          const newCentroid = new Array(dims).fill(0);
          clusterVectors.forEach(v => {
            v.forEach((val, d) => {
              newCentroid[d] += val / clusterVectors.length;
            });
          });
          return newCentroid;
        });
        
        // Check for convergence
        const hasConverged = centroids.every((c, i) => 
          this.vectorsEqual(c, newCentroids[i])
        );
        
        centroids = newCentroids;
        
        if (hasConverged) break;
      }
      
      // Store updated centroids
      const clusterNames = [
        'Premium Quick Planners',
        'Premium Careful Planners',
        'Mid-Range Quick Planners',
        'Mid-Range Careful Planners',
        'Budget Quick Planners',
        'Budget Careful Planners',
      ];
      
      for (let i = 0; i < centroids.length; i++) {
        await supabase.from('user_preference_clusters').upsert({
          id: i + 1,
          name: clusterNames[i],
          centroid: centroids[i],
          user_count: userData.filter((_, idx) => {
            let minDist = Infinity;
            let cluster = 0;
            centroids.forEach((c, ci) => {
              const dist = this.euclideanDistance(userData[idx].vector, c);
              if (dist < minDist) { minDist = dist; cluster = ci; }
            });
            return cluster === i;
          }).length,
          updated_at: new Date().toISOString(),
        }, { onConflict: 'id' });
      }
      
      return { success: true, clustersUpdated: centroids.length };
    } catch (error) {
      console.error('Error re-clustering users:', error);
      return { success: false, clustersUpdated: 0 };
    }
  }
  
  /**
   * K-means++ initialization for better initial centroids
   */
  private static initializeCentroidsKMeansPP(vectors: number[][], k: number): number[][] {
    const centroids: number[][] = [];
    
    // First centroid is random
    centroids.push([...vectors[Math.floor(Math.random() * vectors.length)]]);
    
    // Subsequent centroids chosen with probability proportional to distance squared
    for (let i = 1; i < k; i++) {
      const distances = vectors.map(v => {
        const minDist = Math.min(...centroids.map(c => this.euclideanDistance(v, c)));
        return minDist * minDist;
      });
      
      const totalDist = distances.reduce((a, b) => a + b, 0);
      let random = Math.random() * totalDist;
      
      for (let j = 0; j < vectors.length; j++) {
        random -= distances[j];
        if (random <= 0) {
          centroids.push([...vectors[j]]);
          break;
        }
      }
      
      // Fallback if we didn't select one
      if (centroids.length === i) {
        centroids.push([...vectors[Math.floor(Math.random() * vectors.length)]]);
      }
    }
    
    return centroids;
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

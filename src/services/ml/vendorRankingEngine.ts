/**
 * ML-Enhanced Vendor Recommendation Engine
 * Uses ranking algorithms, sentiment analysis, and context matching
 */

import { supabase } from '../../../lib/supabase';
import { generateResponse } from '../aiService';

export interface VendorMLScore {
  vendorId: string;
  sentimentScore: number; // 0-10 from review analysis
  popularityScore: number; // 0-10 based on bookings & views
  contextMatchScore: number; // 0-10 how well vendor matches user needs
  reliabilityScore: number; // 0-10 based on completion rate, ratings
  priceAlignmentScore: number; // 0-10 how well price matches budget
  locationScore: number; // 0-10 proximity to event location
  availabilityScore: number; // 0-10 based on calendar availability
  finalScore: number; // Weighted combination of all scores
}

export interface VendorReview {
  id: string;
  vendorId: string;
  userId: string;
  rating: number;
  reviewText: string;
  createdAt: string;
}

export class VendorRecommendationEngine {
  /**
   * Analyze sentiment from vendor reviews using AI
   */
  static async analyzeSentiment(reviews: VendorReview[]): Promise<number> {
    if (reviews.length === 0) return 5; // neutral

    try {
      // For small number of reviews, use simple rating average
      if (reviews.length < 5) {
        const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
        return avgRating * 2; // Convert 5-star to 10-point scale
      }

      // For more reviews, use AI sentiment analysis
      const reviewTexts = reviews.slice(0, 10).map(r => r.reviewText).join('\n');
      
      const prompt = `Analyze the sentiment of these vendor reviews and provide a sentiment score from 0-10:

Reviews:
${reviewTexts}

Provide only a number between 0-10, where:
- 0-3: Very negative
- 4-5: Somewhat negative
- 6-7: Neutral/Mixed
- 8-9: Positive
- 10: Excellent

Sentiment Score:`;

      const response = await generateResponse(prompt, {}, 'general');
      const scoreMatch = response.message.match(/(\d+(\.\d+)?)/);
      
      if (scoreMatch) {
        const score = parseFloat(scoreMatch[1]);
        return Math.min(10, Math.max(0, score));
      }

      // Fallback to rating average
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      return avgRating * 2;
    } catch (error) {
      console.error('Error analyzing sentiment:', error);
      const avgRating = reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length;
      return avgRating * 2;
    }
  }

  /**
   * Calculate popularity score based on interactions
   */
  static calculatePopularityScore(
    totalBookings: number,
    totalViews: number,
    accountAge: number // in months
  ): number {
    // Normalize metrics
    const bookingsPerMonth = totalBookings / Math.max(accountAge, 1);
    const viewsPerMonth = totalViews / Math.max(accountAge, 1);

    // Score components
    const bookingScore = Math.min(10, bookingsPerMonth / 2); // 20 bookings/month = max
    const viewScore = Math.min(10, viewsPerMonth / 50); // 500 views/month = max
    const ageScore = Math.min(10, accountAge / 12); // 1 year = max

    // Weighted combination
    return (bookingScore * 0.5 + viewScore * 0.3 + ageScore * 0.2);
  }

  /**
   * Calculate context match score
   * How well vendor matches the specific event needs
   */
  static calculateContextMatchScore(
    vendor: any,
    context: {
      eventType?: string;
      occasionType?: string;
      guestCount?: number;
      budget?: number;
      location?: string;
      date?: string;
      specialRequirements?: string[];
    }
  ): number {
    let score = 5; // Start neutral

    // Event type match
    if (context.eventType && vendor.specializations) {
      const specializations = Array.isArray(vendor.specializations)
        ? vendor.specializations
        : [vendor.specializations];
      
      if (specializations.some((s: string) => 
        s.toLowerCase().includes(context.eventType!.toLowerCase())
      )) {
        score += 2;
      }
    }

    // Capacity match
    if (context.guestCount && vendor.capacity_min && vendor.capacity_max) {
      const count = context.guestCount;
      if (count >= vendor.capacity_min && count <= vendor.capacity_max) {
        score += 2; // Perfect capacity match
      } else if (count < vendor.capacity_min && count >= vendor.capacity_min * 0.8) {
        score += 1; // Close enough
      } else if (count > vendor.capacity_max && count <= vendor.capacity_max * 1.2) {
        score += 1; // Slightly over, might work
      }
    }

    // Previous experience with similar events
    if (vendor.event_types && context.eventType) {
      const eventTypes = Array.isArray(vendor.event_types)
        ? vendor.event_types
        : [vendor.event_types];
      
      if (eventTypes.includes(context.eventType)) {
        score += 1;
      }
    }

    // Special requirements match
    if (context.specialRequirements && vendor.services) {
      const services = Array.isArray(vendor.services)
        ? vendor.services
        : [vendor.services];
      
      const matchedReqs = context.specialRequirements.filter(req =>
        services.some((s: string) => s.toLowerCase().includes(req.toLowerCase()))
      );
      
      score += Math.min(2, matchedReqs.length * 0.5);
    }

    return Math.min(10, Math.max(0, score));
  }

  /**
   * Calculate reliability score based on vendor performance
   */
  static calculateReliabilityScore(
    vendor: any,
    reviews: VendorReview[]
  ): number {
    let score = 5; // Start neutral

    // Average rating component (40%)
    if (vendor.rating) {
      score += (vendor.rating / 5) * 4;
    }

    // Completion rate component (30%)
    if (vendor.completion_rate !== undefined) {
      score += vendor.completion_rate * 3;
    } else {
      score += 2; // Assume decent if no data
    }

    // Review count component (20%)
    const reviewCount = reviews.length;
    if (reviewCount > 50) score += 2;
    else if (reviewCount > 20) score += 1.5;
    else if (reviewCount > 10) score += 1;
    else if (reviewCount > 5) score += 0.5;

    // Consistency component (10%) - low variance in ratings
    if (reviews.length >= 5) {
      const ratings = reviews.map(r => r.rating);
      const avg = ratings.reduce((a, b) => a + b, 0) / ratings.length;
      const variance = ratings.reduce((sum, r) => sum + Math.pow(r - avg, 2), 0) / ratings.length;
      const stdDev = Math.sqrt(variance);
      
      // Lower std dev = more consistent = better score
      if (stdDev < 0.5) score += 1;
      else if (stdDev < 1) score += 0.5;
    }

    return Math.min(10, Math.max(0, score));
  }

  /**
   * Calculate price alignment score
   */
  static calculatePriceAlignmentScore(
    vendorPrice: number,
    userBudget: number
  ): number {
    if (!userBudget || !vendorPrice) return 5; // Neutral if no data

    const ratio = vendorPrice / userBudget;

    if (ratio <= 0.7) return 10; // Great deal
    if (ratio <= 0.9) return 9; // Good value
    if (ratio <= 1.0) return 8; // Within budget
    if (ratio <= 1.1) return 6; // Slightly over
    if (ratio <= 1.3) return 4; // Noticeably over
    if (ratio <= 1.5) return 2; // Significantly over
    return 1; // Way over budget
  }

  /**
   * Calculate location proximity score
   */
  static calculateLocationScore(
    vendorLocation: { lat: number; lng: number },
    eventLocation: { lat: number; lng: number },
    maxDistance: number = 50 // km
  ): number {
    const distance = this.calculateDistance(
      vendorLocation.lat,
      vendorLocation.lng,
      eventLocation.lat,
      eventLocation.lng
    );

    if (distance <= 5) return 10; // Very close
    if (distance <= 10) return 9;
    if (distance <= 20) return 7;
    if (distance <= 30) return 5;
    if (distance <= 40) return 3;
    if (distance <= maxDistance) return 2;
    return 1; // Too far
  }

  /**
   * Calculate availability score based on calendar
   */
  static calculateAvailabilityScore(
    vendor: any,
    requestedDate: string
  ): number {
    if (!requestedDate) return 10; // No specific date = always available

    // Check if vendor has bookings on or near the date
    // In real implementation, would check vendor's calendar
    
    // For now, simple availability check
    if (vendor.is_available !== undefined) {
      return vendor.is_available ? 10 : 0;
    }

    return 8; // Assume available if no data
  }

  /**
   * Calculate comprehensive ML score for a vendor
   */
  static async calculateVendorMLScore(
    vendor: any,
    reviews: VendorReview[],
    context: {
      eventType?: string;
      occasionType?: string;
      guestCount?: number;
      budget?: number;
      eventLocation?: { lat: number; lng: number };
      date?: string;
      specialRequirements?: string[];
    },
    weights: {
      sentiment?: number;
      popularity?: number;
      contextMatch?: number;
      reliability?: number;
      priceAlignment?: number;
      location?: number;
      availability?: number;
    } = {}
  ): Promise<VendorMLScore> {
    // Default weights (sum to 1.0)
    const w = {
      sentiment: weights.sentiment || 0.20,
      popularity: weights.popularity || 0.10,
      contextMatch: weights.contextMatch || 0.20,
      reliability: weights.reliability || 0.20,
      priceAlignment: weights.priceAlignment || 0.15,
      location: weights.location || 0.10,
      availability: weights.availability || 0.05,
    };

    // Calculate individual scores
    const sentimentScore = await this.analyzeSentiment(reviews);
    const popularityScore = this.calculatePopularityScore(
      vendor.total_bookings || 0,
      vendor.total_views || 0,
      vendor.account_age_months || 1
    );
    const contextMatchScore = this.calculateContextMatchScore(vendor, context);
    const reliabilityScore = this.calculateReliabilityScore(vendor, reviews);
    
    const priceAlignmentScore = context.budget
      ? this.calculatePriceAlignmentScore(vendor.estimated_cost || 0, context.budget)
      : 5;
    
    const locationScore = context.eventLocation && vendor.location?.coordinates
      ? this.calculateLocationScore(vendor.location.coordinates, context.eventLocation)
      : 5;
    
    const availabilityScore = context.date
      ? this.calculateAvailabilityScore(vendor, context.date)
      : 10;

    // Calculate weighted final score
    const finalScore = (
      sentimentScore * w.sentiment +
      popularityScore * w.popularity +
      contextMatchScore * w.contextMatch +
      reliabilityScore * w.reliability +
      priceAlignmentScore * w.priceAlignment +
      locationScore * w.location +
      availabilityScore * w.availability
    );

    return {
      vendorId: vendor.id,
      sentimentScore: Math.round(sentimentScore * 10) / 10,
      popularityScore: Math.round(popularityScore * 10) / 10,
      contextMatchScore: Math.round(contextMatchScore * 10) / 10,
      reliabilityScore: Math.round(reliabilityScore * 10) / 10,
      priceAlignmentScore: Math.round(priceAlignmentScore * 10) / 10,
      locationScore: Math.round(locationScore * 10) / 10,
      availabilityScore: Math.round(availabilityScore * 10) / 10,
      finalScore: Math.round(finalScore * 10) / 10,
    };
  }

  /**
   * Get ML-ranked vendor recommendations
   */
  static async getMLRankedVendors(
    category: string,
    context: any,
    options: {
      limit?: number;
      customWeights?: any;
    } = {}
  ): Promise<Array<{ vendor: any; mlScore: VendorMLScore }>> {
    try {
      if (!supabase) {
        return [];
      }

      // Fetch vendors from database
      let query = supabase
        .from('vendors')
        .select('*');

      if (category && category !== 'all') {
        query = query.eq('category', category);
      }

      const { data: vendors, error } = await query;

      if (error || !vendors) {
        console.error('Error fetching vendors:', error);
        return [];
      }

      // Calculate ML scores for each vendor
      const rankedVendors = await Promise.all(
        vendors.map(async (vendor) => {
          // Fetch reviews for this vendor
          const { data: reviews } = await supabase
            .from('vendor_reviews')
            .select('*')
            .eq('vendor_id', vendor.id)
            .order('created_at', { ascending: false })
            .limit(50);

          const mlScore = await this.calculateVendorMLScore(
            vendor,
            reviews || [],
            context,
            options.customWeights
          );

          return { vendor, mlScore };
        })
      );

      // Sort by final score
      rankedVendors.sort((a, b) => b.mlScore.finalScore - a.mlScore.finalScore);

      // Return top N
      return rankedVendors.slice(0, options.limit || 10);
    } catch (error) {
      console.error('Error getting ML-ranked vendors:', error);
      return [];
    }
  }

  /**
   * Store ML scores for caching and analytics
   */
  static async storeVendorMLScores(
    userId: string,
    category: string,
    scores: VendorMLScore[]
  ): Promise<void> {
    try {
      if (!supabase) return;

      const records = scores.map(score => ({
        vendor_id: score.vendorId,
        user_id: userId,
        category,
        match_score: score.finalScore,
        popularity_score: score.popularityScore,
        sentiment_score: score.sentimentScore,
        price_alignment_score: score.priceAlignmentScore,
        location_score: score.locationScore,
        calculated_at: new Date().toISOString(),
      }));

      await supabase.from('vendor_ml_scores').insert(records);
      console.log('✅ Stored ML scores for', scores.length, 'vendors');
    } catch (error) {
      console.error('Error storing ML scores:', error);
    }
  }

  // Helper: Calculate distance between two coordinates (Haversine formula)
  private static calculateDistance(
    lat1: number,
    lon1: number,
    lat2: number,
    lon2: number
  ): number {
    const R = 6371; // Earth's radius in km
    const dLat = this.toRad(lat2 - lat1);
    const dLon = this.toRad(lon2 - lon1);
    
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(this.toRad(lat1)) *
      Math.cos(this.toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  }

  private static toRad(degrees: number): number {
    return degrees * (Math.PI / 180);
  }
}

export const VendorMLService = VendorRecommendationEngine;

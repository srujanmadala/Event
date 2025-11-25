import { supabase } from '../../lib/supabase';

export interface VendorRecommendation {
  id: string;
  name: string;
  category: string;
  location: string;
  distance?: number; // in km
  rating: number;
  reviewCount: number;
  priceRange: '$' | '$$' | '$$$';
  estimatedCost: number;
  description: string;
  tags: string[];
  images: string[];
  contact: {
    phone?: string;
    email?: string;
    website?: string;
  };
  availability: boolean;
  matchScore: number; // 0-100, how well it matches user needs
}

export interface VendorSearchCriteria {
  category?: string;
  location?: string;
  userLocation?: { lat: number; lng: number };
  maxDistance?: number; // in km
  minRating?: number;
  maxBudget?: number;
  occasionType?: string;
  eventDate?: string;
}

export const VendorRecommendationService = {
  /**
   * Get AI-powered vendor recommendations
   * Based on location, ratings, reviews, and budget
   */
  async getVendorRecommendations(
    criteria: VendorSearchCriteria
  ): Promise<VendorRecommendation[]> {
    try {
      if (!supabase) {
        return this.getFallbackVendorRecommendations(criteria);
      }

      // Build query
      let query = supabase
        .from('vendors')
        .select('*');

      // Filter by category
      if (criteria.category && criteria.category !== 'all') {
        query = query.eq('category', criteria.category);
      }

      // Filter by rating
      if (criteria.minRating) {
        query = query.gte('rating', criteria.minRating);
      }

      // Order by rating
      query = query.order('rating', { ascending: false });

      const { data: vendors, error } = await query;

      if (error) throw error;

      // Process and score vendors
      const scoredVendors = this.scoreVendors(vendors || [], criteria);
      
      // Sort by match score
      return scoredVendors.sort((a, b) => b.matchScore - a.matchScore);
    } catch (error) {
      console.error('Error getting vendor recommendations:', error);
      return this.getFallbackVendorRecommendations(criteria);
    }
  },

  /**
   * Score vendors based on criteria
   */
  scoreVendors(
    vendors: any[],
    criteria: VendorSearchCriteria
  ): VendorRecommendation[] {
    return vendors.map(vendor => {
      let score = 0;

      // Rating score (40 points)
      score += (vendor.rating / 5) * 40;

      // Budget fit score (30 points)
      if (criteria.maxBudget) {
        const priceRangeValue = this.getPriceRangeValue(vendor.price_range);
        const budgetFit = Math.max(0, 1 - Math.abs(priceRangeValue - criteria.maxBudget) / criteria.maxBudget);
        score += budgetFit * 30;
      } else {
        score += 15; // Neutral score if no budget specified
      }

      // Location score (20 points)
      if (criteria.userLocation && vendor.location) {
        // In production, calculate actual distance using Google Maps API
        const distance = this.calculateDistance(criteria.userLocation, vendor.location);
        const distanceScore = Math.max(0, 1 - (distance / (criteria.maxDistance || 50)));
        score += distanceScore * 20;
      } else {
        score += 10; // Neutral score
      }

      // Availability score (10 points)
      score += 10; // Assume available for now

      return {
        id: vendor.id,
        name: vendor.name,
        category: vendor.category,
        location: vendor.location,
        distance: criteria.userLocation ? this.calculateDistance(criteria.userLocation, vendor.location) : undefined,
        rating: vendor.rating,
        reviewCount: 0, // Would come from reviews table
        priceRange: vendor.price_range || '$$',
        estimatedCost: this.estimateCost(vendor.price_range, criteria.occasionType),
        description: vendor.description || '',
        tags: vendor.tags || [],
        images: vendor.images || [],
        contact: vendor.contact_info || {},
        availability: true,
        matchScore: Math.round(score),
      };
    });
  },

  /**
   * Calculate distance between two points (simplified)
   * In production, use Google Maps Distance Matrix API
   */
  calculateDistance(
    userLocation: { lat: number; lng: number },
    vendorLocation: string
  ): number {
    // Simplified distance calculation
    // In production, use actual geocoding and distance calculation
    return Math.random() * 20; // Random distance 0-20km for demo
  },

  /**
   * Get price range numeric value
   */
  getPriceRangeValue(priceRange: string): number {
    const ranges: { [key: string]: number } = {
      '$': 500,
      '$$': 2000,
      '$$$': 5000,
    };
    return ranges[priceRange] || 2000;
  },

  /**
   * Estimate cost based on price range and occasion
   */
  estimateCost(priceRange: string, occasionType?: string): number {
    const baseValues = this.getPriceRangeValue(priceRange);
    
    // Adjust based on occasion
    const occasionMultipliers: { [key: string]: number } = {
      wedding: 1.5,
      corporate: 1.3,
      anniversary: 1.2,
      birthday: 1.0,
      graduation: 0.9,
      baby_shower: 0.8,
    };

    const multiplier = occasionType ? (occasionMultipliers[occasionType] || 1.0) : 1.0;
    return Math.round(baseValues * multiplier);
  },

  /**
   * Fallback vendor recommendations
   */
  getFallbackVendorRecommendations(
    criteria: VendorSearchCriteria
  ): VendorRecommendation[] {
    const fallbackVendors: VendorRecommendation[] = [
      {
        id: '1',
        name: 'Elite Catering Services',
        category: 'catering',
        location: 'Downtown',
        distance: 2.5,
        rating: 4.8,
        reviewCount: 156,
        priceRange: '$$',
        estimatedCost: 2500,
        description: 'Premium catering for all occasions',
        tags: ['wedding', 'corporate', 'buffet'],
        images: [],
        contact: { phone: '+1-555-0123', email: 'info@elitecatering.com' },
        availability: true,
        matchScore: 95,
      },
      {
        id: '2',
        name: 'Perfect Moments Photography',
        category: 'photography',
        location: 'Midtown',
        distance: 3.8,
        rating: 4.9,
        reviewCount: 203,
        priceRange: '$$',
        estimatedCost: 1800,
        description: 'Capturing your special moments',
        tags: ['wedding', 'portrait', 'event'],
        images: [],
        contact: { phone: '+1-555-0456', email: 'book@perfectmoments.com' },
        availability: true,
        matchScore: 92,
      },
      {
        id: '3',
        name: 'Blooming Elegance Florist',
        category: 'florist',
        location: 'Uptown',
        distance: 5.2,
        rating: 4.7,
        reviewCount: 89,
        priceRange: '$',
        estimatedCost: 800,
        description: 'Fresh flowers for every occasion',
        tags: ['wedding', 'bouquets', 'centerpieces'],
        images: [],
        contact: { phone: '+1-555-0789', email: 'orders@bloomingeleg ance.com' },
        availability: true,
        matchScore: 88,
      },
    ];

    // Filter by category
    let filtered = fallbackVendors;
    if (criteria.category && criteria.category !== 'all') {
      filtered = filtered.filter(v => v.category === criteria.category);
    }

    // Filter by rating
    if (criteria.minRating) {
      filtered = filtered.filter(v => v.rating >= criteria.minRating);
    }

    // Filter by distance
    if (criteria.maxDistance) {
      filtered = filtered.filter(v => !v.distance || v.distance <= criteria.maxDistance);
    }

    return filtered;
  },

  /**
   * Search vendors by location using Google Maps API
   * In production, integrate with Google Places API
   */
  async searchVendorsByLocation(
    location: string,
    category: string,
    radius: number = 10000 // meters
  ): Promise<VendorRecommendation[]> {
    // In production, call Google Places API
    // For now, return fallback data
    return this.getFallbackVendorRecommendations({ location, category });
  },

  /**
   * Get vendor reviews and ratings
   */
  async getVendorReviews(vendorId: string): Promise<any[]> {
    if (!supabase) return [];

    try {
      // In production, fetch from reviews table
      return [];
    } catch (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }
  },

  /**
   * Track vendor selection for AI learning
   */
  async trackVendorSelection(
    userId: string,
    vendorId: string,
    category: string,
    occasionType: string
  ) {
    // Track for preference learning
    console.log('Vendor selected:', { userId, vendorId, category, occasionType });
  },
};

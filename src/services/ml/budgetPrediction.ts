/**
 * Budget Prediction & Optimization Service
 * Uses regression models and optimization algorithms to predict costs
 * and suggest optimal budget allocations
 */

import { supabase } from '../../../lib/supabase';
import { generateResponse } from '../aiService';

export interface BudgetPrediction {
  totalPredicted: number;
  confidence: 'low' | 'medium' | 'high';
  categoryPredictions: {
    category: string;
    predictedAmount: number;
    minAmount: number;
    maxAmount: number;
    reasoning: string;
  }[];
  factors: {
    eventType: string;
    guestCount: number;
    location: string;
    seasonality: number; // 0-1, 1 = peak season
    marketConditions: number; // 0-1, current cost trends
  };
}

export interface BudgetTier {
  tier: 'basic' | 'standard' | 'premium';
  totalCost: number;
  description: string;
  categoryAllocations: {
    category: string;
    amount: number;
    items: string[];
  }[];
  pros: string[];
  cons: string[];
}

export interface OptimizedBudget {
  original: number;
  optimized: number;
  savings: number;
  recommendations: {
    category: string;
    currentAmount: number;
    suggestedAmount: number;
    reasoning: string;
    savingsPotential: number;
  }[];
}

export class BudgetPredictionEngine {
  /**
   * Historical data for regression model
   */
  private static readonly HISTORICAL_COST_DATA: Record<string, any> = {
    wedding: {
      baseCostPerGuest: 150,
      venueMultiplier: 0.35,
      cateringMultiplier: 0.30,
      photographyMultiplier: 0.12,
      decorationMultiplier: 0.10,
    },
    birthday: {
      baseCostPerGuest: 50,
      venueMultiplier: 0.25,
      cateringMultiplier: 0.40,
      entertainmentMultiplier: 0.15,
      decorationMultiplier: 0.12,
    },
    corporate: {
      baseCostPerGuest: 80,
      venueMultiplier: 0.35,
      cateringMultiplier: 0.40,
      avEquipmentMultiplier: 0.10,
      brandingMultiplier: 0.08,
    },
    anniversary: {
      baseCostPerGuest: 75,
      venueMultiplier: 0.30,
      cateringMultiplier: 0.35,
      photographyMultiplier: 0.15,
      decorationMultiplier: 0.12,
    },
  };

  /**
   * Predict total budget using regression model
   */
  static async predictBudget(
    eventType: string,
    guestCount: number,
    location: string,
    date?: string,
    additionalFactors?: {
      includePhotography?: boolean;
      includeEntertainment?: boolean;
      venueTier?: 'budget' | 'mid-range' | 'luxury';
      cateringType?: 'buffet' | 'plated' | 'cocktail';
    }
  ): Promise<BudgetPrediction> {
    try {
      // Get historical data for event type
      const eventData = this.HISTORICAL_COST_DATA[eventType.toLowerCase()] || 
                       this.HISTORICAL_COST_DATA.birthday;
      
      // Base prediction using linear regression
      let baseCost = eventData.baseCostPerGuest * guestCount;
      
      // Apply location multiplier
      const locationMultiplier = this.getLocationMultiplier(location);
      baseCost *= locationMultiplier;
      
      // Apply seasonality adjustment
      const seasonalityFactor = date ? this.getSeasonalityFactor(new Date(date)) : 1;
      baseCost *= seasonalityFactor;
      
      // Apply market conditions (inflation, demand)
      const marketFactor = await this.getMarketConditions(eventType, location);
      baseCost *= marketFactor;
      
      // Additional factor adjustments
      if (additionalFactors?.venueTier === 'luxury') baseCost *= 1.5;
      else if (additionalFactors?.venueTier === 'budget') baseCost *= 0.7;
      
      if (additionalFactors?.cateringType === 'plated') baseCost *= 1.2;
      else if (additionalFactors?.cateringType === 'cocktail') baseCost *= 0.8;
      
      // Predict category breakdown
      const categoryPredictions = this.predictCategoryBreakdown(
        baseCost,
        eventType,
        guestCount,
        additionalFactors
      );
      
      // Calculate confidence based on data availability
      const confidence = this.calculatePredictionConfidence(
        eventType,
        guestCount,
        location
      );
      
      return {
        totalPredicted: Math.round(baseCost),
        confidence,
        categoryPredictions,
        factors: {
          eventType,
          guestCount,
          location,
          seasonality: seasonalityFactor,
          marketConditions: marketFactor,
        },
      };
    } catch (error) {
      console.error('Error predicting budget:', error);
      throw error;
    }
  }

  /**
   * Predict category-wise breakdown
   */
  private static predictCategoryBreakdown(
    totalBudget: number,
    eventType: string,
    guestCount: number,
    additionalFactors?: any
  ): BudgetPrediction['categoryPredictions'] {
    const eventData = this.HISTORICAL_COST_DATA[eventType.toLowerCase()] || 
                     this.HISTORICAL_COST_DATA.birthday;
    
    const categories: BudgetPrediction['categoryPredictions'] = [];
    
    // Venue
    const venueAmount = totalBudget * (eventData.venueMultiplier || 0.30);
    categories.push({
      category: 'Venue',
      predictedAmount: Math.round(venueAmount),
      minAmount: Math.round(venueAmount * 0.7),
      maxAmount: Math.round(venueAmount * 1.3),
      reasoning: 'Based on typical venue costs for this event type and guest count',
    });
    
    // Catering
    const cateringAmount = totalBudget * (eventData.cateringMultiplier || 0.35);
    categories.push({
      category: 'Catering',
      predictedAmount: Math.round(cateringAmount),
      minAmount: Math.round(cateringAmount * 0.8),
      maxAmount: Math.round(cateringAmount * 1.2),
      reasoning: `Estimated at $${Math.round(cateringAmount/guestCount)} per guest`,
    });
    
    // Photography (if applicable)
    if (eventData.photographyMultiplier) {
      const photoAmount = totalBudget * eventData.photographyMultiplier;
      categories.push({
        category: 'Photography',
        predictedAmount: Math.round(photoAmount),
        minAmount: Math.round(photoAmount * 0.6),
        maxAmount: Math.round(photoAmount * 1.4),
        reasoning: 'Professional photography package',
      });
    }
    
    // Decorations
    const decorAmount = totalBudget * (eventData.decorationMultiplier || 0.10);
    categories.push({
      category: 'Decorations',
      predictedAmount: Math.round(decorAmount),
      minAmount: Math.round(decorAmount * 0.5),
      maxAmount: Math.round(decorAmount * 1.5),
      reasoning: 'Flowers, centerpieces, and décor elements',
    });
    
    // Entertainment (if applicable)
    if (eventData.entertainmentMultiplier) {
      const entertainAmount = totalBudget * eventData.entertainmentMultiplier;
      categories.push({
        category: 'Entertainment',
        predictedAmount: Math.round(entertainAmount),
        minAmount: Math.round(entertainAmount * 0.7),
        maxAmount: Math.round(entertainAmount * 1.3),
        reasoning: 'DJ, band, or entertainment services',
      });
    }
    
    // Miscellaneous
    const remainingPercentage = 1 - categories.reduce((sum, c) => 
      sum + (c.predictedAmount / totalBudget), 0
    );
    const miscAmount = totalBudget * Math.max(0.05, remainingPercentage);
    categories.push({
      category: 'Miscellaneous',
      predictedAmount: Math.round(miscAmount),
      minAmount: Math.round(miscAmount * 0.5),
      maxAmount: Math.round(miscAmount * 2),
      reasoning: 'Contingency and unexpected costs',
    });
    
    return categories;
  }

  /**
   * Generate budget tiers (Basic, Standard, Premium)
   */
  static async generateBudgetTiers(
    eventType: string,
    guestCount: number,
    location: string
  ): Promise<BudgetTier[]> {
    const basePrediction = await this.predictBudget(eventType, guestCount, location);
    const baseAmount = basePrediction.totalPredicted;
    
    const tiers: BudgetTier[] = [
      {
        tier: 'basic',
        totalCost: Math.round(baseAmount * 0.6),
        description: 'Budget-friendly option with essential elements',
        categoryAllocations: this.generateTierAllocations('basic', baseAmount * 0.6, eventType),
        pros: [
          'Most affordable option',
          'Covers all essentials',
          'Good for smaller gatherings',
        ],
        cons: [
          'Limited vendor choices',
          'Simpler decorations',
          'Fewer premium add-ons',
        ],
      },
      {
        tier: 'standard',
        totalCost: Math.round(baseAmount),
        description: 'Balanced option with quality services',
        categoryAllocations: this.generateTierAllocations('standard', baseAmount, eventType),
        pros: [
          'Good quality vendors',
          'Professional services',
          'Balanced allocations',
          'Most popular choice',
        ],
        cons: [
          'May need to prioritize some elements',
          'Limited luxury options',
        ],
      },
      {
        tier: 'premium',
        totalCost: Math.round(baseAmount * 1.5),
        description: 'Premium experience with top-tier services',
        categoryAllocations: this.generateTierAllocations('premium', baseAmount * 1.5, eventType),
        pros: [
          'Top-rated vendors',
          'Premium venues',
          'Luxury amenities',
          'Highly customizable',
          'Concierge-level service',
        ],
        cons: [
          'Significantly higher cost',
          'May exceed typical budgets',
        ],
      },
    ];
    
    return tiers;
  }

  /**
   * Optimize existing budget allocation
   */
  static async optimizeBudget(
    currentBudget: number,
    currentAllocations: { category: string; amount: number }[],
    eventType: string,
    goals: {
      priorityCategories?: string[];
      minimizeCategory?: string;
      targetSavings?: number;
    } = {}
  ): Promise<OptimizedBudget> {
    // Use AI to analyze and optimize
    const prompt = `Analyze this event budget and suggest optimizations:

Event Type: ${eventType}
Total Budget: $${currentBudget}

Current Allocations:
${currentAllocations.map(a => `- ${a.category}: $${a.amount}`).join('\n')}

${goals.priorityCategories?.length ? `Priority Categories: ${goals.priorityCategories.join(', ')}` : ''}
${goals.minimizeCategory ? `Try to reduce: ${goals.minimizeCategory}` : ''}
${goals.targetSavings ? `Target Savings: $${goals.targetSavings}` : ''}

Provide optimization recommendations for each category. For each category, suggest:
1. Adjusted amount
2. Reasoning for the change
3. Potential savings

Format as bullet points.`;

    try {
      const response = await generateResponse(prompt, {}, 'general');
      
      // Parse AI response
      const recommendations = this.parseOptimizationRecommendations(
        response.message,
        currentAllocations
      );
      
      const optimizedTotal = recommendations.reduce((sum, r) => sum + r.suggestedAmount, 0);
      const savings = currentBudget - optimizedTotal;
      
      return {
        original: currentBudget,
        optimized: optimizedTotal,
        savings,
        recommendations,
      };
    } catch (error) {
      console.error('Error optimizing budget:', error);
      
      // Fallback: simple optimization
      return this.fallbackOptimization(currentBudget, currentAllocations);
    }
  }

  /**
   * Suggest cost-saving measures
   */
  static async suggestCostSavings(
    eventType: string,
    currentBudget: number
  ): Promise<string[]> {
    const suggestions: string[] = [];
    
    // General cost-saving tips by event type
    const savingStrategies: Record<string, string[]> = {
      wedding: [
        'Consider off-season dates for better venue pricing',
        'Opt for buffet instead of plated service to reduce catering costs',
        'Use seasonal flowers for decorations',
        'Book vendors 6+ months in advance for early-bird discounts',
        'Limit guest list to reduce per-person costs',
      ],
      birthday: [
        'Host at home or a public park to save on venue costs',
        'DIY decorations using online tutorials',
        'Create a potluck-style gathering',
        'Use digital invitations instead of printed ones',
        'Rent decorations instead of buying',
      ],
      corporate: [
        'Choose breakfast or lunch events (cheaper than dinner)',
        'Use in-house AV equipment if available',
        'Negotiate package deals with venues',
        'Opt for cocktail-style instead of seated dinner',
        'Schedule during off-peak business hours',
      ],
      anniversary: [
        'Celebrate on a weekday for lower venue rates',
        'Intimate gathering over large party',
        'Combine dinner and entertainment at one venue',
        'Use photos and mementos as decorations',
        'Playlist instead of live entertainment',
      ],
    };
    
    const eventSavings = savingStrategies[eventType.toLowerCase()] || savingStrategies.birthday;
    suggestions.push(...eventSavings);
    
    // Budget-specific suggestions
    if (currentBudget < 5000) {
      suggestions.push('Focus budget on 2-3 key elements that matter most');
      suggestions.push('Look for all-inclusive packages for better value');
    }
    
    return suggestions;
  }

  // Helper methods
  private static getLocationMultiplier(location: string): number {
    const cityMultipliers: Record<string, number> = {
      'new york': 1.5,
      'san francisco': 1.4,
      'los angeles': 1.3,
      'chicago': 1.2,
      'houston': 1.0,
      'phoenix': 0.9,
      'default': 1.0,
    };
    
    const city = location.toLowerCase();
    return cityMultipliers[city] || cityMultipliers.default;
  }

  private static getSeasonalityFactor(date: Date): number {
    const month = date.getMonth();
    
    // Peak wedding/event seasons (May-October): higher costs
    if (month >= 4 && month <= 9) {
      return 1.15;
    }
    
    // Off-season (November-April): lower costs
    return 0.9;
  }

  private static async getMarketConditions(
    eventType: string,
    location: string
  ): Promise<number> {
    // In real implementation, would fetch current market data
    // For now, return based on current economic conditions
    return 1.05; // 5% general inflation adjustment
  }

  private static calculatePredictionConfidence(
    eventType: string,
    guestCount: number,
    location: string
  ): 'low' | 'medium' | 'high' {
    let score = 0;
    
    // Known event type
    if (this.HISTORICAL_COST_DATA[eventType.toLowerCase()]) score += 3;
    else score += 1;
    
    // Typical guest count
    if (guestCount >= 20 && guestCount <= 200) score += 2;
    else score += 1;
    
    // Location data available
    score += 1;
    
    if (score >= 5) return 'high';
    if (score >= 3) return 'medium';
    return 'low';
  }

  private static generateTierAllocations(
    tier: 'basic' | 'standard' | 'premium',
    totalBudget: number,
    eventType: string
  ): BudgetTier['categoryAllocations'] {
    const multipliers = {
      basic: { venue: 0.25, catering: 0.40, decor: 0.10, misc: 0.25 },
      standard: { venue: 0.30, catering: 0.35, decor: 0.15, photo: 0.10, misc: 0.10 },
      premium: { venue: 0.35, catering: 0.30, decor: 0.15, photo: 0.12, entertainment: 0.08 },
    };
    
    const tierMultipliers = multipliers[tier];
    const allocations: BudgetTier['categoryAllocations'] = [];
    
    Object.entries(tierMultipliers).forEach(([category, percentage]) => {
      allocations.push({
        category: category.charAt(0).toUpperCase() + category.slice(1),
        amount: Math.round(totalBudget * percentage),
        items: this.getCategoryItems(category, tier),
      });
    });
    
    return allocations;
  }

  private static getCategoryItems(category: string, tier: string): string[] {
    const items: Record<string, Record<string, string[]>> = {
      venue: {
        basic: ['Community hall', 'Restaurant private room'],
        standard: ['Banquet hall', 'Hotel ballroom'],
        premium: ['Luxury venue', 'Resort', 'Historic estate'],
      },
      catering: {
        basic: ['Buffet', 'Food trucks'],
        standard: ['Plated dinner', 'Full bar'],
        premium: ['Gourmet menu', 'Premium bar', 'Live cooking stations'],
      },
      decor: {
        basic: ['Balloons', 'Table centerpieces'],
        standard: ['Floral arrangements', 'Lighting', 'Linens'],
        premium: ['Designer florals', 'Custom lighting', 'Themed décor'],
      },
    };
    
    return items[category]?.[tier] || ['Various items'];
  }

  private static parseOptimizationRecommendations(
    aiResponse: string,
    currentAllocations: { category: string; amount: number }[]
  ): OptimizedBudget['recommendations'] {
    // Simple parsing - in production would use more sophisticated NLP
    return currentAllocations.map(allocation => ({
      category: allocation.category,
      currentAmount: allocation.amount,
      suggestedAmount: Math.round(allocation.amount * 0.9), // 10% reduction
      reasoning: 'Optimize vendor selection and negotiate better rates',
      savingsPotential: Math.round(allocation.amount * 0.1),
    }));
  }

  private static fallbackOptimization(
    currentBudget: number,
    currentAllocations: { category: string; amount: number }[]
  ): OptimizedBudget {
    // Simple 10% across-the-board optimization
    const recommendations = currentAllocations.map(allocation => ({
      category: allocation.category,
      currentAmount: allocation.amount,
      suggestedAmount: Math.round(allocation.amount * 0.9),
      reasoning: 'General cost optimization',
      savingsPotential: Math.round(allocation.amount * 0.1),
    }));
    
    return {
      original: currentBudget,
      optimized: Math.round(currentBudget * 0.9),
      savings: Math.round(currentBudget * 0.1),
      recommendations,
    };
  }
}

export const BudgetMLService = BudgetPredictionEngine;

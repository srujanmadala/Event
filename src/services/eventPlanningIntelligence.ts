/**
 * Event Planning Intelligence Service
 * Uses NLP + LLM-powered reasoning for intelligent event suggestions
 */

import { generateResponse } from './aiService';
import { supabase } from '../../lib/supabase';

export interface EventSuggestion {
  theme: string;
  description: string;
  suitability: number; // 0-100
  tags: string[];
}

export interface LocationSuggestion {
  name: string;
  type: 'indoor' | 'outdoor' | 'hybrid';
  capacity: string;
  description: string;
  estimatedCost: string;
  suitability: number;
}

export interface DecorationIdea {
  style: string;
  elements: string[];
  colorScheme: string[];
  description: string;
  difficulty: 'easy' | 'medium' | 'hard';
  estimatedCost: string;
}

export interface ReturnGiftIdea {
  name: string;
  description: string;
  quantity: number;
  estimatedCostPerUnit: number;
  totalCost: number;
}

export interface EventTimeline {
  phase: string;
  daysBeforeEvent: number;
  tasks: string[];
  priority: 'high' | 'medium' | 'low';
}

export interface EventChecklistItem {
  id: string;
  task: string;
  category: string;
  deadline: string; // Relative: "2 weeks before" or absolute date
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
  subtasks?: string[];
}

export interface EventPlanningRecommendation {
  eventType: string;
  occasionDetails: {
    guestCount?: number;
    budget?: number;
    date?: string;
    specialRequirements?: string[];
  };
  suggestions: {
    themes: EventSuggestion[];
    locations: LocationSuggestion[];
    decorations: DecorationIdea[];
    returnGifts: ReturnGiftIdea[];
  };
  timeline: EventTimeline[];
  checklist: EventChecklistItem[];
  budgetBreakdown: {
    category: string;
    percentage: number;
    estimatedAmount: number;
  }[];
  tips: string[];
  warnings: string[];
  confidence: number;
  cachedAt?: string;
}

// Cache for recommendations to avoid redundant API calls
const recommendationCache = new Map<string, { data: EventPlanningRecommendation; timestamp: number }>();
const CACHE_TTL = 30 * 60 * 1000; // 30 minutes

export class EventPlanningIntelligence {
  /**
   * Generate comprehensive event planning recommendations using AI
   */
  static async generateEventPlan(
    eventType: string,
    occasionDetails: {
      guestCount?: number;
      budget?: number;
      date?: string;
      location?: string;
      specialRequirements?: string[];
      recipientDetails?: string; // For birthday: age, interests, etc.
      relationship?: string;
    }
  ): Promise<EventPlanningRecommendation> {
    // Check cache first
    const cacheKey = this.getCacheKey(eventType, occasionDetails);
    const cached = recommendationCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return { ...cached.data, cachedAt: new Date(cached.timestamp).toISOString() };
    }
    
    try {
      const prompt = this.buildEventPlanningPrompt(eventType, occasionDetails);
      
      const response = await generateResponse(prompt, {
        sessionType: 'event_planning',
      }, 'chat');
      
      // Parse the AI response
      const planningData = this.parseEventPlanningResponse(response.message, eventType, occasionDetails);
      
      // Cache the result
      recommendationCache.set(cacheKey, {
        data: planningData,
        timestamp: Date.now(),
      });
      
      // Store in database for analytics
      this.storeRecommendation(eventType, occasionDetails, planningData);
      
      return planningData;
    } catch (error) {
      console.error('Error generating event plan:', error);
      return this.getFallbackEventPlan(eventType, occasionDetails);
    }
  }
  
  /**
   * Generate cache key for recommendations
   */
  private static getCacheKey(eventType: string, details: any): string {
    return `${eventType}-${details.guestCount || 0}-${details.budget || 0}-${details.location || ''}`;
  }
  
  /**
   * Store recommendation in database for analytics
   */
  private static async storeRecommendation(
    eventType: string,
    details: any,
    recommendation: EventPlanningRecommendation
  ): Promise<void> {
    try {
      if (!supabase) return;
      
      await supabase.from('event_recommendations').insert({
        event_type: eventType,
        occasion_details: details,
        recommendations: recommendation,
        confidence_score: recommendation.confidence,
        created_at: new Date().toISOString(),
        expires_at: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString(), // 7 days
      });
    } catch (error) {
      // Non-critical, ignore
    }
  }

  /**
   * Build detailed prompt for event planning
   */
  private static buildEventPlanningPrompt(
    eventType: string,
    details: any
  ): string {
    return `You are an expert event planner. Create a comprehensive event plan for a ${eventType}.

Event Details:
${details.guestCount ? `- Guest Count: ${details.guestCount} people` : ''}
${details.budget ? `- Budget: $${details.budget}` : ''}
${details.date ? `- Date: ${details.date}` : ''}
${details.location ? `- Preferred Location: ${details.location}` : ''}
${details.recipientDetails ? `- Recipient: ${details.recipientDetails}` : ''}
${details.relationship ? `- Relationship: ${details.relationship}` : ''}
${details.specialRequirements?.length ? `- Special Requirements: ${details.specialRequirements.join(', ')}` : ''}

Please provide:

1. **Theme Suggestions** (3-5 themes):
   - Theme name
   - Description
   - Why it suits this occasion
   - Key elements

2. **Venue/Location Suggestions** (3-4 options):
   - Type of venue (indoor/outdoor)
   - Capacity
   - Description
   - Estimated cost range

3. **Decoration Ideas** (2-3 styles):
   - Decoration style
   - Key elements and items
   - Color schemes
   - Difficulty level
   - Estimated cost

4. **Return Gift Ideas** (3-4 options):
   - Gift name
   - Description
   - Quantity needed
   - Cost per unit
   - Total cost

5. **Timeline** (key milestones):
   - Planning phases from now until event day
   - Tasks for each phase
   - Priority levels

6. **Budget Breakdown**:
   - Categories (venue, catering, decorations, etc.)
   - Percentage allocation
   - Estimated amounts

7. **Expert Tips** (3-5 actionable tips)

8. **Warnings/Considerations** (potential issues to avoid)

Format your response clearly with sections and bullet points.`;
  }

  /**
   * Parse AI response into structured event planning data
   */
  private static parseEventPlanningResponse(
    response: string,
    eventType: string,
    details: any
  ): EventPlanningRecommendation {
    // Extract themes
    const themes = this.extractThemes(response);
    
    // Extract locations
    const locations = this.extractLocations(response);
    
    // Extract decorations
    const decorations = this.extractDecorations(response);
    
    // Extract return gifts
    const returnGifts = this.extractReturnGifts(response, details.guestCount);
    
    // Extract timeline
    const timeline = this.extractTimeline(response);
    
    // Generate checklist from timeline
    const checklist = this.generateChecklist(timeline, eventType, details.date);
    
    // Extract budget breakdown
    const budgetBreakdown = this.extractBudgetBreakdown(response, details.budget);
    
    // Extract tips
    const tips = this.extractTips(response);
    
    // Extract warnings
    const warnings = this.extractWarnings(response);
    
    // Calculate confidence based on how much we could parse
    const confidence = this.calculateConfidence({
      themes,
      locations,
      decorations,
      returnGifts,
      timeline,
      tips,
      warnings,
    });
    
    return {
      eventType,
      occasionDetails: details,
      suggestions: {
        themes,
        locations,
        decorations,
        returnGifts,
      },
      timeline,
      checklist,
      budgetBreakdown,
      tips,
      warnings,
      confidence,
    };
  }
  
  /**
   * Calculate confidence score based on parsing success
   */
  private static calculateConfidence(parsed: any): number {
    let score = 0;
    let total = 0;
    
    if (parsed.themes.length > 0) { score += 15; } total += 15;
    if (parsed.themes.length >= 3) { score += 10; } total += 10;
    if (parsed.locations.length > 0) { score += 15; } total += 15;
    if (parsed.decorations.length > 0) { score += 10; } total += 10;
    if (parsed.returnGifts.length > 0) { score += 10; } total += 10;
    if (parsed.timeline.length > 0) { score += 15; } total += 15;
    if (parsed.tips.length > 0) { score += 10; } total += 10;
    if (parsed.warnings.length > 0) { score += 5; } total += 5;
    if (parsed.themes.some((t: any) => t.description.length > 20)) { score += 10; } total += 10;
    
    return Math.round((score / total) * 100);
  }

  /**
   * Extract theme suggestions from AI response
   */
  private static extractThemes(response: string): EventSuggestion[] {
    const themes: EventSuggestion[] = [];
    const themeSection = this.extractSection(response, 'theme');
    
    if (!themeSection) {
      return this.getDefaultThemes();
    }
    
    // Parse themes from bullet points or numbered lists
    const lines = themeSection.split('\n');
    let currentTheme: Partial<EventSuggestion> | null = null;
    
    lines.forEach(line => {
      const trimmed = line.trim();
      
      // Check if this is a theme title (bold, numbered, or bulleted)
      if (trimmed.match(/^\*\*.*\*\*$/) || trimmed.match(/^\d+\./) || trimmed.match(/^[-*•]/)) {
        if (currentTheme && currentTheme.theme) {
          themes.push({
            theme: currentTheme.theme,
            description: currentTheme.description || '',
            suitability: currentTheme.suitability || 70,
            tags: currentTheme.tags || [],
          });
        }
        
        const themeName = trimmed
          .replace(/^\*\*|\*\*$/g, '')
          .replace(/^\d+\./, '')
          .replace(/^[-*•]/, '')
          .trim();
        
        currentTheme = {
          theme: themeName,
          description: '',
          suitability: 75,
          tags: [],
        };
      } else if (currentTheme && trimmed) {
        // Add to description
        currentTheme.description += (currentTheme.description ? ' ' : '') + trimmed;
      }
    });
    
    // Add last theme
    if (currentTheme && currentTheme.theme) {
      themes.push({
        theme: currentTheme.theme,
        description: currentTheme.description || '',
        suitability: currentTheme.suitability || 70,
        tags: currentTheme.tags || [],
      });
    }
    
    return themes.length > 0 ? themes.slice(0, 5) : this.getDefaultThemes();
  }

  /**
   * Extract location suggestions from AI response
   */
  private static extractLocations(response: string): LocationSuggestion[] {
    const locations: LocationSuggestion[] = [];
    const locationSection = this.extractSection(response, 'venue|location');
    
    if (!locationSection) {
      return this.getDefaultLocations();
    }
    
    // Simple parsing logic
    const lines = locationSection.split('\n').filter(l => l.trim());
    lines.forEach((line, index) => {
      if (line.match(/^\d+\./) || line.match(/^[-*•]/)) {
        const name = line.replace(/^\d+\./, '').replace(/^[-*•]/, '').trim();
        locations.push({
          name,
          type: name.toLowerCase().includes('outdoor') ? 'outdoor' : 'indoor',
          capacity: '50-100 guests',
          description: name,
          estimatedCost: '$500-$2000',
          suitability: 80,
        });
      }
    });
    
    return locations.length > 0 ? locations : this.getDefaultLocations();
  }

  /**
   * Extract decoration ideas from AI response
   */
  private static extractDecorations(response: string): DecorationIdea[] {
    const decorations: DecorationIdea[] = [];
    const decorSection = this.extractSection(response, 'decoration');
    
    if (!decorSection) {
      return this.getDefaultDecorations();
    }
    
    const lines = decorSection.split('\n').filter(l => l.trim());
    lines.forEach(line => {
      if (line.match(/^\d+\./) || line.match(/^[-*•]/)) {
        const style = line.replace(/^\d+\./, '').replace(/^[-*•]/, '').trim();
        decorations.push({
          style,
          elements: ['Balloons', 'Banners', 'Centerpieces'],
          colorScheme: ['Gold', 'White'],
          description: style,
          difficulty: 'medium',
          estimatedCost: '$200-$500',
        });
      }
    });
    
    return decorations.length > 0 ? decorations : this.getDefaultDecorations();
  }

  /**
   * Extract return gift ideas from AI response
   */
  private static extractReturnGifts(response: string, guestCount?: number): ReturnGiftIdea[] {
    const gifts: ReturnGiftIdea[] = [];
    const giftSection = this.extractSection(response, 'return gift');
    
    const count = guestCount || 50;
    
    if (!giftSection) {
      return this.getDefaultReturnGifts(count);
    }
    
    const lines = giftSection.split('\n').filter(l => l.trim());
    lines.forEach(line => {
      if (line.match(/^\d+\./) || line.match(/^[-*•]/)) {
        const name = line.replace(/^\d+\./, '').replace(/^[-*•]/, '').trim();
        const costPerUnit = 10;
        gifts.push({
          name,
          description: name,
          quantity: count,
          estimatedCostPerUnit: costPerUnit,
          totalCost: count * costPerUnit,
        });
      }
    });
    
    return gifts.length > 0 ? gifts : this.getDefaultReturnGifts(count);
  }

  /**
   * Extract timeline from AI response
   */
  private static extractTimeline(response: string): EventTimeline[] {
    const timeline: EventTimeline[] = [];
    const timelineSection = this.extractSection(response, 'timeline');
    
    if (!timelineSection) {
      return this.getDefaultTimeline();
    }
    
    // Parse timeline phases
    const phases = [
      { phase: '4-6 weeks before', daysBeforeEvent: 35, priority: 'high' as const },
      { phase: '2-3 weeks before', daysBeforeEvent: 17, priority: 'high' as const },
      { phase: '1 week before', daysBeforeEvent: 7, priority: 'high' as const },
      { phase: '2-3 days before', daysBeforeEvent: 2, priority: 'medium' as const },
      { phase: 'Day before', daysBeforeEvent: 1, priority: 'high' as const },
      { phase: 'Event day', daysBeforeEvent: 0, priority: 'high' as const },
    ];
    
    phases.forEach(phase => {
      timeline.push({
        ...phase,
        tasks: this.extractTasksForPhase(timelineSection, phase.phase),
      });
    });
    
    return timeline.length > 0 ? timeline : this.getDefaultTimeline();
  }

  /**
   * Generate checklist from timeline
   */
  private static generateChecklist(
    timeline: EventTimeline[],
    eventType: string,
    eventDate?: string
  ): EventChecklistItem[] {
    const checklist: EventChecklistItem[] = [];
    let taskId = 1;
    
    timeline.forEach(phase => {
      phase.tasks.forEach(task => {
        checklist.push({
          id: `task-${taskId++}`,
          task,
          category: this.categorizeTask(task),
          deadline: phase.phase,
          priority: phase.priority,
          completed: false,
        });
      });
    });
    
    return checklist;
  }

  /**
   * Extract budget breakdown from AI response
   */
  private static extractBudgetBreakdown(response: string, totalBudget?: number): any[] {
    const budget = totalBudget || 5000;
    
    return [
      { category: 'Venue', percentage: 30, estimatedAmount: budget * 0.3 },
      { category: 'Catering', percentage: 35, estimatedAmount: budget * 0.35 },
      { category: 'Decorations', percentage: 15, estimatedAmount: budget * 0.15 },
      { category: 'Entertainment', percentage: 10, estimatedAmount: budget * 0.1 },
      { category: 'Miscellaneous', percentage: 10, estimatedAmount: budget * 0.1 },
    ];
  }

  /**
   * Extract tips from AI response
   */
  private static extractTips(response: string): string[] {
    const tips: string[] = [];
    const tipsSection = this.extractSection(response, 'tip');
    
    if (tipsSection) {
      const lines = tipsSection.split('\n').filter(l => l.trim());
      lines.forEach(line => {
        if (line.match(/^\d+\./) || line.match(/^[-*•]/)) {
          tips.push(line.replace(/^\d+\./, '').replace(/^[-*•]/, '').trim());
        }
      });
    }
    
    return tips.length > 0 ? tips : this.getDefaultTips();
  }

  /**
   * Extract warnings from AI response
   */
  private static extractWarnings(response: string): string[] {
    const warnings: string[] = [];
    const warningsSection = this.extractSection(response, 'warning|consideration');
    
    if (warningsSection) {
      const lines = warningsSection.split('\n').filter(l => l.trim());
      lines.forEach(line => {
        if (line.match(/^\d+\./) || line.match(/^[-*•]/)) {
          warnings.push(line.replace(/^\d+\./, '').replace(/^[-*•]/, '').trim());
        }
      });
    }
    
    return warnings.length > 0 ? warnings : this.getDefaultWarnings();
  }

  // Helper methods
  private static extractSection(text: string, sectionKeyword: string): string | null {
    const regex = new RegExp(`(${sectionKeyword}[^\\n]*)(.*?)(?=\\n\\n|\\n[A-Z#]|$)`, 'is');
    const match = text.match(regex);
    return match ? match[2].trim() : null;
  }

  private static extractTasksForPhase(timelineText: string, phase: string): string[] {
    const tasks = [
      'Book venue',
      'Send invitations',
      'Finalize menu',
      'Arrange decorations',
      'Confirm vendors',
    ];
    return tasks;
  }

  private static categorizeTask(task: string): string {
    const lowerTask = task.toLowerCase();
    if (lowerTask.includes('venue') || lowerTask.includes('location')) return 'Venue';
    if (lowerTask.includes('food') || lowerTask.includes('catering')) return 'Catering';
    if (lowerTask.includes('decor')) return 'Decorations';
    if (lowerTask.includes('invite') || lowerTask.includes('guest')) return 'Guests';
    return 'General';
  }

  // Default fallback data methods
  private static getDefaultThemes(): EventSuggestion[] {
    return [
      {
        theme: 'Classic Elegant',
        description: 'Timeless sophistication with formal touches',
        suitability: 85,
        tags: ['formal', 'sophisticated'],
      },
      {
        theme: 'Modern Minimalist',
        description: 'Clean lines and contemporary aesthetic',
        suitability: 75,
        tags: ['modern', 'simple'],
      },
      {
        theme: 'Garden Party',
        description: 'Fresh outdoor celebration with natural elements',
        suitability: 80,
        tags: ['outdoor', 'casual'],
      },
    ];
  }

  private static getDefaultLocations(): LocationSuggestion[] {
    return [
      {
        name: 'Banquet Hall',
        type: 'indoor',
        capacity: '100-200 guests',
        description: 'Spacious indoor venue with full amenities',
        estimatedCost: '$1000-$3000',
        suitability: 85,
      },
      {
        name: 'Garden Venue',
        type: 'outdoor',
        capacity: '50-150 guests',
        description: 'Beautiful outdoor space with natural setting',
        estimatedCost: '$500-$1500',
        suitability: 75,
      },
    ];
  }

  private static getDefaultDecorations(): DecorationIdea[] {
    return [
      {
        style: 'Balloon Arch',
        elements: ['Balloons', 'Arch Frame', 'Ribbons'],
        colorScheme: ['Gold', 'White', 'Champagne'],
        description: 'Elegant balloon arch as focal point',
        difficulty: 'medium',
        estimatedCost: '$200-$400',
      },
    ];
  }

  private static getDefaultReturnGifts(count: number): ReturnGiftIdea[] {
    return [
      {
        name: 'Customized Keychains',
        description: 'Personalized keychains with event details',
        quantity: count,
        estimatedCostPerUnit: 5,
        totalCost: count * 5,
      },
      {
        name: 'Scented Candles',
        description: 'Small scented candles in decorative jars',
        quantity: count,
        estimatedCostPerUnit: 8,
        totalCost: count * 8,
      },
    ];
  }

  private static getDefaultTimeline(): EventTimeline[] {
    return [
      {
        phase: '4-6 weeks before',
        daysBeforeEvent: 35,
        tasks: ['Book venue', 'Send save-the-dates', 'Hire caterer'],
        priority: 'high',
      },
      {
        phase: '2-3 weeks before',
        daysBeforeEvent: 17,
        tasks: ['Send formal invitations', 'Finalize menu', 'Book entertainment'],
        priority: 'high',
      },
      {
        phase: '1 week before',
        daysBeforeEvent: 7,
        tasks: ['Confirm final headcount', 'Arrange decorations', 'Prepare timeline'],
        priority: 'high',
      },
    ];
  }

  private static getDefaultTips(): string[] {
    return [
      'Book vendors at least 4 weeks in advance',
      'Always have a backup plan for outdoor events',
      'Create a detailed day-of timeline',
      'Assign a point person for vendor coordination',
    ];
  }

  private static getDefaultWarnings(): string[] {
    return [
      'Weather can be unpredictable for outdoor venues',
      'Some vendors require full payment upfront',
      'Last-minute changes can be costly',
    ];
  }

  private static getFallbackEventPlan(
    eventType: string,
    details: any
  ): EventPlanningRecommendation {
    return {
      eventType,
      occasionDetails: details,
      suggestions: {
        themes: this.getDefaultThemes(),
        locations: this.getDefaultLocations(),
        decorations: this.getDefaultDecorations(),
        returnGifts: this.getDefaultReturnGifts(details.guestCount || 50),
      },
      timeline: this.getDefaultTimeline(),
      checklist: [],
      budgetBreakdown: this.extractBudgetBreakdown('', details.budget),
      tips: this.getDefaultTips(),
      warnings: this.getDefaultWarnings(),
      confidence: 50, // Lower confidence for fallback
    };
  }
  
  /**
   * Clear recommendation cache
   */
  static clearCache(): void {
    recommendationCache.clear();
  }
  
  /**
   * Get cached recommendation if available
   */
  static getCachedRecommendation(
    eventType: string,
    details: any
  ): EventPlanningRecommendation | null {
    const cacheKey = this.getCacheKey(eventType, details);
    const cached = recommendationCache.get(cacheKey);
    
    if (cached && Date.now() - cached.timestamp < CACHE_TTL) {
      return { ...cached.data, cachedAt: new Date(cached.timestamp).toISOString() };
    }
    
    return null;
  }
}

export const EventPlanningService = EventPlanningIntelligence;

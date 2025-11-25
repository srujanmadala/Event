import { supabase } from '../../lib/supabase';
import { AIService } from './aiService';

export interface ChecklistItem {
  id: string;
  eventId: string;
  title: string;
  description?: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in_progress' | 'completed';
  dueDate?: string;
  assignedTo?: string;
  estimatedCost?: number;
  actualCost?: number;
  vendorId?: string;
  notes?: string;
  order: number;
  createdAt: string;
  completedAt?: string;
}

export interface ChecklistTemplate {
  occasionType: string;
  items: Omit<ChecklistItem, 'id' | 'eventId' | 'createdAt'>[];
}

export const ChecklistService = {
  /**
   * Auto-generate checklist based on event details
   */
  async generateChecklist(
    eventId: string,
    occasionType: string,
    eventDate: string,
    budget: number,
    guestCount: number
  ): Promise<ChecklistItem[]> {
    try {
      // Get AI-powered checklist suggestions
      const aiSuggestions = await this.getAIChecklistSuggestions(
        occasionType,
        eventDate,
        budget,
        guestCount
      );

      // Combine with template
      const template = this.getChecklistTemplate(occasionType);
      const items = [...template.items, ...aiSuggestions];

      // Create checklist items in database
      if (supabase) {
        const checklistItems = items.map((item, index) => ({
          ...item,
          event_id: eventId,
          order: index,
          created_at: new Date().toISOString(),
        }));

        const { data, error } = await supabase
          .from('checklist_items')
          .insert(checklistItems)
          .select();

        if (error) throw error;
        return data || [];
      }

      // Return mock data if no database
      return items.map((item, index) => ({
        ...item,
        id: `item-${index}`,
        eventId,
        createdAt: new Date().toISOString(),
      }));
    } catch (error) {
      console.error('Error generating checklist:', error);
      return this.getFallbackChecklist(eventId, occasionType);
    }
  },

  /**
   * Get AI-powered checklist suggestions
   */
  async getAIChecklistSuggestions(
    occasionType: string,
    eventDate: string,
    budget: number,
    guestCount: number
  ): Promise<Partial<ChecklistItem>[]> {
    try {
      const daysUntilEvent = Math.ceil(
        (new Date(eventDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
      );

      const prompt = `Generate a detailed event planning checklist for:
- Event Type: ${occasionType}
- Days Until Event: ${daysUntilEvent}
- Budget: $${budget}
- Guests: ${guestCount}

Provide 5-10 specific, actionable tasks with priorities and timing.`;

      const response = await AIService.generateResponse(
        [{ id: '1', role: 'user', content: prompt, timestamp: new Date().toISOString() }],
        { occasionType, budget, guestCount },
        'event_planning'
      );

      // Parse AI response (simplified)
      return [];
    } catch (error) {
      console.error('Error getting AI suggestions:', error);
      return [];
    }
  },

  /**
   * Get checklist template by occasion type
   */
  getChecklistTemplate(occasionType: string): ChecklistTemplate {
    const templates: Record<string, ChecklistTemplate> = {
      wedding: {
        occasionType: 'wedding',
        items: [
          {
            title: 'Book Venue',
            description: 'Reserve ceremony and reception venue',
            category: 'venue',
            priority: 'high',
            status: 'pending',
            estimatedCost: 5000,
            order: 1,
          },
          {
            title: 'Hire Photographer',
            description: 'Book professional wedding photographer',
            category: 'photography',
            priority: 'high',
            status: 'pending',
            estimatedCost: 2000,
            order: 2,
          },
          {
            title: 'Select Catering',
            description: 'Choose menu and finalize catering',
            category: 'catering',
            priority: 'high',
            status: 'pending',
            estimatedCost: 4000,
            order: 3,
          },
          {
            title: 'Order Flowers',
            description: 'Bouquets, centerpieces, and decorations',
            category: 'flowers',
            priority: 'medium',
            status: 'pending',
            estimatedCost: 800,
            order: 4,
          },
          {
            title: 'Book Entertainment',
            description: 'DJ or live band for reception',
            category: 'entertainment',
            priority: 'medium',
            status: 'pending',
            estimatedCost: 1500,
            order: 5,
          },
          {
            title: 'Send Invitations',
            description: 'Design and mail wedding invitations',
            category: 'miscellaneous',
            priority: 'high',
            status: 'pending',
            estimatedCost: 300,
            order: 6,
          },
          {
            title: 'Arrange Transportation',
            description: 'Book limo or transportation for wedding party',
            category: 'transportation',
            priority: 'low',
            status: 'pending',
            estimatedCost: 500,
            order: 7,
          },
          {
            title: 'Plan Decorations',
            description: 'Finalize venue decoration theme',
            category: 'decorations',
            priority: 'medium',
            status: 'pending',
            estimatedCost: 600,
            order: 8,
          },
        ],
      },
      birthday: {
        occasionType: 'birthday',
        items: [
          {
            title: 'Book Venue',
            description: 'Reserve party venue or space',
            category: 'venue',
            priority: 'high',
            status: 'pending',
            estimatedCost: 500,
            order: 1,
          },
          {
            title: 'Order Cake',
            description: 'Custom birthday cake',
            category: 'catering',
            priority: 'high',
            status: 'pending',
            estimatedCost: 150,
            order: 2,
          },
          {
            title: 'Plan Catering',
            description: 'Food and beverages for guests',
            category: 'catering',
            priority: 'high',
            status: 'pending',
            estimatedCost: 800,
            order: 3,
          },
          {
            title: 'Hire Photographer',
            description: 'Capture party moments',
            category: 'photography',
            priority: 'medium',
            status: 'pending',
            estimatedCost: 300,
            order: 4,
          },
          {
            title: 'Book Entertainment',
            description: 'DJ, games, or activities',
            category: 'entertainment',
            priority: 'medium',
            status: 'pending',
            estimatedCost: 400,
            order: 5,
          },
          {
            title: 'Buy Decorations',
            description: 'Balloons, banners, and party supplies',
            category: 'decorations',
            priority: 'medium',
            status: 'pending',
            estimatedCost: 200,
            order: 6,
          },
          {
            title: 'Send Invitations',
            description: 'Digital or physical invites',
            category: 'miscellaneous',
            priority: 'high',
            status: 'pending',
            estimatedCost: 50,
            order: 7,
          },
        ],
      },
    };

    return templates[occasionType] || templates.birthday;
  },

  /**
   * Fallback checklist
   */
  getFallbackChecklist(eventId: string, occasionType: string): ChecklistItem[] {
    const template = this.getChecklistTemplate(occasionType);
    return template.items.map((item, index) => ({
      ...item,
      id: `item-${index}`,
      eventId,
      createdAt: new Date().toISOString(),
    }));
  },

  /**
   * Update checklist item
   */
  async updateChecklistItem(
    itemId: string,
    updates: Partial<ChecklistItem>
  ): Promise<ChecklistItem | null> {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from('checklist_items')
        .update(updates)
        .eq('id', itemId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error updating checklist item:', error);
      return null;
    }
  },

  /**
   * Add custom checklist item
   */
  async addChecklistItem(item: Omit<ChecklistItem, 'id' | 'createdAt'>): Promise<ChecklistItem | null> {
    if (!supabase) return null;

    try {
      const { data, error } = await supabase
        .from('checklist_items')
        .insert({
          ...item,
          created_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding checklist item:', error);
      return null;
    }
  },

  /**
   * Delete checklist item
   */
  async deleteChecklistItem(itemId: string): Promise<boolean> {
    if (!supabase) return false;

    try {
      const { error } = await supabase
        .from('checklist_items')
        .delete()
        .eq('id', itemId);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting checklist item:', error);
      return false;
    }
  },

  /**
   * Get checklist for event
   */
  async getEventChecklist(eventId: string): Promise<ChecklistItem[]> {
    if (!supabase) {
      return this.getFallbackChecklist(eventId, 'birthday');
    }

    try {
      const { data, error } = await supabase
        .from('checklist_items')
        .select('*')
        .eq('event_id', eventId)
        .order('order', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error fetching checklist:', error);
      return [];
    }
  },

  /**
   * AI-powered checklist adjustment
   * Dynamically adjusts checklist based on budget changes, progress, etc.
   */
  async adjustChecklistDynamically(
    eventId: string,
    currentBudget: number,
    spentAmount: number,
    completedItems: number,
    totalItems: number
  ): Promise<{
    suggestions: string[];
    adjustedItems: Partial<ChecklistItem>[];
    warnings: string[];
  }> {
    const remainingBudget = currentBudget - spentAmount;
    const progress = (completedItems / totalItems) * 100;

    const suggestions: string[] = [];
    const adjustedItems: Partial<ChecklistItem>[] = [];
    const warnings: string[] = [];

    // Budget-based adjustments
    if (remainingBudget < currentBudget * 0.2) {
      warnings.push('Budget running low! Consider prioritizing essential items.');
      suggestions.push('Focus on high-priority tasks');
      suggestions.push('Look for cost-effective alternatives');
    }

    // Progress-based adjustments
    if (progress < 30 && totalItems > 5) {
      suggestions.push('You\'re behind schedule. Consider delegating tasks.');
    } else if (progress > 70) {
      suggestions.push('Great progress! Focus on final details.');
    }

    return { suggestions, adjustedItems, warnings };
  },
};

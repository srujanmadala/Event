import { supabase } from '../../lib/supabase';

export interface BudgetCategory {
  id: string;
  name: string;
  allocated: number;
  spent: number;
  percentage: number;
  color: string;
  icon: string;
  priority: 'high' | 'medium' | 'low';
}

export interface BudgetAllocation {
  venue: number;
  catering: number;
  photography: number;
  entertainment: number;
  flowers: number;
  decorations: number;
  transportation: number;
  miscellaneous: number;
}

export interface BudgetRecommendation {
  eventType: string;
  guestCount: number;
  totalBudget: number;
  allocation: BudgetAllocation;
  tips: string[];
  warnings: string[];
}

export interface Expense {
  id: string;
  event_id: string;
  category: string;
  vendor_name?: string;
  description: string;
  amount: number;
  date: string;
  status: 'pending' | 'paid' | 'overdue';
  receipt_url?: string;
  notes?: string;
}

export class BudgetService {
  // Default budget allocations by event type
  private static readonly DEFAULT_ALLOCATIONS: Record<string, BudgetAllocation> = {
    wedding: {
      venue: 40,
      catering: 30,
      photography: 10,
      entertainment: 8,
      flowers: 5,
      decorations: 3,
      transportation: 2,
      miscellaneous: 2,
    },
    birthday: {
      venue: 25,
      catering: 35,
      photography: 8,
      entertainment: 15,
      flowers: 5,
      decorations: 8,
      transportation: 2,
      miscellaneous: 2,
    },
    corporate: {
      venue: 35,
      catering: 40,
      photography: 5,
      entertainment: 10,
      flowers: 2,
      decorations: 5,
      transportation: 1,
      miscellaneous: 2,
    },
    anniversary: {
      venue: 30,
      catering: 35,
      photography: 12,
      entertainment: 10,
      flowers: 8,
      decorations: 3,
      transportation: 1,
      miscellaneous: 1,
    },
  };

  // Get budget recommendations based on event type and details
  static getBudgetRecommendation(
    eventType: string,
    totalBudget: number,
    guestCount: number
  ): BudgetRecommendation {
    const allocation = this.DEFAULT_ALLOCATIONS[eventType.toLowerCase()] || this.DEFAULT_ALLOCATIONS.birthday;
    
    const tips = this.generateBudgetTips(eventType, totalBudget, guestCount);
    const warnings = this.generateBudgetWarnings(totalBudget, guestCount);

    return {
      eventType,
      guestCount,
      totalBudget,
      allocation,
      tips,
      warnings,
    };
  }

  // Generate budget categories with allocated amounts
  static generateBudgetCategories(
    totalBudget: number,
    allocation: BudgetAllocation
  ): BudgetCategory[] {
    const categories: BudgetCategory[] = [
      {
        id: 'venue',
        name: 'Venue',
        allocated: (totalBudget * allocation.venue) / 100,
        spent: 0,
        percentage: allocation.venue,
        color: '#5C6BC0',
        icon: 'business-outline',
        priority: 'high',
      },
      {
        id: 'catering',
        name: 'Catering',
        allocated: (totalBudget * allocation.catering) / 100,
        spent: 0,
        percentage: allocation.catering,
        color: '#FF9800',
        icon: 'restaurant-outline',
        priority: 'high',
      },
      {
        id: 'photography',
        name: 'Photography',
        allocated: (totalBudget * allocation.photography) / 100,
        spent: 0,
        percentage: allocation.photography,
        color: '#4CAF50',
        icon: 'camera-outline',
        priority: 'medium',
      },
      {
        id: 'entertainment',
        name: 'Entertainment',
        allocated: (totalBudget * allocation.entertainment) / 100,
        spent: 0,
        percentage: allocation.entertainment,
        color: '#E91E63',
        icon: 'musical-notes-outline',
        priority: 'medium',
      },
      {
        id: 'flowers',
        name: 'Flowers',
        allocated: (totalBudget * allocation.flowers) / 100,
        spent: 0,
        percentage: allocation.flowers,
        color: '#9C27B0',
        icon: 'flower-outline',
        priority: 'low',
      },
      {
        id: 'decorations',
        name: 'Decorations',
        allocated: (totalBudget * allocation.decorations) / 100,
        spent: 0,
        percentage: allocation.decorations,
        color: '#FF5722',
        icon: 'color-palette-outline',
        priority: 'low',
      },
      {
        id: 'transportation',
        name: 'Transportation',
        allocated: (totalBudget * allocation.transportation) / 100,
        spent: 0,
        percentage: allocation.transportation,
        color: '#607D8B',
        icon: 'car-outline',
        priority: 'low',
      },
      {
        id: 'miscellaneous',
        name: 'Miscellaneous',
        allocated: (totalBudget * allocation.miscellaneous) / 100,
        spent: 0,
        percentage: allocation.miscellaneous,
        color: '#795548',
        icon: 'ellipsis-horizontal-outline',
        priority: 'low',
      },
    ];

    return categories;
  }

  // Generate budget tips based on event details
  private static generateBudgetTips(eventType: string, totalBudget: number, guestCount: number): string[] {
    const tips: string[] = [];
    const perPersonBudget = totalBudget / guestCount;

    // General tips
    tips.push('Book vendors early to secure better rates');
    tips.push('Always add 10-15% buffer for unexpected expenses');
    
    // Budget-specific tips
    if (perPersonBudget < 50) {
      tips.push('Consider DIY decorations to save costs');
      tips.push('Look for package deals from vendors');
    } else if (perPersonBudget > 200) {
      tips.push('Consider premium vendors for better quality');
      tips.push('Add special touches like welcome gifts');
    }

    // Event-specific tips
    switch (eventType.toLowerCase()) {
      case 'wedding':
        tips.push('Venue and catering typically take 70% of budget');
        tips.push('Consider off-season dates for better pricing');
        break;
      case 'birthday':
        tips.push('Entertainment is key for memorable birthdays');
        tips.push('Consider themed decorations for impact');
        break;
      case 'corporate':
        tips.push('Focus budget on venue and catering quality');
        tips.push('Professional photography is worth the investment');
        break;
    }

    return tips.slice(0, 5); // Return top 5 tips
  }

  // Generate budget warnings
  private static generateBudgetWarnings(totalBudget: number, guestCount: number): string[] {
    const warnings: string[] = [];
    const perPersonBudget = totalBudget / guestCount;

    if (perPersonBudget < 30) {
      warnings.push('Budget may be too low for quality vendors');
    }

    if (guestCount > 200 && totalBudget < 10000) {
      warnings.push('Large guest count with limited budget - consider reducing guest list');
    }

    if (totalBudget > 50000) {
      warnings.push('High budget - ensure you track expenses carefully');
    }

    return warnings;
  }

  // Save expense to database
  static async addExpense(expense: Omit<Expense, 'id'>): Promise<Expense | null> {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .insert(expense)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      console.error('Error adding expense:', error);
      return null;
    }
  }

  // Get expenses for an event
  static async getEventExpenses(eventId: string): Promise<Expense[]> {
    try {
      const { data, error } = await supabase
        .from('expenses')
        .select('*')
        .eq('event_id', eventId)
        .order('date', { ascending: false });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting expenses:', error);
      return [];
    }
  }

  // Update expense
  static async updateExpense(expenseId: string, updates: Partial<Expense>): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('expenses')
        .update(updates)
        .eq('id', expenseId);

      return !error;
    } catch (error) {
      console.error('Error updating expense:', error);
      return false;
    }
  }

  // Calculate budget summary
  static calculateBudgetSummary(
    totalBudget: number,
    expenses: Expense[]
  ): {
    totalSpent: number;
    remaining: number;
    percentageUsed: number;
    categoryBreakdown: Record<string, { spent: number; allocated: number }>;
  } {
    const totalSpent = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    const remaining = totalBudget - totalSpent;
    const percentageUsed = (totalSpent / totalBudget) * 100;

    const categoryBreakdown: Record<string, { spent: number; allocated: number }> = {};
    
    // Group expenses by category
    expenses.forEach(expense => {
      if (!categoryBreakdown[expense.category]) {
        categoryBreakdown[expense.category] = { spent: 0, allocated: 0 };
      }
      categoryBreakdown[expense.category].spent += expense.amount;
    });

    return {
      totalSpent,
      remaining,
      percentageUsed,
      categoryBreakdown,
    };
  }

  // Get budget alerts
  static getBudgetAlerts(
    categories: BudgetCategory[],
    expenses: Expense[]
  ): Array<{
    type: 'warning' | 'danger' | 'info';
    category: string;
    message: string;
  }> {
    const alerts: Array<{
      type: 'warning' | 'danger' | 'info';
      category: string;
      message: string;
    }> = [];

    categories.forEach(category => {
      const categoryExpenses = expenses.filter(e => e.category === category.id);
      const spent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
      const percentageUsed = (spent / category.allocated) * 100;

      if (percentageUsed > 100) {
        alerts.push({
          type: 'danger',
          category: category.name,
          message: `Over budget by $${(spent - category.allocated).toFixed(2)}`,
        });
      } else if (percentageUsed > 80) {
        alerts.push({
          type: 'warning',
          category: category.name,
          message: `${percentageUsed.toFixed(0)}% of budget used`,
        });
      } else if (percentageUsed < 20 && category.priority === 'high') {
        alerts.push({
          type: 'info',
          category: category.name,
          message: 'Consider allocating more budget to this important category',
        });
      }
    });

    return alerts;
  }
}
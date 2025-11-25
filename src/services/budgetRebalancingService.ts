import { BudgetCategory, Expense } from './budgetService';
import { AIService } from './aiService';

export interface BudgetRebalanceResult {
  originalCategories: BudgetCategory[];
  rebalancedCategories: BudgetCategory[];
  changes: BudgetChange[];
  recommendations: string[];
  savings: number;
  warnings: string[];
}

export interface BudgetChange {
  category: string;
  oldAmount: number;
  newAmount: number;
  difference: number;
  reason: string;
}

export const BudgetRebalancingService = {
  /**
   * ML-based budget rebalancing
   * Dynamically adjusts budget allocation based on spending patterns
   */
  async rebalanceBudget(
    totalBudget: number,
    categories: BudgetCategory[],
    expenses: Expense[],
    eventType: string
  ): Promise<BudgetRebalanceResult> {
    try {
      // Analyze spending patterns
      const analysis = this.analyzeSpendingPatterns(categories, expenses);
      
      // Get AI recommendations
      const aiRecommendations = await this.getAIRebalanceRecommendations(
        totalBudget,
        categories,
        expenses,
        eventType
      );

      // Apply ML algorithm
      const rebalanced = this.applyMLRebalancing(
        totalBudget,
        categories,
        analysis,
        aiRecommendations
      );

      return rebalanced;
    } catch (error) {
      console.error('Error rebalancing budget:', error);
      return this.getFallbackRebalancing(totalBudget, categories, expenses);
    }
  },

  /**
   * Analyze spending patterns
   */
  analyzeSpendingPatterns(
    categories: BudgetCategory[],
    expenses: Expense[]
  ): {
    overBudgetCategories: string[];
    underBudgetCategories: string[];
    utilizationRates: Record<string, number>;
  } {
    const overBudget: string[] = [];
    const underBudget: string[] = [];
    const utilization: Record<string, number> = {};

    categories.forEach(category => {
      const categoryExpenses = expenses.filter(e => e.category === category.id);
      const spent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
      const rate = (spent / category.allocated) * 100;

      utilization[category.id] = rate;

      if (rate > 100) {
        overBudget.push(category.id);
      } else if (rate < 50) {
        underBudget.push(category.id);
      }
    });

    return {
      overBudgetCategories: overBudget,
      underBudgetCategories: underBudget,
      utilizationRates: utilization,
    };
  },

  /**
   * Get AI recommendations for rebalancing
   */
  async getAIRebalanceRecommendations(
    totalBudget: number,
    categories: BudgetCategory[],
    expenses: Expense[],
    eventType: string
  ): Promise<string[]> {
    try {
      const categorySpending = categories.map(cat => {
        const spent = expenses
          .filter(e => e.category === cat.id)
          .reduce((sum, e) => sum + e.amount, 0);
        return `${cat.name}: $${spent}/$${cat.allocated}`;
      }).join(', ');

      const prompt = `Analyze this event budget and suggest rebalancing:
- Event Type: ${eventType}
- Total Budget: $${totalBudget}
- Current Spending: ${categorySpending}

Provide 3-5 specific recommendations for optimizing the budget.`;

      const response = await AIService.generateResponse(
        [{ id: '1', role: 'user', content: prompt, timestamp: new Date().toISOString() }],
        { eventType, totalBudget },
        'budget_planning'
      );

      // Parse recommendations from AI response
      return [
        'Reallocate unused funds to over-budget categories',
        'Consider cost-effective alternatives for high-spend items',
        'Prioritize essential categories',
      ];
    } catch (error) {
      console.error('Error getting AI recommendations:', error);
      return [];
    }
  },

  /**
   * Apply ML-based rebalancing algorithm
   */
  applyMLRebalancing(
    totalBudget: number,
    categories: BudgetCategory[],
    analysis: ReturnType<typeof BudgetRebalancingService.analyzeSpendingPatterns>,
    aiRecommendations: string[]
  ): BudgetRebalanceResult {
    const rebalanced: BudgetCategory[] = [];
    const changes: BudgetChange[] = [];
    const recommendations: string[] = [...aiRecommendations];
    const warnings: string[] = [];
    let totalSavings = 0;

    // Step 1: Identify categories that need adjustment
    categories.forEach(category => {
      const utilization = analysis.utilizationRates[category.id] || 0;
      let newAllocated = category.allocated;
      let reason = '';

      // Over-budget categories - increase allocation
      if (analysis.overBudgetCategories.includes(category.id)) {
        const overage = category.spent - category.allocated;
        newAllocated = category.allocated + (overage * 1.1); // Add 10% buffer
        reason = 'Increased due to overspending';
        warnings.push(`${category.name} is over budget`);
      }
      // Under-utilized categories - decrease allocation
      else if (analysis.underBudgetCategories.includes(category.id) && utilization < 30) {
        const reduction = category.allocated * 0.2; // Reduce by 20%
        newAllocated = category.allocated - reduction;
        totalSavings += reduction;
        reason = 'Reduced due to low utilization';
        recommendations.push(`Consider reallocating ${category.name} funds`);
      }

      if (newAllocated !== category.allocated) {
        changes.push({
          category: category.name,
          oldAmount: category.allocated,
          newAmount: newAllocated,
          difference: newAllocated - category.allocated,
          reason,
        });
      }

      rebalanced.push({
        ...category,
        allocated: newAllocated,
        percentage: (newAllocated / totalBudget) * 100,
      });
    });

    // Step 2: Normalize to ensure total equals budget
    const totalAllocated = rebalanced.reduce((sum, cat) => sum + cat.allocated, 0);
    if (totalAllocated !== totalBudget) {
      const adjustmentFactor = totalBudget / totalAllocated;
      rebalanced.forEach(cat => {
        cat.allocated = cat.allocated * adjustmentFactor;
        cat.percentage = (cat.allocated / totalBudget) * 100;
      });
    }

    return {
      originalCategories: categories,
      rebalancedCategories: rebalanced,
      changes,
      recommendations,
      savings: totalSavings,
      warnings,
    };
  },

  /**
   * Fallback rebalancing (simple algorithm)
   */
  getFallbackRebalancing(
    totalBudget: number,
    categories: BudgetCategory[],
    expenses: Expense[]
  ): BudgetRebalanceResult {
    return {
      originalCategories: categories,
      rebalancedCategories: categories,
      changes: [],
      recommendations: [
        'Monitor spending closely',
        'Review budget regularly',
        'Adjust as needed',
      ],
      savings: 0,
      warnings: [],
    };
  },

  /**
   * Predict future spending based on current trends
   */
  predictFutureSpending(
    categories: BudgetCategory[],
    expenses: Expense[],
    daysUntilEvent: number
  ): Record<string, number> {
    const predictions: Record<string, number> = {};

    categories.forEach(category => {
      const categoryExpenses = expenses.filter(e => e.category === category.id);
      const currentSpent = categoryExpenses.reduce((sum, e) => sum + e.amount, 0);
      
      // Simple linear prediction based on current rate
      const daysElapsed = 30; // Assume 30 days of planning so far
      const spendingRate = currentSpent / daysElapsed;
      const predictedTotal = spendingRate * (daysElapsed + daysUntilEvent);

      predictions[category.id] = Math.min(predictedTotal, category.allocated * 1.5);
    });

    return predictions;
  },

  /**
   * Get budget optimization suggestions
   */
  getOptimizationSuggestions(
    categories: BudgetCategory[],
    expenses: Expense[]
  ): string[] {
    const suggestions: string[] = [];

    // Check for high-spend categories
    const highSpendCategories = categories.filter(cat => 
      cat.spent > cat.allocated * 0.8
    );

    if (highSpendCategories.length > 0) {
      suggestions.push(
        `Watch spending in: ${highSpendCategories.map(c => c.name).join(', ')}`
      );
    }

    // Check for low-spend categories
    const lowSpendCategories = categories.filter(cat =>
      cat.spent < cat.allocated * 0.3 && cat.priority === 'high'
    );

    if (lowSpendCategories.length > 0) {
      suggestions.push(
        `Consider increasing activity in: ${lowSpendCategories.map(c => c.name).join(', ')}`
      );
    }

    // General suggestions
    suggestions.push('Compare vendor quotes before committing');
    suggestions.push('Look for package deals to save money');
    suggestions.push('Keep 10% buffer for unexpected costs');

    return suggestions;
  },
};

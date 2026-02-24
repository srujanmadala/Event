/**
 * Smart Reminder Optimization Service
 * Uses time-series tracking and ML to optimize notification timing
 * Learns user behavior patterns to send reminders at optimal times
 */

import { supabase } from '../../../lib/supabase';

export interface UserBehaviorPattern {
  userId: string;
  avgResponseTime: number; // in hours
  preferredTimeOfDay: 'morning' | 'afternoon' | 'evening' | 'night';
  preferredDayOfWeek: number; // 0-6
  procrastinationTendency: number; // 0-1 (0 = acts immediately, 1 = always delays)
  taskCompletionRate: number; // 0-1
  avgDelayTime: number; // hours between reminder and action
}

export interface ReminderPriority {
  reminderId: string;
  taskType: string;
  dueDate: string;
  urgency: number; // 0-10
  importance: number; // 0-10
  userImpact: number; // 0-10
  calculatedPriority: number; // 1-10 final score
}

export interface OptimalReminderTime {
  reminderId: string;
  recommendedTime: string;
  confidenceScore: number; // 0-1
  reasoning: string[];
}

export class SmartReminderOptimizer {
  /**
   * Analyze user behavior patterns from historical data
   */
  static async analyzeUserBehavior(userId: string): Promise<UserBehaviorPattern> {
    try {
      if (!supabase) {
        return this.getDefaultPattern(userId);
      }

      // Fetch reminder interaction history
      const { data: interactions, error } = await supabase
        .from('reminder_optimization')
        .select('*')
        .eq('user_id', userId)
        .not('user_response', 'is', null)
        .order('created_at', { ascending: false })
        .limit(100);

      if (error || !interactions || interactions.length === 0) {
        return this.getDefaultPattern(userId);
      }

      // Calculate patterns
      const responseTimes: number[] = [];
      const timeOfDayDistribution: Record<string, number> = {
        morning: 0,
        afternoon: 0,
        evening: 0,
        night: 0,
      };
      const dayOfWeekDistribution: number[] = new Array(7).fill(0);
      let actedCount = 0;
      let dismissedCount = 0;
      let snoozedCount = 0;
      const delayTimes: number[] = [];

      interactions.forEach((interaction: any) => {
        // Response time
        if (interaction.response_time) {
          const hours = this.parseIntervalToHours(interaction.response_time);
          responseTimes.push(hours);
          delayTimes.push(hours);
        }

        // Time of day when user typically acts
        if (interaction.sent_at) {
          const hour = new Date(interaction.sent_at).getHours();
          const timeOfDay = this.getTimeOfDay(hour);
          timeOfDayDistribution[timeOfDay]++;

          const dayOfWeek = new Date(interaction.sent_at).getDay();
          dayOfWeekDistribution[dayOfWeek]++;
        }

        // Response type tracking
        switch (interaction.user_response) {
          case 'acted':
            actedCount++;
            break;
          case 'dismissed':
            dismissedCount++;
            break;
          case 'snoozed':
            snoozedCount++;
            break;
        }
      });

      // Calculate averages and preferences
      const avgResponseTime = responseTimes.length > 0
        ? responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length
        : 2; // default 2 hours

      const preferredTimeOfDay = this.getMostCommon(timeOfDayDistribution) as any;
      const preferredDayOfWeek = dayOfWeekDistribution.indexOf(Math.max(...dayOfWeekDistribution));

      const totalResponses = actedCount + dismissedCount + snoozedCount;
      const taskCompletionRate = totalResponses > 0 ? actedCount / totalResponses : 0.5;
      const procrastinationTendency = snoozedCount / Math.max(totalResponses, 1);

      const avgDelayTime = delayTimes.length > 0
        ? delayTimes.reduce((a, b) => a + b, 0) / delayTimes.length
        : 24;

      return {
        userId,
        avgResponseTime,
        preferredTimeOfDay,
        preferredDayOfWeek,
        procrastinationTendency,
        taskCompletionRate,
        avgDelayTime,
      };
    } catch (error) {
      console.error('Error analyzing user behavior:', error);
      return this.getDefaultPattern(userId);
    }
  }

  /**
   * Calculate priority score for a reminder/task
   * Uses urgency, importance, and user impact
   */
  static calculatePriority(
    taskType: string,
    dueDate: string,
    context: {
      isRecurring?: boolean;
      hasDeadline?: boolean;
      affectsOthers?: boolean;
      financialImpact?: boolean;
      userDefinedPriority?: 'high' | 'medium' | 'low';
    }
  ): ReminderPriority {
    const now = new Date();
    const due = new Date(dueDate);
    const hoursUntilDue = (due.getTime() - now.getTime()) / (1000 * 60 * 60);
    const daysUntilDue = hoursUntilDue / 24;

    // Urgency (0-10): based on time until due
    let urgency = 5;
    if (daysUntilDue <= 1) urgency = 10;
    else if (daysUntilDue <= 3) urgency = 8;
    else if (daysUntilDue <= 7) urgency = 6;
    else if (daysUntilDue <= 14) urgency = 4;
    else urgency = 2;

    // Importance (0-10): based on task type and context
    let importance = 5;
    const highImportanceTasks = ['payment', 'booking', 'confirmation', 'contract'];
    const mediumImportanceTasks = ['menu_selection', 'guest_list', 'decoration'];
    
    if (highImportanceTasks.some(t => taskType.toLowerCase().includes(t))) {
      importance = 9;
    } else if (mediumImportanceTasks.some(t => taskType.toLowerCase().includes(t))) {
      importance = 7;
    }

    // Boost importance based on context
    if (context.hasDeadline) importance += 1;
    if (context.affectsOthers) importance += 1;
    if (context.financialImpact) importance += 1;
    if (context.userDefinedPriority === 'high') importance += 2;
    if (context.userDefinedPriority === 'low') importance -= 2;
    importance = Math.min(10, Math.max(0, importance));

    // User Impact (0-10): consequences of missing the task
    let userImpact = 5;
    if (context.affectsOthers) userImpact += 2;
    if (context.financialImpact) userImpact += 2;
    if (taskType.includes('booking') || taskType.includes('reservation')) userImpact += 1;
    userImpact = Math.min(10, userImpact);

    // Calculate final priority (weighted average)
    // Urgency: 40%, Importance: 40%, User Impact: 20%
    const calculatedPriority = Math.round(
      (urgency * 0.4 + importance * 0.4 + userImpact * 0.2)
    );

    return {
      reminderId: `reminder-${Date.now()}`,
      taskType,
      dueDate,
      urgency,
      importance,
      userImpact,
      calculatedPriority: Math.min(10, Math.max(1, calculatedPriority)),
    };
  }

  /**
   * Determine optimal time to send reminder based on user behavior
   */
  static async calculateOptimalReminderTime(
    userId: string,
    taskDueDate: string,
    taskType: string,
    priority: number
  ): Promise<OptimalReminderTime> {
    try {
      const userPattern = await this.analyzeUserBehavior(userId);
      const reasoning: string[] = [];

      const dueDate = new Date(taskDueDate);
      const now = new Date();

      // Calculate how many hours before due date to send reminder
      // Higher priority = closer to due date, accounting for user's procrastination
      let hoursBeforeDue: number;

      if (userPattern.procrastinationTendency > 0.6) {
        // User tends to delay - remind earlier
        reasoning.push('Notifying earlier due to delay tendency');
        hoursBeforeDue = Math.max(48, userPattern.avgDelayTime * 1.5);
      } else if (userPattern.procrastinationTendency < 0.3) {
        // User acts quickly - can remind closer to deadline
        reasoning.push('User typically acts quickly on reminders');
        hoursBeforeDue = Math.min(24, userPattern.avgDelayTime);
      } else {
        // Average user
        hoursBeforeDue = userPattern.avgDelayTime;
      }

      // Adjust based on priority
      if (priority >= 8) {
        hoursBeforeDue *= 1.5; // High priority - more lead time
        reasoning.push('High priority task - providing extra lead time');
      } else if (priority <= 3) {
        hoursBeforeDue *= 0.7; // Low priority - less lead time
      }

      // Calculate target date/time
      let targetTime = new Date(dueDate.getTime() - hoursBeforeDue * 60 * 60 * 1000);

      // Adjust to user's preferred time of day
      const preferredHour = this.getPreferredHour(userPattern.preferredTimeOfDay);
      targetTime.setHours(preferredHour, 0, 0, 0);
      reasoning.push(`Scheduled for ${userPattern.preferredTimeOfDay} (user's preferred time)`);

      // If target time is in the past, schedule for next preferred time slot
      if (targetTime <= now) {
        targetTime = new Date(now);
        targetTime.setHours(preferredHour, 0, 0, 0);
        if (targetTime <= now) {
          targetTime.setDate(targetTime.getDate() + 1);
        }
        reasoning.push('Adjusted to next available time slot');
      }

      // Avoid weekends if it's a business task
      if (taskType.includes('vendor') || taskType.includes('booking')) {
        const day = targetTime.getDay();
        if (day === 0 || day === 6) {
          // Move to Monday
          const daysToAdd = day === 0 ? 1 : 2;
          targetTime.setDate(targetTime.getDate() + daysToAdd);
          reasoning.push('Moved to weekday for business-related task');
        }
      }

      // Calculate confidence score
      const dataPoints = userPattern.avgResponseTime > 0 ? 1 : 0;
      const confidenceScore = Math.min(0.9, 0.5 + (dataPoints * 0.1));

      return {
        reminderId: `reminder-${Date.now()}`,
        recommendedTime: targetTime.toISOString(),
        confidenceScore,
        reasoning,
      };
    } catch (error) {
      console.error('Error calculating optimal time:', error);
      
      // Fallback: 24 hours before, at 9 AM
      const fallbackTime = new Date(taskDueDate);
      fallbackTime.setDate(fallbackTime.getDate() - 1);
      fallbackTime.setHours(9, 0, 0, 0);

      return {
        reminderId: `reminder-${Date.now()}`,
        recommendedTime: fallbackTime.toISOString(),
        confidenceScore: 0.3,
        reasoning: ['Using default timing (24 hours before, 9 AM)'],
      };
    }
  }

  /**
   * Get prioritized task list for user
   */
  static async getPrioritizedTasks(
    userId: string,
    tasks: Array<{
      id: string;
      type: string;
      dueDate: string;
      context: any;
    }>
  ): Promise<Array<{ taskId: string; priority: number; urgencyLevel: string }>> {
    const prioritized = tasks.map(task => {
      const priorityData = this.calculatePriority(task.type, task.dueDate, task.context);
      
      let urgencyLevel = 'low';
      if (priorityData.calculatedPriority >= 8) urgencyLevel = 'critical';
      else if (priorityData.calculatedPriority >= 6) urgencyLevel = 'high';
      else if (priorityData.calculatedPriority >= 4) urgencyLevel = 'medium';

      return {
        taskId: task.id,
        priority: priorityData.calculatedPriority,
        urgencyLevel,
      };
    });

    return prioritized.sort((a, b) => b.priority - a.priority);
  }

  /**
   * Suggest last-minute solutions for urgent tasks
   */
  static async getLastMinuteSolutions(
    taskType: string,
    eventType: string,
    budget: number
  ): Promise<string[]> {
    const solutions: string[] = [];

    // Task-specific quick solutions
    const quickSolutions: Record<string, string[]> = {
      catering: [
        'Order from local restaurants with delivery',
        'Contact food truck services',
        'Consider buffet-style from nearby caterers',
        'Check with grocery stores for party platters',
      ],
      venue: [
        'Check community centers for last-minute availability',
        'Consider outdoor spaces (parks, gardens)',
        'Look into restaurant private rooms',
        'Home-based celebration with rental furniture',
      ],
      decoration: [
        'Order same-day balloon delivery',
        'DIY decorations from craft stores',
        'Digital decorations (projections, screens)',
        'Rent pre-decorated package from event companies',
      ],
      photography: [
        'Hire local freelance photographers',
        'Use professional phone photography',
        'Set up photo booth with props',
        'Ask talented friend with DSLR',
      ],
      entertainment: [
        'Create curated playlist with good speaker system',
        'Hire local DJ or musician',
        'Interactive games and activities',
        'Virtual entertainment options',
      ],
    };

    const relevantSolutions = quickSolutions[taskType.toLowerCase()] || [];
    solutions.push(...relevantSolutions);

    // Budget-aware solutions
    if (budget < 500) {
      solutions.push('Focus on DIY solutions to save costs');
      solutions.push('Leverage online marketplaces for quick deals');
    }

    return solutions.slice(0, 5);
  }

  /**
   * Track reminder interaction for learning
   */
  static async trackReminderInteraction(
    userId: string,
    reminderId: string,
    response: 'acted' | 'dismissed' | 'snoozed' | 'ignored',
    responseTime?: string
  ): Promise<void> {
    try {
      if (!supabase) return;

      await supabase.from('reminder_optimization').insert({
        user_id: userId,
        reminder_id: reminderId,
        user_response: response,
        response_time: responseTime,
        created_at: new Date().toISOString(),
      });

      console.log('✅ Tracked reminder interaction:', response);
    } catch (error) {
      console.error('Error tracking reminder interaction:', error);
    }
  }

  // Helper methods
  private static parseIntervalToHours(interval: string): number {
    // Parse PostgreSQL interval to hours
    // Format: "HH:MM:SS" or similar
    const match = interval.match(/(\d+):(\d+):(\d+)/);
    if (match) {
      const hours = parseInt(match[1]);
      const minutes = parseInt(match[2]);
      return hours + minutes / 60;
    }
    return 24; // default
  }

  private static getTimeOfDay(hour: number): 'morning' | 'afternoon' | 'evening' | 'night' {
    if (hour >= 6 && hour < 12) return 'morning';
    if (hour >= 12 && hour < 17) return 'afternoon';
    if (hour >= 17 && hour < 22) return 'evening';
    return 'night';
  }

  private static getPreferredHour(timeOfDay: string): number {
    const hourMap: Record<string, number> = {
      morning: 9,
      afternoon: 14,
      evening: 18,
      night: 20,
    };
    return hourMap[timeOfDay] || 9;
  }

  private static getMostCommon(distribution: Record<string, number>): string {
    let maxKey = 'morning';
    let maxValue = 0;
    
    Object.entries(distribution).forEach(([key, value]) => {
      if (value > maxValue) {
        maxValue = value;
        maxKey = key;
      }
    });
    
    return maxKey;
  }

  private static getDefaultPattern(userId: string): UserBehaviorPattern {
    return {
      userId,
      avgResponseTime: 2,
      preferredTimeOfDay: 'morning',
      preferredDayOfWeek: 1, // Monday
      procrastinationTendency: 0.5,
      taskCompletionRate: 0.7,
      avgDelayTime: 24,
    };
  }
}

export const SmartReminderService = SmartReminderOptimizer;

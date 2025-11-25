import { supabase } from '../../lib/supabase';
import { AIService } from './aiService';

export interface PredictedEvent {
  id: string;
  personName: string;
  occasionType: string;
  predictedDate: string;
  confidence: number; // 0-1
  source: 'calendar_pattern' | 'user_history' | 'ai_analysis';
  reasoning: string;
  suggestions: string[];
}

export const EventPredictionService = {
  /**
   * AI predicts likely events from user data
   */
  async predictUpcomingEvents(userId: string): Promise<PredictedEvent[]> {
    try {
      const predictions: PredictedEvent[] = [];

      // Get predictions from different sources
      const calendarPredictions = await this.predictFromCalendarPatterns(userId);
      const historyPredictions = await this.predictFromUserHistory(userId);
      const aiPredictions = await this.predictFromAIAnalysis(userId);

      predictions.push(...calendarPredictions);
      predictions.push(...historyPredictions);
      predictions.push(...aiPredictions);

      // Sort by confidence and date
      return predictions.sort((a, b) => {
        const dateA = new Date(a.predictedDate).getTime();
        const dateB = new Date(b.predictedDate).getTime();
        return dateA - dateB;
      });
    } catch (error) {
      console.error('Error predicting events:', error);
      return [];
    }
  },

  /**
   * Predict from calendar patterns (recurring events)
   */
  async predictFromCalendarPatterns(userId: string): Promise<PredictedEvent[]> {
    if (!supabase) return [];

    try {
      // Get past events to find patterns
      const { data: pastEvents } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', userId)
        .order('event_date', { ascending: false })
        .limit(50);

      if (!pastEvents) return [];

      const predictions: PredictedEvent[] = [];
      const eventsByType: { [key: string]: any[] } = {};

      // Group events by type
      pastEvents.forEach(event => {
        if (!eventsByType[event.occasion_type]) {
          eventsByType[event.occasion_type] = [];
        }
        eventsByType[event.occasion_type].push(event);
      });

      // Find recurring patterns
      Object.entries(eventsByType).forEach(([type, events]) => {
        if (events.length >= 2) {
          // Check if events occur annually
          const dates = events.map(e => new Date(e.event_date));
          const isAnnual = this.checkAnnualPattern(dates);

          if (isAnnual) {
            const lastEvent = events[0];
            const nextDate = new Date(lastEvent.event_date);
            nextDate.setFullYear(nextDate.getFullYear() + 1);

            predictions.push({
              id: `pred-${Date.now()}-${type}`,
              personName: lastEvent.title.split("'")[0] || 'Someone',
              occasionType: type,
              predictedDate: nextDate.toISOString(),
              confidence: 0.85,
              source: 'calendar_pattern',
              reasoning: `Based on annual ${type} pattern`,
              suggestions: ['Create Event', 'Set Reminder', 'Plan Ahead'],
            });
          }
        }
      });

      return predictions;
    } catch (error) {
      console.error('Error predicting from calendar:', error);
      return [];
    }
  },

 
 /**
   * Predict from user history
   */
  async predictFromUserHistory(userId: string): Promise<PredictedEvent[]> {
    if (!supabase) return [];

    try {
      // Get saved people/occasions
      const { data: user } = await supabase
        .from('users')
        .select('saved_people')
        .eq('id', userId)
        .single();

      if (!user?.saved_people) return [];

      const predictions: PredictedEvent[] = [];
      const savedPeople = user.saved_people as any[];

      savedPeople.forEach((person: any) => {
        if (person.birthday) {
          const nextBirthday = this.getNextOccurrence(person.birthday);
          predictions.push({
            id: `pred-${Date.now()}-${person.name}`,
            personName: person.name,
            occasionType: 'birthday',
            predictedDate: nextBirthday.toISOString(),
            confidence: 0.95,
            source: 'user_history',
            reasoning: `${person.name}'s birthday from saved contacts`,
            suggestions: ['Plan Party', 'Buy Gift', 'Send Card'],
          });
        }
      });

      return predictions;
    } catch (error) {
      console.error('Error predicting from history:', error);
      return [];
    }
  },

  /**
   * Predict from AI analysis
   */
  async predictFromAIAnalysis(userId: string): Promise<PredictedEvent[]> {
    try {
      // Use AI to analyze user patterns and suggest events
      const prompt = `Analyze user event patterns and suggest likely upcoming occasions.
Consider: birthdays, anniversaries, holidays, and recurring events.`;

      // In production, this would analyze user data with AI
      // For now, return empty array
      return [];
    } catch (error) {
      console.error('Error with AI prediction:', error);
      return [];
    }
  },

  /**
   * Check if dates follow annual pattern
   */
  checkAnnualPattern(dates: Date[]): boolean {
    if (dates.length < 2) return false;

    for (let i = 0; i < dates.length - 1; i++) {
      const diff = Math.abs(dates[i].getTime() - dates[i + 1].getTime());
      const daysDiff = diff / (1000 * 60 * 60 * 24);
      
      // Check if approximately 365 days apart (±7 days tolerance)
      if (Math.abs(daysDiff - 365) > 7) {
        return false;
      }
    }

    return true;
  },

  /**
   * Get next occurrence of a date
   */
  getNextOccurrence(dateString: string): Date {
    const date = new Date(dateString);
    const now = new Date();
    const nextDate = new Date(now.getFullYear(), date.getMonth(), date.getDate());

    if (nextDate < now) {
      nextDate.setFullYear(nextDate.getFullYear() + 1);
    }

    return nextDate;
  },

  /**
   * Save predicted event as actual event
   */
  async savePredictedEvent(
    userId: string,
    prediction: PredictedEvent
  ): Promise<boolean> {
    if (!supabase) return false;

    try {
      const { error } = await supabase
        .from('events')
        .insert({
          user_id: userId,
          title: `${prediction.personName}'s ${prediction.occasionType}`,
          event_date: prediction.predictedDate,
          occasion_type: prediction.occasionType,
          status: 'planning',
          location: '',
          description: `Predicted event: ${prediction.reasoning}`,
        });

      return !error;
    } catch (error) {
      console.error('Error saving predicted event:', error);
      return false;
    }
  },
};

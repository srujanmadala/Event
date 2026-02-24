import { supabase } from '../../lib/supabase';
import { NotificationsAPI as Notifications, hasNativeNotifications, getNotificationInfo } from './notificationServiceWrapper';
import { Platform } from 'react-native';

export interface OccasionReminder {
  id: string;
  user_id: string;
  person_name: string;
  person_relationship: string; // 'family', 'friend', 'colleague', 'other'
  occasion_type: string; // 'birthday', 'anniversary', 'graduation', 'promotion', etc.
  date: string; // MM-DD format for recurring, full date for one-time
  is_recurring: boolean;
  notes?: string;
  notification_days_before: number[]; // [30, 7, 1] for 30 days, 1 week, 1 day before
  created_at: string;
  updated_at: string;
}

export interface NotificationTemplate {
  id: string;
  occasion_type: string;
  title_template: string;
  body_template: string;
  emoji: string;
  suggested_actions: string[];
}

export interface ScheduledNotification {
  id: string;
  user_id: string;
  occasion_id: string;
  notification_type: 'reminder' | 'event_upcoming' | 'budget_alert' | 'vendor_follow_up';
  title: string;
  body: string;
  scheduled_for: string;
  data: any;
  sent: boolean;
  created_at: string;
}

export class NotificationService {
  // Check notification availability
  static getAvailabilityInfo() {
    return getNotificationInfo();
  }

  static isNativeAvailable() {
    return hasNativeNotifications;
  }

  // Configure notification behavior
  static async initialize() {
    const info = getNotificationInfo();
    if (!info.available) {
      console.warn('Notifications not available:', info.message);
      console.log('Suggestion:', info.suggestion);
      return false;
    }

    await Notifications.setNotificationHandler({
      handleNotification: async () => ({
        shouldShowAlert: true,
        shouldPlaySound: true,
        shouldSetBadge: true,
      }),
    });

    // Request permissions
    const { status } = await Notifications.requestPermissionsAsync();
    if (status !== 'granted') {
      console.warn('Notification permissions not granted');
      return false;
    }

    return true;
  }

  // Default notification templates
  private static readonly NOTIFICATION_TEMPLATES: NotificationTemplate[] = [
    {
      id: 'birthday',
      occasion_type: 'birthday',
      title_template: "🎂 {person_name}'s Birthday Coming Up!",
      body_template: "Don't forget {person_name}'s birthday is {time_until}. Time to plan something special!",
      emoji: '🎂',
      suggested_actions: ['Plan Party', 'Buy Gift', 'Send Card'],
    },
    {
      id: 'anniversary',
      occasion_type: 'anniversary',
      title_template: "💕 {person_name}'s Anniversary Approaching",
      body_template: "{person_name}'s anniversary is {time_until}. Make it memorable!",
      emoji: '💕',
      suggested_actions: ['Plan Dinner', 'Book Restaurant', 'Buy Flowers'],
    },
    {
      id: 'graduation',
      occasion_type: 'graduation',
      title_template: "🎓 {person_name}'s Graduation Day",
      body_template: "Celebrate {person_name}'s big achievement {time_until}!",
      emoji: '🎓',
      suggested_actions: ['Plan Party', 'Buy Gift', 'Book Venue'],
    },
    {
      id: 'promotion',
      occasion_type: 'promotion',
      title_template: "🎉 Celebrate {person_name}'s Success",
      body_template: "{person_name} got promoted! Plan a celebration {time_until}.",
      emoji: '🎉',
      suggested_actions: ['Plan Celebration', 'Book Restaurant', 'Organize Team Event'],
    },
    {
      id: 'wedding',
      occasion_type: 'wedding',
      title_template: "💒 {person_name}'s Wedding Day",
      body_template: "{person_name} is getting married {time_until}! Don't miss this special day.",
      emoji: '💒',
      suggested_actions: ['RSVP', 'Buy Gift', 'Plan Bachelor Party'],
    },
    {
      id: 'baby_shower',
      occasion_type: 'baby_shower',
      title_template: "👶 {person_name}'s Baby Shower",
      body_template: "Welcome the new arrival! {person_name}'s baby shower is {time_until}.",
      emoji: '👶',
      suggested_actions: ['Buy Gift', 'Plan Games', 'Organize Food'],
    },
  ];

  // Add occasion reminder
  static async addOccasionReminder(reminder: Omit<OccasionReminder, 'id' | 'created_at' | 'updated_at'>): Promise<OccasionReminder | null> {
    try {
      const { data, error } = await supabase
        .from('occasion_reminders')
        .insert({
          ...reminder,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        })
        .select()
        .single();

      if (error) throw error;

      // Schedule notifications for this occasion
      await this.scheduleOccasionNotifications(data);

      return data;
    } catch (error) {
      console.error('Error adding occasion reminder:', error);
      return null;
    }
  }

  // Get user's occasion reminders
  static async getUserOccasionReminders(userId: string): Promise<OccasionReminder[]> {
    try {
      const { data, error } = await supabase
        .from('occasion_reminders')
        .select('*')
        .eq('user_id', userId)
        .order('date', { ascending: true });

      if (error) throw error;
      return data || [];
    } catch (error) {
      console.error('Error getting occasion reminders:', error);
      return [];
    }
  }

  // Update occasion reminder
  static async updateOccasionReminder(
    id: string, 
    updates: Partial<Omit<OccasionReminder, 'id' | 'user_id' | 'created_at' | 'updated_at'>>
  ): Promise<OccasionReminder | null> {
    try {
      const { data, error } = await supabase
        .from('occasion_reminders')
        .update({
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      // Reschedule notifications for this occasion
      if (data) {
        await this.scheduleOccasionNotifications(data);
      }

      return data;
    } catch (error) {
      console.error('Error updating occasion reminder:', error);
      return null;
    }
  }

  // Delete occasion reminder
  static async deleteOccasionReminder(id: string): Promise<boolean> {
    try {
      const { error } = await supabase
        .from('occasion_reminders')
        .delete()
        .eq('id', id);

      if (error) throw error;
      return true;
    } catch (error) {
      console.error('Error deleting occasion reminder:', error);
      return false;
    }
  }

  // Get upcoming occasions (next 30 days)
  static async getUpcomingOccasions(userId: string): Promise<Array<OccasionReminder & { days_until: number; formatted_date: string }>> {
    try {
      const reminders = await this.getUserOccasionReminders(userId);
      const now = new Date();
      now.setHours(0, 0, 0, 0); // Reset to start of day for accurate comparison
      const upcoming: Array<OccasionReminder & { days_until: number; formatted_date: string }> = [];

      reminders.forEach(reminder => {
        const occasionDate = this.getNextOccasionDate(reminder);
        occasionDate.setHours(0, 0, 0, 0);
        
        const daysUntil = Math.floor((occasionDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

        // Include today (0) through 30 days ahead
        if (daysUntil >= 0 && daysUntil <= 30) {
          upcoming.push({
            ...reminder,
            days_until: daysUntil,
            formatted_date: occasionDate.toLocaleDateString('en-US', {
              month: 'long',
              day: 'numeric',
              year: occasionDate.getFullYear() !== now.getFullYear() ? 'numeric' : undefined,
            }),
          });
        }
      });

      return upcoming.sort((a, b) => a.days_until - b.days_until);
    } catch (error) {
      console.error('Error getting upcoming occasions:', error);
      return [];
    }
  }

  // Get next occurrence date for an occasion
  private static getNextOccasionDate(reminder: OccasionReminder): Date {
    const now = new Date();
    now.setHours(0, 0, 0, 0); // Reset time to start of day
    
    if (!reminder.is_recurring) {
      return new Date(reminder.date);
    }

    // For recurring occasions, find next occurrence
    const [month, day] = reminder.date.split('-').map(Number);
    let nextDate = new Date(now.getFullYear(), month - 1, day);
    nextDate.setHours(0, 0, 0, 0);

    // If the date has passed this year (or is same day but we want to include today), move to next year
    if (nextDate < now) {
      nextDate = new Date(now.getFullYear() + 1, month - 1, day);
    }

    return nextDate;
  }

  // Schedule notifications for an occasion
  private static async scheduleOccasionNotifications(reminder: OccasionReminder): Promise<void> {
    try {
      const occasionDate = this.getNextOccasionDate(reminder);
      const template = this.NOTIFICATION_TEMPLATES.find(t => t.occasion_type === reminder.occasion_type) 
        || this.NOTIFICATION_TEMPLATES[0];

      // Schedule notifications for each specified day before
      for (const daysBefore of reminder.notification_days_before) {
        const notificationDate = new Date(occasionDate);
        notificationDate.setDate(notificationDate.getDate() - daysBefore);

        // Don't schedule past notifications
        if (notificationDate > new Date()) {
          const timeUntil = this.formatTimeUntil(daysBefore);
          
          const title = template.title_template.replace('{person_name}', reminder.person_name);
          const body = template.body_template
            .replace('{person_name}', reminder.person_name)
            .replace('{time_until}', timeUntil);

          await Notifications.scheduleNotificationAsync({
            content: {
              title,
              body,
              data: {
                type: 'occasion_reminder',
                occasion_id: reminder.id,
                person_name: reminder.person_name,
                occasion_type: reminder.occasion_type,
                suggested_actions: template.suggested_actions,
              },
            },
            trigger: {
              date: notificationDate,
            },
          });

          // Save to database for tracking
          await this.saveScheduledNotification({
            user_id: reminder.user_id,
            occasion_id: reminder.id,
            notification_type: 'reminder',
            title,
            body,
            scheduled_for: notificationDate.toISOString(),
            data: {
              occasion_type: reminder.occasion_type,
              person_name: reminder.person_name,
              days_before: daysBefore,
            },
            sent: false,
          });
        }
      }
    } catch (error) {
      console.error('Error scheduling occasion notifications:', error);
    }
  }

  // Format time until occasion
  private static formatTimeUntil(daysBefore: number): string {
    if (daysBefore === 0) return 'today';
    if (daysBefore === 1) return 'tomorrow';
    if (daysBefore === 7) return 'in 1 week';
    if (daysBefore === 30) return 'in 1 month';
    return `in ${daysBefore} days`;
  }

  // Save scheduled notification to database
  private static async saveScheduledNotification(notification: Omit<ScheduledNotification, 'id' | 'created_at'>): Promise<void> {
    try {
      await supabase
        .from('scheduled_notifications')
        .insert({
          ...notification,
          created_at: new Date().toISOString(),
        });
    } catch (error) {
      console.error('Error saving scheduled notification:', error);
    }
  }

  // Schedule event-related notifications
  static async scheduleEventNotifications(eventId: string, eventDate: string, eventTitle: string, userId: string): Promise<void> {
    try {
      const eventDateTime = new Date(eventDate);
      const now = new Date();

      // Schedule notifications at different intervals
      const intervals = [
        { days: 30, title: '📅 Event Planning Reminder', body: `Your event "${eventTitle}" is in 1 month. Time to finalize details!` },
        { days: 7, title: '⏰ Event Next Week', body: `"${eventTitle}" is next week! Make sure everything is ready.` },
        { days: 1, title: '🎉 Event Tomorrow', body: `"${eventTitle}" is tomorrow! Final preparations time.` },
        { hours: 2, title: '🚀 Event Starting Soon', body: `"${eventTitle}" starts in 2 hours. Get ready!` },
      ];

      for (const interval of intervals) {
        let notificationDate: Date;
        
        if ('days' in interval) {
          notificationDate = new Date(eventDateTime);
          notificationDate.setDate(notificationDate.getDate() - interval.days);
        } else {
          notificationDate = new Date(eventDateTime);
          notificationDate.setHours(notificationDate.getHours() - interval.hours);
        }

        // Only schedule future notifications
        if (notificationDate > now) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: interval.title,
              body: interval.body,
              data: {
                type: 'event_reminder',
                event_id: eventId,
                event_title: eventTitle,
              },
            },
            trigger: {
              date: notificationDate,
            },
          });
        }
      }
    } catch (error) {
      console.error('Error scheduling event notifications:', error);
    }
  }

  // Schedule budget alert notifications
  static async scheduleBudgetAlert(eventId: string, category: string, message: string, userId: string): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title: '💰 Budget Alert',
          body: `${category}: ${message}`,
          data: {
            type: 'budget_alert',
            event_id: eventId,
            category,
          },
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error scheduling budget alert:', error);
    }
  }

  // Get notification templates
  static getNotificationTemplates(): NotificationTemplate[] {
    return this.NOTIFICATION_TEMPLATES;
  }

  // Update occasion reminder
  // Cancel notifications for an occasion
  private static async cancelOccasionNotifications(occasionId: string): Promise<void> {
    try {
      // Get all scheduled notifications for this occasion
      const { data: notifications } = await supabase
        .from('scheduled_notifications')
        .select('*')
        .eq('occasion_id', occasionId)
        .eq('sent', false);

      if (notifications) {
        // Cancel each notification
        for (const notification of notifications) {
          await Notifications.cancelScheduledNotificationAsync(notification.id);
        }

        // Mark as cancelled in database
        await supabase
          .from('scheduled_notifications')
          .delete()
          .eq('occasion_id', occasionId)
          .eq('sent', false);
      }
    } catch (error) {
      console.error('Error cancelling occasion notifications:', error);
    }
  }

  // Get notification statistics
  static async getNotificationStats(userId: string): Promise<{
    total_occasions: number;
    upcoming_this_month: number;
    notifications_sent: number;
    most_common_occasion: string;
  }> {
    try {
      const [occasions, notifications] = await Promise.all([
        this.getUserOccasionReminders(userId),
        supabase
          .from('scheduled_notifications')
          .select('*')
          .eq('user_id', userId)
          .eq('sent', true)
      ]);

      const upcomingThisMonth = await this.getUpcomingOccasions(userId);
      
      // Find most common occasion type
      const occasionCounts: Record<string, number> = {};
      occasions.forEach(occasion => {
        occasionCounts[occasion.occasion_type] = (occasionCounts[occasion.occasion_type] || 0) + 1;
      });
      
      const mostCommonOccasion = Object.entries(occasionCounts)
        .sort(([,a], [,b]) => b - a)[0]?.[0] || 'birthday';

      return {
        total_occasions: occasions.length,
        upcoming_this_month: upcomingThisMonth.length,
        notifications_sent: notifications.data?.length || 0,
        most_common_occasion: mostCommonOccasion,
      };
    } catch (error) {
      console.error('Error getting notification stats:', error);
      return {
        total_occasions: 0,
        upcoming_this_month: 0,
        notifications_sent: 0,
        most_common_occasion: 'birthday',
      };
    }
  }
}
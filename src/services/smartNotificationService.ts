import { NotificationsAPI as Notifications } from './notificationServiceWrapper';
import { supabase } from '../../lib/supabase';
import { AIService } from './aiService';

export interface SmartReminder {
  id: string;
  userId: string;
  eventId?: string;
  title: string;
  body: string;
  scheduledFor: Date;
  type: 'event_reminder' | 'task_reminder' | 'budget_alert' | 'vendor_followup' | 'ai_suggestion';
  priority: 'high' | 'medium' | 'low';
  actions?: NotificationAction[];
  data?: any;
}

export interface NotificationAction {
  id: string;
  title: string;
  action: string;
  icon?: string;
}

export const SmartNotificationService = {
  /**
   * Schedule smart reminder with AI-powered recommendations
   */
  async scheduleSmartReminder(reminder: SmartReminder): Promise<string | null> {
    try {
      // Add AI recommendations to notification
      const enhancedReminder = await this.enhanceWithAI(reminder);

      // Schedule notification
      const notificationId = await Notifications.scheduleNotificationAsync({
        content: {
          title: enhancedReminder.title,
          body: enhancedReminder.body,
          data: enhancedReminder.data,
          sound: true,
          priority: this.getPriority(enhancedReminder.priority),
          badge: 1,
        },
        trigger: {
          date: enhancedReminder.scheduledFor,
        },
      });

      // Save to database
      if (supabase) {
        await supabase.from('scheduled_notifications').insert({
          user_id: enhancedReminder.userId,
          event_id: enhancedReminder.eventId,
          notification_id: notificationId,
          title: enhancedReminder.title,
          body: enhancedReminder.body,
          scheduled_for: enhancedReminder.scheduledFor.toISOString(),
          type: enhancedReminder.type,
          data: enhancedReminder.data,
        });
      }

      return notificationId;
    } catch (error) {
      console.error('Error scheduling smart reminder:', error);
      return null;
    }
  },

  /**
   * Enhance reminder with AI recommendations
   */
  async enhanceWithAI(reminder: SmartReminder): Promise<SmartReminder> {
    try {
      if (reminder.type === 'event_reminder' && reminder.eventId) {
        // Get event details
        const event = await this.getEventDetails(reminder.eventId);
        
        if (event) {
          // Add AI suggestions
          const suggestions = await this.getAISuggestions(event);
          
          return {
            ...reminder,
            body: `${reminder.body}\n\n💡 ${suggestions[0] || 'Don\'t forget to finalize your plans!'}`,
            data: {
              ...reminder.data,
              suggestions,
            },
          };
        }
      }

      return reminder;
    } catch (error) {
      console.error('Error enhancing with AI:', error);
      return reminder;
    }
  },

  /**
   * Get AI suggestions for event
   */
  async getAISuggestions(event: any): Promise<string[]> {
    const daysUntil = Math.ceil(
      (new Date(event.event_date).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24)
    );

    const suggestions: string[] = [];

    if (daysUntil <= 7) {
      suggestions.push('Confirm all vendor bookings');
      suggestions.push('Send final reminders to guests');
    } else if (daysUntil <= 30) {
      suggestions.push('Finalize guest list');
      suggestions.push('Book remaining vendors');
    } else {
      suggestions.push('Start planning your event');
      suggestions.push('Set your budget');
    }

    return suggestions;
  },

  /**
   * Schedule event reminders (multiple notifications)
   */
  async scheduleEventReminders(
    userId: string,
    eventId: string,
    eventDate: Date,
    eventTitle: string
  ): Promise<string[]> {
    const notificationIds: string[] = [];

    // Schedule reminders at different intervals
    const intervals = [
      { days: 30, message: 'One month until' },
      { days: 7, message: 'One week until' },
      { days: 1, message: 'Tomorrow is' },
      { days: 0, hours: 2, message: 'In 2 hours:' },
    ];

    for (const interval of intervals) {
      const reminderDate = new Date(eventDate);
      
      if (interval.days) {
        reminderDate.setDate(reminderDate.getDate() - interval.days);
      }
      if (interval.hours) {
        reminderDate.setHours(reminderDate.getHours() - interval.hours);
      }

      // Only schedule if in future
      if (reminderDate > new Date()) {
        const id = await this.scheduleSmartReminder({
          id: `${eventId}-${interval.days || 0}`,
          userId,
          eventId,
          title: `📅 ${interval.message} ${eventTitle}`,
          body: `Don't forget about your event!`,
          scheduledFor: reminderDate,
          type: 'event_reminder',
          priority: interval.days === 1 ? 'high' : 'medium',
          data: { eventId, interval: interval.days || 0 },
        });

        if (id) notificationIds.push(id);
      }
    }

    return notificationIds;
  },

  /**
   * Send push notification immediately
   */
  async sendPushNotification(
    title: string,
    body: string,
    data?: any
  ): Promise<void> {
    try {
      await Notifications.scheduleNotificationAsync({
        content: {
          title,
          body,
          data,
          sound: true,
          priority: Notifications.AndroidNotificationPriority.HIGH,
        },
        trigger: null, // Send immediately
      });
    } catch (error) {
      console.error('Error sending push notification:', error);
    }
  },

  /**
   * Cancel scheduled notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    try {
      await Notifications.cancelScheduledNotificationAsync(notificationId);
    } catch (error) {
      console.error('Error canceling notification:', error);
    }
  },

  /**
   * Get all scheduled notifications
   */
  async getAllScheduledNotifications(): Promise<Notifications.NotificationRequest[]> {
    try {
      return await Notifications.getAllScheduledNotificationsAsync();
    } catch (error) {
      console.error('Error getting notifications:', error);
      return [];
    }
  },

  /**
   * Helper: Get event details
   */
  async getEventDetails(eventId: string): Promise<any | null> {
    if (!supabase) return null;

    try {
      const { data } = await supabase
        .from('events')
        .select('*')
        .eq('id', eventId)
        .single();

      return data;
    } catch (error) {
      return null;
    }
  },

  /**
   * Helper: Get notification priority
   */
  getPriority(priority: 'high' | 'medium' | 'low'): Notifications.AndroidNotificationPriority {
    switch (priority) {
      case 'high':
        return Notifications.AndroidNotificationPriority.HIGH;
      case 'medium':
        return Notifications.AndroidNotificationPriority.DEFAULT;
      case 'low':
        return Notifications.AndroidNotificationPriority.LOW;
      default:
        return Notifications.AndroidNotificationPriority.DEFAULT;
    }
  },
};

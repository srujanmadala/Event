import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';
import { supabase } from '../../lib/supabase';

export interface CalendarEvent {
  id: string;
  title: string;
  startDate: Date;
  endDate: Date;
  location?: string;
  notes?: string;
  alarms?: { relativeOffset: number }[];
}

export const CalendarSyncService = {
  /**
   * Request calendar permissions
   */
  async requestPermissions(): Promise<boolean> {
    try {
      const { status } = await Calendar.requestCalendarPermissionsAsync();
      return status === 'granted';
    } catch (error) {
      console.error('Error requesting calendar permissions:', error);
      return false;
    }
  },

  /**
   * Get default calendar ID
   */
  async getDefaultCalendarId(): Promise<string | null> {
    try {
      const calendars = await Calendar.getCalendarsAsync(Calendar.EntityTypes.EVENT);
      
      // Find primary calendar
      const primaryCalendar = calendars.find(cal => cal.isPrimary) || calendars[0];
      
      return primaryCalendar?.id || null;
    } catch (error) {
      console.error('Error getting calendar:', error);
      return null;
    }
  },

  /**
   * Sync event to Google Calendar
   */
  async syncEventToCalendar(event: {
    title: string;
    startDate: Date;
    endDate: Date;
    location?: string;
    notes?: string;
    reminders?: number[]; // minutes before
  }): Promise<string | null> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) {
        throw new Error('Calendar permission not granted');
      }

      const calendarId = await this.getDefaultCalendarId();
      if (!calendarId) {
        throw new Error('No calendar found');
      }

      // Create alarms from reminders
      const alarms = event.reminders?.map(minutes => ({
        relativeOffset: -minutes,
        method: Calendar.AlarmMethod.ALERT,
      })) || [];

      // Create calendar event
      const eventId = await Calendar.createEventAsync(calendarId, {
        title: event.title,
        startDate: event.startDate,
        endDate: event.endDate,
        location: event.location,
        notes: event.notes,
        alarms,
        timeZone: 'GMT',
      });

      return eventId;
    } catch (error) {
      console.error('Error syncing to calendar:', error);
      return null;
    }
  },

  /**
   * Update calendar event
   */
  async updateCalendarEvent(
    eventId: string,
    updates: Partial<CalendarEvent>
  ): Promise<boolean> {
    try {
      await Calendar.updateEventAsync(eventId, updates);
      return true;
    } catch (error) {
      console.error('Error updating calendar event:', error);
      return false;
    }
  },

  /**
   * Delete calendar event
   */
  async deleteCalendarEvent(eventId: string): Promise<boolean> {
    try {
      await Calendar.deleteEventAsync(eventId);
      return true;
    } catch (error) {
      console.error('Error deleting calendar event:', error);
      return false;
    }
  },

  /**
   * Get upcoming calendar events
   */
  async getUpcomingEvents(daysAhead: number = 30): Promise<CalendarEvent[]> {
    try {
      const hasPermission = await this.requestPermissions();
      if (!hasPermission) return [];

      const calendarId = await this.getDefaultCalendarId();
      if (!calendarId) return [];

      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + daysAhead);

      const events = await Calendar.getEventsAsync(
        [calendarId],
        startDate,
        endDate
      );

      return events.map(event => ({
        id: event.id,
        title: event.title,
        startDate: new Date(event.startDate),
        endDate: new Date(event.endDate),
        location: event.location,
        notes: event.notes,
        alarms: event.alarms,
      }));
    } catch (error) {
      console.error('Error getting calendar events:', error);
      return [];
    }
  },

  /**
   * Sync all app events to calendar
   */
  async syncAllEventsToCalendar(userId: string): Promise<number> {
    try {
      if (!supabase) return 0;

      // Get all user events
      const { data: events, error } = await supabase
        .from('events')
        .select('*')
        .eq('user_id', userId)
        .gte('event_date', new Date().toISOString());

      if (error || !events) return 0;

      let syncedCount = 0;

      for (const event of events) {
        const calendarEventId = await this.syncEventToCalendar({
          title: event.title,
          startDate: new Date(event.event_date),
          endDate: new Date(new Date(event.event_date).getTime() + 2 * 60 * 60 * 1000), // 2 hours
          location: event.location,
          notes: event.description,
          reminders: [1440, 60], // 1 day and 1 hour before
        });

        if (calendarEventId) {
          // Store calendar event ID in database
          await supabase
            .from('events')
            .update({ calendar_event_id: calendarEventId })
            .eq('id', event.id);

          syncedCount++;
        }
      }

      return syncedCount;
    } catch (error) {
      console.error('Error syncing all events:', error);
      return 0;
    }
  },

  /**
   * Import events from Google Calendar
   */
  async importEventsFromCalendar(userId: string): Promise<number> {
    try {
      const calendarEvents = await this.getUpcomingEvents(90); // Next 3 months
      
      if (!supabase || calendarEvents.length === 0) return 0;

      let importedCount = 0;

      for (const calEvent of calendarEvents) {
        // Check if event already exists
        const { data: existing } = await supabase
          .from('events')
          .select('id')
          .eq('calendar_event_id', calEvent.id)
          .single();

        if (existing) continue; // Skip if already imported

        // Create event in app
        const { error } = await supabase
          .from('events')
          .insert({
            user_id: userId,
            title: calEvent.title,
            event_date: calEvent.startDate.toISOString(),
            location: calEvent.location || '',
            description: calEvent.notes || '',
            occasion_type: 'other',
            status: 'planning',
            calendar_event_id: calEvent.id,
          });

        if (!error) importedCount++;
      }

      return importedCount;
    } catch (error) {
      console.error('Error importing calendar events:', error);
      return 0;
    }
  },
};

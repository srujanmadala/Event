import { configureStore } from '@reduxjs/toolkit';
import eventsSlice, { 
  createEvent, 
  updateEvent, 
  deleteEvent, 
  fetchEvents,
  Event 
} from '../../store/slices/eventsSlice';

// Mock store for testing
const createMockStore = () => {
  return configureStore({
    reducer: {
      events: eventsSlice,
    },
  });
};

describe('eventsSlice', () => {
  let store: ReturnType<typeof createMockStore>;

  beforeEach(() => {
    store = createMockStore();
  });

  describe('initial state', () => {
    it('should have correct initial state', () => {
      const state = store.getState().events;
      expect(state.events).toEqual([]);
      expect(state.loading).toBe(false);
      expect(state.error).toBe(null);
    });
  });

  describe('createEvent', () => {
    it('should handle createEvent.pending', () => {
      store.dispatch(createEvent.pending('', {} as any));
      const state = store.getState().events;
      expect(state.loading).toBe(true);
      expect(state.error).toBe(null);
    });

    it('should handle createEvent.fulfilled', () => {
      const newEvent: Event = {
        id: '1',
        title: 'Test Event',
        description: 'Test Description',
        event_date: new Date().toISOString(),
        location: 'Test Location',
        occasion_type: 'birthday',
        budget_total: 1000,
        surprise_flag: false,
        status: 'planning',
        checklist: [],
        participants: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: '1',
      };

      store.dispatch(createEvent.fulfilled(newEvent, '', {} as any));
      const state = store.getState().events;
      
      expect(state.loading).toBe(false);
      expect(state.events).toHaveLength(1);
      expect(state.events[0]).toEqual(newEvent);
    });

    it('should handle createEvent.rejected', () => {
      const error = new Error('Failed to create event');
      store.dispatch(createEvent.rejected(error, '', {} as any));
      const state = store.getState().events;
      
      expect(state.loading).toBe(false);
      expect(state.error).toBe('Failed to create event');
    });
  });

  describe('updateEvent', () => {
    beforeEach(() => {
      const existingEvent: Event = {
        id: '1',
        title: 'Original Event',
        description: 'Original Description',
        event_date: new Date().toISOString(),
        location: 'Original Location',
        occasion_type: 'birthday',
        budget_total: 1000,
        surprise_flag: false,
        status: 'planning',
        checklist: [],
        participants: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: '1',
      };
      
      store.dispatch(createEvent.fulfilled(existingEvent, '', {} as any));
    });

    it('should handle updateEvent.fulfilled', () => {
      const updatedData = {
        id: '1',
        title: 'Updated Event',
        updated_at: new Date().toISOString(),
      };

      store.dispatch(updateEvent.fulfilled(updatedData, '', updatedData));
      const state = store.getState().events;
      
      expect(state.loading).toBe(false);
      expect(state.events[0].title).toBe('Updated Event');
    });
  });

  describe('deleteEvent', () => {
    beforeEach(() => {
      const existingEvent: Event = {
        id: '1',
        title: 'Event to Delete',
        description: 'Description',
        event_date: new Date().toISOString(),
        location: 'Location',
        occasion_type: 'birthday',
        budget_total: 1000,
        surprise_flag: false,
        status: 'planning',
        checklist: [],
        participants: [],
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        user_id: '1',
      };
      
      store.dispatch(createEvent.fulfilled(existingEvent, '', {} as any));
    });

    it('should handle deleteEvent.fulfilled', () => {
      store.dispatch(deleteEvent.fulfilled('1', '', '1'));
      const state = store.getState().events;
      
      expect(state.loading).toBe(false);
      expect(state.events).toHaveLength(0);
    });
  });

  describe('fetchEvents', () => {
    it('should handle fetchEvents.fulfilled', () => {
      const events: Event[] = [
        {
          id: '1',
          title: 'Event 1',
          description: 'Description 1',
          event_date: new Date().toISOString(),
          location: 'Location 1',
          occasion_type: 'birthday',
          budget_total: 1000,
          surprise_flag: false,
          status: 'planning',
          checklist: [],
          participants: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user_id: '1',
        },
        {
          id: '2',
          title: 'Event 2',
          description: 'Description 2',
          event_date: new Date().toISOString(),
          location: 'Location 2',
          occasion_type: 'wedding',
          budget_total: 5000,
          surprise_flag: true,
          status: 'confirmed',
          checklist: [],
          participants: [],
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          user_id: '1',
        },
      ];

      store.dispatch(fetchEvents.fulfilled(events, '', '1'));
      const state = store.getState().events;
      
      expect(state.loading).toBe(false);
      expect(state.events).toHaveLength(2);
      expect(state.events).toEqual(events);
    });
  });

  describe('clearError', () => {
    it('should clear error state', () => {
      // First set an error
      const error = new Error('Test error');
      store.dispatch(createEvent.rejected(error, '', {} as any));
      
      // Then clear it
      store.dispatch({ type: 'events/clearError' });
      const state = store.getState().events;
      
      expect(state.error).toBe(null);
    });
  });
});
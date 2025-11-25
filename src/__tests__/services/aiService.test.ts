import { AIService, ChatMessage } from '../../services/aiService';

// Mock fetch for API calls
global.fetch = jest.fn();

describe('AIService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('generateResponse', () => {
    it('should generate fallback response when API key is not available', async () => {
      const messages: ChatMessage[] = [
        {
          id: '1',
          role: 'user',
          content: 'help me create an event',
          timestamp: new Date().toISOString(),
        },
      ];

      const response = await AIService.generateResponse(messages);

      expect(response.message).toContain('create');
      expect(response.actions).toBeDefined();
      expect(response.actions?.[0].type).toBe('create_event');
    });

    it('should handle vendor search requests', async () => {
      const messages: ChatMessage[] = [
        {
          id: '1',
          role: 'user',
          content: 'find me a photographer',
          timestamp: new Date().toISOString(),
        },
      ];

      const response = await AIService.generateResponse(messages);

      expect(response.message).toContain('vendor');
      expect(response.actions).toBeDefined();
      expect(response.actions?.[0].type).toBe('find_vendors');
    });

    it('should handle budget planning requests', async () => {
      const messages: ChatMessage[] = [
        {
          id: '1',
          role: 'user',
          content: 'help me plan my budget',
          timestamp: new Date().toISOString(),
        },
      ];

      const response = await AIService.generateResponse(messages);

      expect(response.message).toContain('budget');
      expect(response.actions).toBeDefined();
      expect(response.actions?.[0].type).toBe('set_budget');
    });
  });

  describe('generateEventSuggestions', () => {
    it('should generate title suggestions for birthday events', async () => {
      const eventData = {
        occasionType: 'birthday',
        title: '',
        guestCount: 20,
      };

      const suggestions = await AIService.generateEventSuggestions(eventData);

      expect(suggestions).toHaveLength(6);
      expect(suggestions.some(s => s.type === 'title')).toBe(true);
      expect(suggestions.some(s => s.type === 'description')).toBe(true);
      expect(suggestions.some(s => s.type === 'location')).toBe(true);
    });

    it('should generate appropriate location suggestions based on guest count', async () => {
      const smallEventData = {
        occasionType: 'birthday',
        title: 'Birthday Party',
        guestCount: 10,
      };

      const largeEventData = {
        occasionType: 'birthday',
        title: 'Birthday Party',
        guestCount: 100,
      };

      const smallEventSuggestions = await AIService.generateEventSuggestions(smallEventData);
      const largeEventSuggestions = await AIService.generateEventSuggestions(largeEventData);

      const smallLocationSuggestions = smallEventSuggestions.filter(s => s.type === 'location');
      const largeLocationSuggestions = largeEventSuggestions.filter(s => s.type === 'location');

      expect(smallLocationSuggestions.some(s => s.value.includes('Home'))).toBe(true);
      expect(largeLocationSuggestions.some(s => s.value.includes('Event Hall'))).toBe(true);
    });
  });

  describe('generateSmartSuggestions', () => {
    it('should generate suggestions based on event context', () => {
      const context = {
        currentEvent: {
          title: 'Birthday Party',
          event_date: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000).toISOString(), // 45 days from now
          budget_total: null,
          location: null,
        },
      };

      const suggestions = AIService.generateSmartSuggestions(context);

      expect(suggestions).toContain('Start planning your vendor bookings');
      expect(suggestions).toContain('Set up your event budget');
      expect(suggestions).toContain('Choose your event venue');
    });

    it('should generate different suggestions for events close to date', () => {
      const context = {
        currentEvent: {
          title: 'Birthday Party',
          event_date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days from now
          budget_total: 1000,
          location: 'Home',
        },
      };

      const suggestions = AIService.generateSmartSuggestions(context);

      expect(suggestions).toContain('Review final details');
      expect(suggestions).toContain('Prepare day-of timeline');
    });

    it('should generate default suggestions when no event context', () => {
      const context = {};

      const suggestions = AIService.generateSmartSuggestions(context);

      expect(suggestions).toContain('Create your first event');
      expect(suggestions).toContain('Explore vendor marketplace');
    });
  });

  describe('getVendorRecommendations', () => {
    it('should generate vendor recommendations', async () => {
      const response = await AIService.getVendorRecommendations('wedding', 5000, 'New York');

      expect(response.message).toBeDefined();
      expect(response.confidence).toBeGreaterThan(0);
    });
  });

  describe('getBudgetPlanningAdvice', () => {
    it('should generate budget planning advice', async () => {
      const response = await AIService.getBudgetPlanningAdvice('wedding', 10000, 50);

      expect(response.message).toBeDefined();
      expect(response.confidence).toBeGreaterThan(0);
    });
  });
});
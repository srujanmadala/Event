export interface Event {
  id: string;
  title: string;
  description?: string;
  event_date: string;
  location?: string;
  occasion_type: string;
  budget_total?: number;
  surprise_flag: boolean;
  status?: 'planning' | 'confirmed' | 'completed' | 'cancelled';
  checklist?: ChecklistItem[];
  participants?: string[];
  created_at: string;
  updated_at: string;
  user_id: string;
}

export interface ChecklistItem {
  id: string;
  title: string;
  description?: string;
  completed: boolean;
  dueDate?: string;
}

export interface User {
  id: string;
  email: string;
  name?: string;
  phone?: string;
  timezone?: string;
  locale?: string;
}

export interface Vendor {
  id: string;
  name: string;
  category: string;
  location: string;
  price_range: string;
  rating: number;
  description?: string;
  contact_info?: {
    phone?: string;
    email?: string;
    website?: string;
  };
  tags?: string[];
}

export type NavigationParamList = {
  Dashboard: undefined;
  Events: undefined;
  Vendors: undefined;
  Profile: undefined;
  CreateEvent: { editEvent?: Event; suggestedDate?: string };
  EventDetail: { eventId: string };
  CalendarDetail: { selectedDate: string };
  VendorDetail: { vendorId: string };
  BudgetPlanning: { 
    eventId: string; 
    eventType?: string; 
    totalBudget?: number; 
  };
  Chat: { 
    sessionType?: string; 
    eventId?: string; 
  };
  Notifications: undefined;
  AddOccasion: { suggestedDate?: string };
  EditOccasion: { occasion: any };
  GiftRecommendations: undefined;
  PersonalizedGift: undefined;
};
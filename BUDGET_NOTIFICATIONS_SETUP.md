# Budget Planning & Smart Notifications Setup Guide

This guide covers the setup and usage of the budget planning system and smart notification system with occasion tracking.

## Overview

### Budget Planning System
- **Smart Budget Allocation** - AI-powered budget recommendations by event type
- **Expense Tracking** - Track spending across categories with vendor integration
- **Visual Analytics** - Pie charts and progress bars for budget visualization
- **Budget Alerts** - Real-time notifications when approaching budget limits
- **Category Management** - Organized spending by venue, catering, photography, etc.

### Smart Notification System
- **Occasion Tracking** - Remember birthdays, anniversaries, and special events
- **Person-Centric** - Track who is celebrating and their relationship to you
- **Smart Reminders** - Customizable notification timing (30 days, 1 week, 1 day before)
- **Recurring Events** - Automatic yearly reminders for birthdays and anniversaries
- **Event Integration** - Quick actions to plan events for upcoming occasions

## Prerequisites

- Supabase database with budget and notification tables
- Expo Notifications permissions
- React Native Chart Kit for budget visualizations

## Step 1: Database Setup

Run the additional migration for budget and notification tables:

```sql
-- Run this in your Supabase SQL Editor
-- Copy and paste contents of supabase/migrations/002_budget_notifications.sql
```

This creates:
- `expenses` table for budget tracking
- `occasion_reminders` table for storing important dates
- `scheduled_notifications` table for notification management

## Step 2: Install Dependencies

```bash
npm install react-native-chart-kit react-native-svg expo-notifications
```

## Step 3: Configure Notifications

### 3.1 Request Permissions
The notification service automatically requests permissions when initialized:

```typescript
import { NotificationService } from '@/services/notificationService';

// Initialize notifications (call this in your App.tsx)
await NotificationService.initialize();
```

### 3.2 Configure App.json
Add notification configuration to your `app.json`:

```json
{
  "expo": {
    "plugins": [
      "expo-secure-store",
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#5C6BC0",
          "sounds": ["./assets/notification-sound.wav"]
        }
      ]
    ]
  }
}
```

## Step 4: Budget Planning Features

### 4.1 Budget Recommendations
The system provides smart budget allocation based on event type:

```typescript
import { BudgetService } from '@/services/budgetService';

// Get budget recommendations
const recommendation = BudgetService.getBudgetRecommendation(
  'wedding',    // Event type
  25000,        // Total budget
  150           // Guest count
);

// Returns allocation percentages:
// - Venue: 40%
// - Catering: 30%
// - Photography: 10%
// - Entertainment: 8%
// - etc.
```

### 4.2 Expense Tracking
Track expenses across different categories:

```typescript
// Add an expense
const expense = await BudgetService.addExpense({
  event_id: 'event-123',
  category: 'catering',
  vendor_name: 'Elite Catering Co.',
  description: 'Wedding catering for 150 guests',
  amount: 7500.00,
  date: '2024-02-01',
  status: 'pending'
});

// Get event expenses
const expenses = await BudgetService.getEventExpenses('event-123');

// Calculate budget summary
const summary = BudgetService.calculateBudgetSummary(totalBudget, expenses);
```

### 4.3 Budget Alerts
Automatic alerts when approaching budget limits:

```typescript
const alerts = BudgetService.getBudgetAlerts(categories, expenses);
// Returns alerts for:
// - Over budget categories (danger)
// - Near budget limit (warning)
// - Underutilized important categories (info)
```

## Step 5: Smart Notification Features

### 5.1 Adding Occasions
Users can add important dates to remember:

```typescript
import { NotificationService } from '@/services/notificationService';

// Add a birthday reminder
const occasion = await NotificationService.addOccasionReminder({
  user_id: 'user-123',
  person_name: 'Mom',
  person_relationship: 'family',
  occasion_type: 'birthday',
  date: '05-15',  // MM-DD format for recurring
  is_recurring: true,
  notes: 'Don\'t forget her favorite flowers!',
  notification_days_before: [30, 7, 1]  // Remind 30 days, 1 week, 1 day before
});
```

### 5.2 Occasion Types Supported
- 🎂 **Birthday** - Annual birthday celebrations
- 💕 **Anniversary** - Wedding anniversaries and relationship milestones
- 💒 **Wedding** - Wedding ceremonies and receptions
- 🎓 **Graduation** - Academic achievements and ceremonies
- 🎉 **Promotion** - Career milestones and job celebrations
- 👶 **Baby Shower** - Welcoming new arrivals
- 🎊 **Retirement** - Career completion celebrations
- 🏠 **Housewarming** - New home celebrations
- 💍 **Engagement** - Engagement parties and announcements

### 5.3 Relationship Categories
Track your relationship to each person:
- **Family** - Parents, siblings, relatives
- **Friend** - Personal friends and close acquaintances
- **Colleague** - Work relationships and professional contacts
- **Other** - Neighbors, acquaintances, etc.

### 5.4 Smart Notification Timing
Customize when you want to be reminded:
- **1 month before** - Early planning time
- **2 weeks before** - Venue booking and major arrangements
- **1 week before** - Final preparations and confirmations
- **3 days before** - Last-minute shopping and preparations
- **1 day before** - Final reminders and setup
- **On the day** - Day-of reminders

## Step 6: Usage Examples

### 6.1 Budget Planning Workflow
```typescript
// 1. Navigate to budget planning
navigation.navigate('BudgetPlanning', {
  eventId: 'event-123',
  eventType: 'wedding',
  totalBudget: 25000,
  guestCount: 150
});

// 2. System generates smart allocation
// 3. User can adjust categories and track expenses
// 4. Real-time alerts for budget overruns
```

### 6.2 Occasion Management Workflow
```typescript
// 1. Add important dates
await NotificationService.addOccasionReminder({...});

// 2. Get upcoming occasions
const upcoming = await NotificationService.getUpcomingOccasions(userId);

// 3. Quick action to plan event
navigation.navigate('CreateEvent', {
  occasionType: 'birthday',
  personName: 'Mom',
  suggestedDate: '2024-05-15'
});
```

## Step 7: Screen Integration

### 7.1 Budget Planning Screen
- **Overview Tab** - Budget summary with pie chart
- **Categories Tab** - Detailed category breakdown
- **Expenses Tab** - Expense list and management
- **Insights Tab** - AI-powered tips and recommendations

### 7.2 Notifications Screen
- **Upcoming Tab** - Next 30 days of occasions
- **All Occasions Tab** - Complete list grouped by type
- **Settings Tab** - Notification preferences and statistics

## Step 8: AI Integration

### 8.1 Budget AI Features
- **Smart Allocation** - Event-type specific budget recommendations
- **Cost Predictions** - Per-person cost analysis
- **Optimization Tips** - Money-saving suggestions
- **Warning System** - Budget risk alerts

### 8.2 Notification AI Features
- **Smart Templates** - Personalized notification messages
- **Timing Optimization** - Best times to send reminders
- **Event Suggestions** - AI-powered event planning recommendations
- **Context Awareness** - Relationship-based messaging

## Step 9: Testing

### 9.1 Budget Planning Tests
```typescript
// Test budget recommendations
const rec = BudgetService.getBudgetRecommendation('wedding', 25000, 150);
console.log('Venue allocation:', rec.allocation.venue); // Should be 40%

// Test expense tracking
const expense = await BudgetService.addExpense({...});
console.log('Expense added:', expense.id);
```

### 9.2 Notification Tests
```typescript
// Test occasion creation
const occasion = await NotificationService.addOccasionReminder({...});
console.log('Occasion created:', occasion.id);

// Test upcoming occasions
const upcoming = await NotificationService.getUpcomingOccasions(userId);
console.log('Upcoming occasions:', upcoming.length);
```

## Step 10: Customization

### 10.1 Budget Categories
Modify budget categories in `BudgetService.DEFAULT_ALLOCATIONS`:

```typescript
wedding: {
  venue: 40,      // Adjust percentages
  catering: 30,   // Add new categories
  photography: 10,
  // ... custom categories
}
```

### 10.2 Notification Templates
Customize notification messages in `NotificationService.NOTIFICATION_TEMPLATES`:

```typescript
{
  id: 'birthday',
  occasion_type: 'birthday',
  title_template: "🎂 {person_name}'s Birthday Coming Up!",
  body_template: "Don't forget {person_name}'s birthday is {time_until}. Time to plan something special!",
  emoji: '🎂',
  suggested_actions: ['Plan Party', 'Buy Gift', 'Send Card'],
}
```

## Features Summary

### ✅ Budget Planning System
- Smart budget allocation by event type
- Visual budget tracking with charts
- Expense management with vendor integration
- Real-time budget alerts and warnings
- Category-based spending analysis

### ✅ Smart Notification System
- Person-centric occasion tracking
- Relationship-based organization
- Customizable reminder timing
- Recurring and one-time events
- Quick event planning integration

### ✅ AI-Powered Features
- Budget recommendations and optimization
- Smart notification templates
- Context-aware suggestions
- Predictive cost analysis

The budget planning and notification systems are now fully integrated and ready to help users manage their event finances and never miss important occasions! 🎉💰🔔
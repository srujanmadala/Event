-- Budget and Notifications Schema Extension
-- Add tables for budget planning and occasion reminders

-- Expenses table for budget tracking
CREATE TABLE expenses (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    category VARCHAR(100) NOT NULL,
    vendor_name VARCHAR(255),
    description TEXT NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    date DATE NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'paid', 'overdue')),
    receipt_url TEXT,
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Occasion reminders table
CREATE TABLE occasion_reminders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    person_name VARCHAR(255) NOT NULL,
    person_relationship VARCHAR(50) NOT NULL CHECK (person_relationship IN ('family', 'friend', 'colleague', 'other')),
    occasion_type VARCHAR(100) NOT NULL,
    date VARCHAR(10) NOT NULL, -- MM-DD for recurring, YYYY-MM-DD for one-time
    is_recurring BOOLEAN DEFAULT TRUE,
    notes TEXT,
    notification_days_before INTEGER[] DEFAULT ARRAY[30, 7, 1],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scheduled notifications table
CREATE TABLE scheduled_notifications (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    occasion_id UUID REFERENCES occasion_reminders(id) ON DELETE CASCADE,
    notification_type VARCHAR(50) NOT NULL CHECK (notification_type IN ('reminder', 'event_upcoming', 'budget_alert', 'vendor_follow_up')),
    title VARCHAR(255) NOT NULL,
    body TEXT NOT NULL,
    scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
    data JSONB DEFAULT '{}',
    sent BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX idx_expenses_event_id ON expenses(event_id);
CREATE INDEX idx_expenses_category ON expenses(category);
CREATE INDEX idx_expenses_date ON expenses(date);
CREATE INDEX idx_expenses_status ON expenses(status);

CREATE INDEX idx_occasion_reminders_user_id ON occasion_reminders(user_id);
CREATE INDEX idx_occasion_reminders_date ON occasion_reminders(date);
CREATE INDEX idx_occasion_reminders_occasion_type ON occasion_reminders(occasion_type);
CREATE INDEX idx_occasion_reminders_recurring ON occasion_reminders(is_recurring);

CREATE INDEX idx_scheduled_notifications_user_id ON scheduled_notifications(user_id);
CREATE INDEX idx_scheduled_notifications_scheduled_for ON scheduled_notifications(scheduled_for);
CREATE INDEX idx_scheduled_notifications_sent ON scheduled_notifications(sent);
CREATE INDEX idx_scheduled_notifications_type ON scheduled_notifications(notification_type);

-- Add updated_at triggers
CREATE TRIGGER update_expenses_updated_at 
    BEFORE UPDATE ON expenses 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_occasion_reminders_updated_at 
    BEFORE UPDATE ON occasion_reminders 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add some sample data for testing
INSERT INTO occasion_reminders (user_id, person_name, person_relationship, occasion_type, date, is_recurring, notes, notification_days_before) VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'Mom',
    'family',
    'birthday',
    '05-15',
    true,
    'Don''t forget her favorite flowers!',
    ARRAY[30, 7, 1]
),
(
    '550e8400-e29b-41d4-a716-446655440001',
    'Sarah Johnson',
    'friend',
    'wedding',
    '2024-08-20',
    false,
    'Beach wedding in Malibu',
    ARRAY[60, 30, 7, 1]
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    'Dad',
    'family',
    'anniversary',
    '09-12',
    true,
    '25th wedding anniversary',
    ARRAY[30, 14, 3]
);

-- Add sample expenses
INSERT INTO expenses (event_id, category, vendor_name, description, amount, date, status) VALUES
(
    '770e8400-e29b-41d4-a716-446655440001',
    'venue',
    'Central Park Events',
    'Wedding venue booking deposit',
    5000.00,
    '2024-01-15',
    'paid'
),
(
    '770e8400-e29b-41d4-a716-446655440001',
    'catering',
    'Elite Catering Co.',
    'Wedding catering for 150 guests',
    7500.00,
    '2024-02-01',
    'pending'
),
(
    '770e8400-e29b-41d4-a716-446655440001',
    'photography',
    'Perfect Moments Photography',
    'Wedding photography package',
    2500.00,
    '2024-01-20',
    'paid'
);
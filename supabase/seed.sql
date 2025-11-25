-- Seed data for Event Planning App

-- Insert sample users
INSERT INTO users (id, email, name, phone, timezone, locale, profile_preferences) VALUES
(
    '550e8400-e29b-41d4-a716-446655440001',
    'john.doe@example.com',
    'John Doe',
    '+1234567890',
    'America/New_York',
    'en-US',
    '{"ai_assistance_level": "high", "notification_preferences": {"email": true, "push": true, "sms": false}}'
),
(
    '550e8400-e29b-41d4-a716-446655440002',
    'jane.smith@example.com',
    'Jane Smith',
    '+1987654321',
    'America/Los_Angeles',
    'en-US',
    '{"ai_assistance_level": "medium", "notification_preferences": {"email": true, "push": true, "sms": true}}'
);

-- Insert sample vendors
INSERT INTO vendors (id, name, email, phone, category, location, price_range, tags, rating, review_count, verified) VALUES
(
    '660e8400-e29b-41d4-a716-446655440001',
    'Elite Catering Co.',
    'contact@elitecatering.com',
    '+1555123456',
    'catering',
    'New York, NY',
    'high',
    ARRAY['wedding', 'corporate', 'fine-dining'],
    4.8,
    127,
    true
),
(
    '660e8400-e29b-41d4-a716-446655440002',
    'Bloom & Blossom Florists',
    'info@bloomblossom.com',
    '+1555234567',
    'florist',
    'Los Angeles, CA',
    'medium',
    ARRAY['wedding', 'birthday', 'anniversary'],
    4.6,
    89,
    true
);

-- Insert sample events
INSERT INTO events (id, user_id, title, description, event_date, location, occasion_type, budget_total, status) VALUES
(
    '770e8400-e29b-41d4-a716-446655440001',
    '550e8400-e29b-41d4-a716-446655440001',
    'Sarah & Mike Wedding',
    'Outdoor wedding ceremony and reception for 150 guests',
    '2024-06-15 16:00:00+00',
    'Central Park, New York',
    'wedding',
    25000.00,
    'planning'
);
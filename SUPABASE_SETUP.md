# Supabase Setup Guide

This guide will help you set up Supabase for the Event Planning App with full authentication support.

## Prerequisites

- Node.js and npm installed
- Expo CLI installed
- A Supabase account (free tier works fine)

## Step 1: Create a Supabase Project

1. Go to [https://supabase.com](https://supabase.com) and sign up/login
2. Click "New Project"
3. Fill in the project details:
   - **Name**: EventPro (or your preferred name)
   - **Database Password**: Create a strong password (save this!)
   - **Region**: Choose the closest region to your users
   - **Pricing Plan**: Free tier is sufficient for development

4. Wait for the project to be created (takes ~2 minutes)

## Step 2: Get Your API Credentials

1. In your Supabase project dashboard, go to **Settings** → **API**
2. You'll find two important values:
   - **Project URL**: Something like `https://xxxxxxxxxxxxx.supabase.co`
   - **anon/public key**: A long JWT token starting with `eyJ...`

3. Copy these values - you'll need them in the next step

## Step 3: Configure Environment Variables

1. Open the `.env` file in the root of your project
2. Replace the placeholder values with your actual Supabase credentials:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here

# Optional: For admin operations (keep this secret!)
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here
```

**Important**: 
- Never commit the `.env` file with real credentials to version control
- The `.env` file is already in `.gitignore`
- For production, use environment variables in your hosting platform

## Step 4: Run Database Migrations

### Option A: Using Supabase CLI (Recommended)

1. Install Supabase CLI:
```bash
npm install -g supabase
```

2. Login to Supabase:
```bash
supabase login
```

3. Link your project:
```bash
supabase link --project-ref your-project-id
```

4. Run migrations:
```bash
supabase db push
```

### Option B: Using SQL Editor (Manual)

1. Go to your Supabase project dashboard
2. Click on **SQL Editor** in the left sidebar
3. Click **New Query**
4. Copy the contents of `supabase/migrations/001_initial_schema.sql`
5. Paste into the SQL editor and click **Run**
6. Repeat for `supabase/migrations/002_budget_notifications.sql`

## Step 5: Seed Sample Data (Optional)

To add sample vendors and test data:

1. Go to **SQL Editor** in Supabase dashboard
2. Copy the contents of `supabase/seed.sql`
3. Paste and run the query

## Step 6: Configure Authentication

### Enable Email Authentication

1. Go to **Authentication** → **Providers** in Supabase dashboard
2. Make sure **Email** is enabled
3. Configure email settings:
   - **Enable email confirmations**: Toggle based on your needs
   - **Secure email change**: Recommended to enable
   - **Secure password change**: Recommended to enable

### Configure Email Templates (Optional)

1. Go to **Authentication** → **Email Templates**
2. Customize the templates for:
   - Confirmation email
   - Password reset
   - Magic link
   - Email change

### Enable Social Authentication (Optional)

To enable Google, Apple, or other social logins:

1. Go to **Authentication** → **Providers**
2. Enable the providers you want (e.g., Google, Apple)
3. Follow the provider-specific setup instructions
4. Add the OAuth credentials

## Step 7: Test the Setup

1. Restart your Expo development server:
```bash
npm start
```

2. Clear the app cache if needed:
```bash
npm start -- --clear
```

3. Try to register a new account:
   - Open the app
   - Go to the Register screen
   - Enter email and password
   - Submit the form

4. Check if the user was created:
   - Go to Supabase dashboard → **Authentication** → **Users**
   - You should see your new user

## Step 8: Verify Database Tables

1. Go to **Table Editor** in Supabase dashboard
2. You should see these tables:
   - `users`
   - `events`
   - `vendors`
   - `bookings`
   - `reviews`
   - `chat_sessions`
   - `chat_messages`
   - `occasions` (from budget notifications migration)
   - `budget_notifications` (from budget notifications migration)

## Troubleshooting

### "Supabase is not configured" Error

- Make sure your `.env` file has the correct credentials
- Restart the Expo development server after updating `.env`
- Check that the URL starts with `https://` and ends with `.supabase.co`

### Authentication Not Working

- Verify email authentication is enabled in Supabase dashboard
- Check if Row Level Security (RLS) policies are properly set up
- Look at the browser console or React Native debugger for error messages

### Database Connection Issues

- Verify your Supabase project is active (not paused)
- Check if your API keys are correct
- Ensure your IP is not blocked (check Supabase dashboard → Settings → API)

### Migration Errors

- Make sure you're running migrations in order (001, then 002)
- Check for syntax errors in the SQL files
- Verify you have the necessary permissions

## Security Best Practices

1. **Never expose service role key**: Only use it server-side
2. **Use Row Level Security**: Already configured in migrations
3. **Validate user input**: Always validate on both client and server
4. **Use HTTPS**: Supabase uses HTTPS by default
5. **Rotate keys regularly**: Especially if they're compromised
6. **Enable MFA**: For admin accounts in Supabase dashboard

## Development vs Production

### Development
- Use the anon key for client-side operations
- Test with email confirmations disabled for faster testing
- Use mock data when Supabase is not configured

### Production
- Enable email confirmations
- Set up custom SMTP for emails
- Configure proper CORS settings
- Use environment variables for all secrets
- Enable rate limiting
- Set up monitoring and alerts

## Next Steps

1. **Customize the schema**: Add more fields as needed
2. **Set up storage**: For user avatars and event images
3. **Configure realtime**: For live updates
4. **Add more RLS policies**: For fine-grained access control
5. **Set up Edge Functions**: For server-side logic

## Support

- Supabase Documentation: https://supabase.com/docs
- Supabase Discord: https://discord.supabase.com
- GitHub Issues: Create an issue in this repository

## Demo Credentials

When Supabase is not configured, the app uses mock data with these credentials:
- Email: `demo@example.com`
- Password: Any password (authentication is bypassed)

This allows you to test the app without setting up Supabase first.

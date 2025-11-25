# Quick Start Guide

Get your Event Planning App up and running in minutes!

## Option 1: Quick Start (Without Supabase)

The app works out of the box with mock data - no setup required!

1. **Install dependencies**:
```bash
npm install
```

2. **Start the app**:
```bash
npm start
```

3. **Open in Expo Go**:
   - Scan the QR code with Expo Go app (iOS/Android)
   - Or press `i` for iOS simulator, `a` for Android emulator

4. **Login with mock credentials**:
   - Email: Any email (e.g., `test@example.com`)
   - Password: Any password
   - The app will use mock data for development

## Option 2: Full Setup (With Supabase)

For production-ready authentication and database:

### 1. Create Supabase Project

1. Go to [supabase.com](https://supabase.com) and create an account
2. Create a new project
3. Wait for it to initialize (~2 minutes)

### 2. Get Your Credentials

1. Go to **Settings** → **API** in your Supabase dashboard
2. Copy:
   - **Project URL** (e.g., `https://xxxxx.supabase.co`)
   - **anon public key** (starts with `eyJ...`)

### 3. Configure Environment

1. Create/edit `.env` file in project root:
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

2. Restart the development server:
```bash
npm start -- --clear
```

### 4. Set Up Database

**Option A - Using Supabase Dashboard:**
1. Go to **SQL Editor** in Supabase
2. Copy contents of `supabase/migrations/001_initial_schema.sql`
3. Paste and click **Run**
4. Repeat for `002_budget_notifications.sql`

**Option B - Using Supabase CLI:**
```bash
npm install -g supabase
supabase login
supabase link --project-ref your-project-id
supabase db push
```

### 5. Enable Authentication

1. Go to **Authentication** → **Providers** in Supabase
2. Make sure **Email** is enabled
3. (Optional) Disable email confirmation for testing

### 6. Test It Out!

1. Open the app
2. Click "Get Started"
3. Register with a real email
4. Check Supabase dashboard → **Authentication** → **Users**
5. You should see your new user!

## Features Available

### Without Supabase (Mock Mode)
✅ Full UI/UX
✅ Navigation
✅ Mock authentication
✅ Sample events and vendors
✅ All screens functional
❌ No data persistence
❌ No real authentication

### With Supabase (Production Mode)
✅ Everything from Mock Mode
✅ Real authentication
✅ Data persistence
✅ User profiles
✅ Secure database
✅ Row-level security
✅ Real-time updates (optional)

## Troubleshooting

### App won't start
```bash
# Clear cache and restart
npm start -- --clear

# Or reset everything
rm -rf node_modules
npm install
npm start
```

### "Supabase not configured" message
- This is normal! The app works without Supabase
- To enable Supabase, follow Option 2 above
- Make sure `.env` file has correct credentials

### Authentication not working
- Check if Supabase URL and key are correct
- Verify email provider is enabled in Supabase
- Look at console logs for error messages
- Try clearing app data and restarting

### Database errors
- Make sure migrations ran successfully
- Check Supabase dashboard for error logs
- Verify RLS policies are enabled

## Next Steps

1. **Customize the app**: Edit screens, add features
2. **Add your branding**: Update colors, logos, text
3. **Configure AI features**: Add OpenAI API key for AI assistant
4. **Set up storage**: For user avatars and event photos
5. **Deploy**: Build for iOS/Android

## Need Help?

- 📖 Full setup guide: See `SUPABASE_SETUP.md`
- 🐛 Found a bug: Create an issue on GitHub
- 💬 Questions: Check the documentation

## Demo Credentials (Mock Mode)

When Supabase is not configured:
- **Email**: Any email (e.g., `demo@example.com`)
- **Password**: Any password
- **Note**: Data won't persist between sessions

## Production Checklist

Before deploying to production:

- [ ] Set up Supabase project
- [ ] Run all database migrations
- [ ] Enable email authentication
- [ ] Configure email templates
- [ ] Set up custom SMTP (optional)
- [ ] Add environment variables to hosting platform
- [ ] Enable RLS policies
- [ ] Test authentication flow
- [ ] Set up error monitoring
- [ ] Configure rate limiting
- [ ] Add analytics (optional)
- [ ] Test on real devices
- [ ] Submit to app stores

Happy coding! 🎉

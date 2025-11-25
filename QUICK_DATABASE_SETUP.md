# ⚡ Quick Database Setup - 10 Minutes

The fastest way to get your database connected!

---

## 📋 What You Need

Before starting, have ready:
- ✅ A web browser
- ✅ An email address
- ✅ 10 minutes of time

---

## 🚀 5 Simple Steps

### Step 1: Create Supabase Account (2 min)
1. Go to: **https://supabase.com**
2. Click **"Start your project"**
3. Sign up with GitHub, Google, or Email
4. Verify your email if needed

### Step 2: Create Project (2 min)
1. Click **"New Project"**
2. Fill in:
   - **Name**: `EventApp`
   - **Password**: Click "Generate" (save it!)
   - **Region**: Choose closest to you
   - **Plan**: Free
3. Click **"Create new project"**
4. Wait 2-3 minutes ⏳

### Step 3: Get Your Keys (1 min)
1. Click **Settings** ⚙️ (bottom left)
2. Click **API**
3. Copy these two values:
   - **Project URL**: `https://xxxxx.supabase.co`
   - **anon public**: `eyJhbGci...` (long key)

### Step 4: Send Me Your Keys (1 min)
Reply with:
```
URL: [paste your URL here]
KEY: [paste your key here]
```

**I'll automatically:**
- ✅ Update your `.env` file
- ✅ Prepare the database SQL
- ✅ Test the connection

### Step 5: Run SQL (2 min)
1. In Supabase, click **SQL Editor** (left sidebar)
2. Click **"New query"**
3. I'll give you SQL to paste
4. Click **"Run"**
5. Done! ✅

---

## 🎯 Alternative: Do It Yourself

If you prefer to configure manually:

**Update `.env` file:**
```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Run migrations:**
1. Go to SQL Editor in Supabase
2. Copy content from `supabase/migrations/001_initial_schema.sql`
3. Paste and run
4. Repeat for `002_budget_notifications.sql`
5. Repeat for `003_user_preferences.sql`

**Restart app:**
```bash
npx expo start --clear
```

---

## ✅ How to Test

1. Open your app
2. Register a new account
3. Go to Supabase → Authentication → Users
4. You should see your user! 🎉

---

## 🆘 Stuck?

Just tell me:
- "I'm at step X"
- "I see this error: [error message]"
- "Here are my keys: [URL and KEY]"

I'm here to help! 🚀

---

## 📖 Want More Details?

See `COMPLETE_DATABASE_SETUP_GUIDE.md` for:
- Detailed explanations
- What each step does
- Database structure
- Troubleshooting
- Learning resources

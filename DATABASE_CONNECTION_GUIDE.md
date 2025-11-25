# 🗄️ Database Connection Guide - Step by Step

Follow these steps to connect your Supabase database to the app.

---

## ✅ Step 1: Create Supabase Account

1. Go to **https://supabase.com**
2. Click **"Start your project"** or **"Sign In"**
3. Sign up with GitHub, Google, or Email
4. Verify your email if needed

---

## ✅ Step 2: Create New Project

1. Click **"New Project"** button
2. Fill in the details:
   - **Name**: `EventPlanningApp` (or any name you like)
   - **Database Password**: Create a strong password
     - **IMPORTANT**: Save this password somewhere safe!
   - **Region**: Choose closest to you (e.g., `US East`, `Europe West`)
   - **Pricing Plan**: Select **Free** (perfect for development)

3. Click **"Create new project"**
4. Wait 2-3 minutes for setup to complete

---

## ✅ Step 3: Get Your API Keys

1. Once project is ready, go to **Settings** (gear icon in sidebar)
2. Click **"API"** in the Settings menu
3. You'll see two important values:

   **Project URL:**
   ```
   https://xxxxxxxxxxxxx.supabase.co
   ```

   **anon public key:**
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS...
   ```

4. **Copy both values** - you'll need them in the next step

---

## ✅ Step 4: Configure Your App

**I'll help you update the `.env` file with your credentials.**

Just provide me with:
- Your Supabase Project URL
- Your Supabase Anon Key

Then I'll update the `.env` file for you!

---

## ✅ Step 5: Set Up Database Tables

Once your `.env` is configured, we'll run the database migrations to create all the tables.

### Method 1: Using Supabase Dashboard (Easiest)

1. In Supabase dashboard, click **"SQL Editor"** in sidebar
2. Click **"New query"**
3. I'll provide you the SQL to copy and paste
4. Click **"Run"** to execute

### Method 2: Using Supabase CLI (Advanced)

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link project
supabase link --project-ref your-project-id

# Push migrations
supabase db push
```

---

## ✅ Step 6: Enable Authentication

1. In Supabase dashboard, go to **Authentication** → **Providers**
2. Make sure **Email** is enabled (should be by default)
3. Optional: Disable "Confirm email" for easier testing
   - Go to **Authentication** → **Settings**
   - Toggle off "Enable email confirmations"

---

## ✅ Step 7: Test Connection

1. Restart your app:
   ```bash
   npx expo start --clear
   ```

2. Open the app on your phone
3. Try to register a new account
4. Check Supabase dashboard → **Authentication** → **Users** to see if user was created

---

## 🎯 Quick Start (Tell Me Your Keys)

**Just send me:**
1. Your Supabase URL
2. Your Supabase Anon Key

**I'll:**
1. Update your `.env` file
2. Provide the SQL to run in Supabase dashboard
3. Test the connection

---

## 📝 What Happens Next

Once connected, your app will have:
- ✅ User authentication (register/login)
- ✅ Event management
- ✅ Vendor listings
- ✅ Budget tracking
- ✅ Notifications
- ✅ Chat history
- ✅ All data persisted in cloud database

---

## 🆘 Need Help?

Just tell me:
- "I created the project, here are my keys: [URL] and [KEY]"
- "I'm stuck at step X"
- "Show me the SQL to run"

I'm here to help! 🚀

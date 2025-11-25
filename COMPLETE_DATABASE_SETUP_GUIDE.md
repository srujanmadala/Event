# 🗄️ Complete Database Setup Guide - Detailed Explanation

This guide explains everything you need to know about setting up your database for the Event Planning App.

---

## 📚 Table of Contents
1. [What is Supabase and Why Do We Need It?](#what-is-supabase)
2. [Understanding Database Concepts](#understanding-databases)
3. [Step-by-Step Setup Process](#setup-process)
4. [Understanding the Database Structure](#database-structure)
5. [Testing Your Connection](#testing)
6. [Troubleshooting Common Issues](#troubleshooting)

---

## 🤔 What is Supabase and Why Do We Need It? {#what-is-supabase}

### What is Supabase?
Supabase is a **Backend-as-a-Service** (BaaS) platform. Think of it as a ready-made backend for your app that provides:

- **Database**: PostgreSQL database to store all your app data
- **Authentication**: User login/signup system
- **Storage**: File storage for images and documents
- **Real-time**: Live updates when data changes
- **APIs**: Automatic REST and GraphQL APIs

### Why Do We Need It?
Your Event Planning App needs to:
- ✅ Store user accounts (email, password, profile)
- ✅ Save events created by users
- ✅ Store vendor information
- ✅ Keep track of bookings and budgets
- ✅ Save chat history
- ✅ Store notifications and preferences

Without a database, all this data would disappear when you close the app!

### Why Supabase Instead of Others?
- **Free tier**: Perfect for development and small apps
- **Easy to use**: No complex server setup needed
- **PostgreSQL**: Industry-standard, powerful database
- **Built-in auth**: No need to build login system from scratch
- **Real-time**: Get live updates automatically

---

## 📖 Understanding Database Concepts {#understanding-databases}

### What is a Database?
A database is like a **digital filing cabinet** that stores information in organized tables.

**Example:**
```
Users Table:
┌────┬──────────────┬──────────────┬────────────┐
│ ID │ Email        │ Name         │ Created    │
├────┼──────────────┼──────────────┼────────────┤
│ 1  │ john@ex.com  │ John Doe     │ 2024-01-15 │
│ 2  │ jane@ex.com  │ Jane Smith   │ 2024-01-16 │
└────┴──────────────┴──────────────┴────────────┘

Events Table:
┌────┬──────────┬──────────────┬────────────┬──────────┐
│ ID │ User_ID  │ Event Name   │ Date       │ Budget   │
├────┼──────────┼──────────────┼────────────┼──────────┤
│ 1  │ 1        │ Birthday     │ 2024-03-20 │ $500     │
│ 2  │ 1        │ Wedding      │ 2024-06-15 │ $10,000  │
└────┴──────────┴──────────────┴────────────┴──────────┘
```

### Key Terms to Know:

**Table**: Like a spreadsheet - stores one type of data (users, events, vendors)

**Row**: One entry in a table (one user, one event)

**Column**: A field in the table (email, name, date)

**Primary Key**: Unique ID for each row (like a student ID number)

**Foreign Key**: Links tables together (User_ID in Events table links to Users table)

**API Key**: A password that lets your app talk to the database

**Migration**: A script that creates or updates database tables

---

## 🚀 Step-by-Step Setup Process {#setup-process}

### STEP 1: Create Supabase Account (5 minutes)

**What you're doing:** Creating an account on Supabase's website

**How to do it:**

1. Open your web browser
2. Go to: **https://supabase.com**
3. Click the **"Start your project"** button (top right)
4. Choose how to sign up:
   - **GitHub** (recommended if you have GitHub account)
   - **Google** (use your Gmail)
   - **Email** (any email address)

5. If using email:
   - Enter your email address
   - Create a password (make it strong!)
   - Click "Sign Up"
   - Check your email for verification link
   - Click the link to verify

**What happens:** You now have a Supabase account (like creating a Gmail account)

---

### STEP 2: Create a New Project (3 minutes)

**What you're doing:** Creating a new database for your app (like creating a new Google Drive folder)

**How to do it:**

1. After logging in, you'll see the Supabase dashboard
2. Click the **"New Project"** button (big green button)
3. You'll see a form with these fields:

   **Organization:**
   - If this is your first time, it will auto-create one
   - Just leave it as is

   **Project Name:**
   - Type: `EventPlanningApp` (or any name you like)
   - This is just a label for you to identify the project

   **Database Password:**
   - Click "Generate a password" button (recommended)
   - **CRITICAL**: Copy this password and save it somewhere safe!
   - You'll need this if you want to connect directly to the database later
   - Example: `xK9#mP2$vL8@qR5`

   **Region:**
   - Choose the location closest to you:
     - `US East (North Virginia)` - if you're in USA/Americas
     - `Europe West (Ireland)` - if you're in Europe
     - `Southeast Asia (Singapore)` - if you're in Asia
     - `Australia (Sydney)` - if you're in Australia
   - Why? Closer = faster response times

   **Pricing Plan:**
   - Select **"Free"** (it's perfect for development)
   - Free tier includes:
     - 500 MB database space
     - 1 GB file storage
     - 50,000 monthly active users
     - Unlimited API requests

4. Click **"Create new project"** button

5. Wait 2-3 minutes while Supabase:
   - Creates your database
   - Sets up authentication
   - Generates API keys
   - Configures security

**What happens:** Supabase creates a complete backend infrastructure for your app

---

### STEP 3: Get Your API Credentials (2 minutes)

**What you're doing:** Getting the "keys" that let your app connect to the database

**How to do it:**

1. Once your project is ready, you'll see the project dashboard
2. Look at the left sidebar (vertical menu)
3. Click the **gear icon** ⚙️ at the bottom (this is "Settings")
4. In the Settings menu, click **"API"**
5. You'll see a page with important information:

   **Project URL:**
   ```
   https://abcdefghijklmnop.supabase.co
   ```
   - This is your database's address on the internet
   - Like a website URL, but for your database
   - Each project gets a unique URL

   **API Keys Section:**
   
   You'll see two keys:

   **anon public** (this is what you need):
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoiYW5vbiIsImlhdCI6MTYzOTU4MjQwMCwiZXhwIjoxOTU1MTU4NDAwfQ.abcdefghijklmnopqrstuvwxyz123456789
   ```
   - This is safe to use in your app
   - It has limited permissions (can't delete everything)
   - Users can see this key (it's okay!)

   **service_role** (DON'T use this in your app):
   ```
   eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImFiY2RlZmdoaWprbG1ub3AiLCJyb2xlIjoic2VydmljZV9yb2xlIiwiaWF0IjoxNjM5NTgyNDAwLCJleHAiOjE5NTUxNTg0MDB9.zyxwvutsrqponmlkjihgfedcba987654321
   ```
   - This has FULL access (can delete everything!)
   - Only use on a secure server, NEVER in your app
   - Keep this secret!

6. **Copy both values:**
   - Click the copy icon 📋 next to "Project URL"
   - Paste it in a text file temporarily
   - Click the copy icon 📋 next to "anon public" key
   - Paste it in the same text file

**What happens:** You now have the credentials your app needs to connect to the database

---

### STEP 4: Configure Your App (1 minute)

**What you're doing:** Telling your app where to find the database

**Option A: Let Me Do It For You (Easiest)**

Just send me your credentials in this format:
```
URL: https://your-project-id.supabase.co
KEY: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

I'll update your `.env` file automatically!

**Option B: Do It Yourself**

1. In your project folder, open the file named `.env`
2. Find these lines:
   ```
   # EXPO_PUBLIC_SUPABASE_URL=your_supabase_project_url
   # EXPO_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

3. Remove the `#` and replace with your actual values:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://abcdefghijklmnop.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

4. Save the file

**What happens:** Your app now knows how to connect to your database

**Why `.env` file?**
- Keeps secrets separate from code
- Easy to change without editing code
- Can have different values for development vs production
- Won't be uploaded to GitHub (it's in `.gitignore`)

---

### STEP 5: Create Database Tables (5 minutes)

**What you're doing:** Creating the structure to store your data (like creating folders and labels in a filing cabinet)

**Understanding Migrations:**
A migration is a SQL script that creates or modifies database tables. Your app has 3 migration files:
- `001_initial_schema.sql` - Creates main tables (users, events, vendors, etc.)
- `002_budget_notifications.sql` - Adds budget and notification features
- `003_user_preferences.sql` - Adds user preferences and settings

**Method 1: Using Supabase Dashboard (Recommended for Beginners)**

1. Go back to your Supabase project dashboard
2. Look at the left sidebar
3. Click **"SQL Editor"** (icon looks like `</>`)
4. Click **"New query"** button (top right)
5. You'll see an empty text box

Now, I'll give you the SQL to copy and paste. Tell me when you're ready!

**Method 2: Using Supabase CLI (For Advanced Users)**

If you're comfortable with command line:

```bash
# Install Supabase CLI globally
npm install -g supabase

# Login to Supabase (opens browser)
supabase login

# Link your project (replace with your project ID from URL)
supabase link --project-ref abcdefghijklmnop

# Push all migrations to database
supabase db push
```

**What happens:** Your database now has all the tables needed to store:
- User accounts
- Events
- Vendors
- Bookings
- Reviews
- Chat messages
- Notifications
- Budget tracking
- User preferences

---

### STEP 6: Enable Authentication (2 minutes)

**What you're doing:** Turning on the login/signup system

**How to do it:**

1. In Supabase dashboard, click **"Authentication"** in left sidebar
2. Click **"Providers"** tab
3. You'll see a list of login methods:
   - **Email** ✅ (should already be enabled)
   - Google
   - GitHub
   - Apple
   - etc.

4. Make sure **Email** has a green checkmark ✅

5. For easier testing, disable email confirmation:
   - Click **"Settings"** tab (under Authentication)
   - Scroll down to "Email Auth"
   - Find "Enable email confirmations"
   - Toggle it **OFF** (for development only!)
   - Why? So you can test without checking email every time

6. Click **"Save"** if you made changes

**What happens:** Users can now register and login to your app

**Understanding Authentication:**
- When a user signs up, Supabase creates an account
- Passwords are encrypted (hashed) - even you can't see them
- When user logs in, Supabase verifies password and gives a token
- Your app uses this token to prove the user is logged in
- Tokens expire after a while for security

---

### STEP 7: Add Sample Data (Optional, 3 minutes)

**What you're doing:** Adding fake vendors and data so you can test the app

**How to do it:**

1. Go to **SQL Editor** in Supabase dashboard
2. Click **"New query"**
3. I'll provide you the seed data SQL
4. Paste it and click **"Run"**

**What happens:** Your database now has:
- Sample vendors (caterers, photographers, venues)
- Sample events
- Sample reviews
- This lets you test the app without creating everything manually

---

### STEP 8: Test the Connection (5 minutes)

**What you're doing:** Making sure everything works!

**How to do it:**

1. Stop your Expo server if it's running (press Ctrl+C in terminal)

2. Start it again with cache cleared:
   ```bash
   npx expo start --clear
   ```

3. Open the app on your phone (scan QR code with Expo Go)

4. Try to register a new account:
   - Click "Register" or "Sign Up"
   - Enter email: `test@example.com`
   - Enter password: `password123`
   - Click "Register"

5. Check if it worked:
   - Go to Supabase dashboard
   - Click **"Authentication"** → **"Users"**
   - You should see your new user!

6. Try logging in:
   - Use the same email and password
   - You should be able to log in

7. Try creating an event:
   - Create a new event in the app
   - Go to Supabase dashboard
   - Click **"Table Editor"** → **"events"**
   - You should see your event!

**What happens:** You've confirmed that:
- ✅ App can connect to database
- ✅ Authentication works
- ✅ Data is being saved
- ✅ Everything is working!

---

## 🏗️ Understanding the Database Structure {#database-structure}

### Tables in Your Database:

**1. users** - User profiles
```
Columns:
- id: Unique user ID (auto-generated)
- email: User's email address
- full_name: User's display name
- avatar_url: Profile picture URL
- phone: Phone number
- created_at: When account was created
```

**2. events** - Events created by users
```
Columns:
- id: Unique event ID
- user_id: Who created this event (links to users table)
- title: Event name (e.g., "My Wedding")
- description: Event details
- event_date: When the event happens
- event_type: Type (wedding, birthday, etc.)
- budget: Total budget amount
- location: Where the event is
- guest_count: Number of guests
- status: planning/confirmed/completed
- created_at: When event was created
```

**3. vendors** - Service providers
```
Columns:
- id: Unique vendor ID
- name: Business name
- category: Type (caterer, photographer, venue, etc.)
- description: About the vendor
- price_range: $ to $$$$
- rating: Average rating (1-5 stars)
- location: Where they operate
- contact_email: How to reach them
- contact_phone: Phone number
- website: Their website
- image_url: Logo or photo
```

**4. bookings** - When users book vendors
```
Columns:
- id: Unique booking ID
- event_id: Which event (links to events table)
- vendor_id: Which vendor (links to vendors table)
- user_id: Who made the booking
- booking_date: When service is scheduled
- status: pending/confirmed/cancelled
- price: Agreed price
- notes: Special requests
```

**5. reviews** - User reviews of vendors
```
Columns:
- id: Unique review ID
- vendor_id: Which vendor
- user_id: Who wrote the review
- rating: 1-5 stars
- comment: Review text
- created_at: When posted
```

**6. chat_sessions** - AI chat conversations
```
Columns:
- id: Unique session ID
- user_id: Who's chatting
- title: Chat topic
- created_at: When started
- updated_at: Last message time
```

**7. chat_messages** - Individual messages
```
Columns:
- id: Unique message ID
- session_id: Which conversation
- role: 'user' or 'assistant'
- content: Message text
- created_at: When sent
```

**8. occasions** - Important dates to remember
```
Columns:
- id: Unique occasion ID
- user_id: Whose occasion
- title: Occasion name
- date: When it occurs
- category: Type (birthday, anniversary, etc.)
- recurring: Does it repeat yearly?
- notification_days: When to remind (e.g., 30 days before)
```

**9. budget_notifications** - Budget alerts
```
Columns:
- id: Unique notification ID
- user_id: Who to notify
- event_id: Which event
- message: Notification text
- type: warning/alert/info
- is_read: Has user seen it?
- created_at: When created
```

**10. user_preferences** - User settings
```
Columns:
- id: Unique preference ID
- user_id: Whose preferences
- theme: light/dark mode
- notifications_enabled: Allow notifications?
- email_notifications: Send emails?
- preferred_categories: Favorite event types
- budget_range: Typical budget
- location: Default location
```

### How Tables Connect:

```
users (id)
  ↓
  ├─→ events (user_id)
  │     ↓
  │     └─→ bookings (event_id)
  │           ↓
  │           └─→ vendors (vendor_id)
  │                 ↓
  │                 └─→ reviews (vendor_id)
  │
  ├─→ chat_sessions (user_id)
  │     ↓
  │     └─→ chat_messages (session_id)
  │
  ├─→ occasions (user_id)
  │
  ├─→ budget_notifications (user_id)
  │
  └─→ user_preferences (user_id)
```

---

## ✅ Testing Your Connection {#testing}

### Quick Tests:

**Test 1: Can you see the tables?**
1. Go to Supabase dashboard
2. Click "Table Editor"
3. You should see all 10 tables listed

**Test 2: Can you add data manually?**
1. Click on "vendors" table
2. Click "Insert row"
3. Fill in some data
4. Click "Save"
5. You should see the new row

**Test 3: Can your app connect?**
1. Open your app
2. Try to register
3. Check if user appears in Supabase dashboard

**Test 4: Can your app save data?**
1. Create an event in your app
2. Go to Supabase → Table Editor → events
3. You should see your event

---

## 🔧 Troubleshooting Common Issues {#troubleshooting}

### Issue 1: "Supabase is not configured"

**Cause:** App can't find your credentials

**Fix:**
1. Check `.env` file has correct URL and KEY
2. Make sure there are no extra spaces
3. Make sure lines don't start with `#`
4. Restart Expo server: `npx expo start --clear`

### Issue 2: "Invalid API key"

**Cause:** Wrong key or typo

**Fix:**
1. Go to Supabase → Settings → API
2. Copy the "anon public" key again
3. Make sure you copied the entire key (it's very long!)
4. Update `.env` file
5. Restart server

### Issue 3: "Table does not exist"

**Cause:** Migrations haven't been run

**Fix:**
1. Go to Supabase → SQL Editor
2. Run the migration SQL (I'll provide it)
3. Check Table Editor to confirm tables exist

### Issue 4: "Row Level Security policy violation"

**Cause:** Database security is blocking access

**Fix:**
1. This is normal - it means security is working!
2. Make sure you're logged in
3. RLS policies only allow users to access their own data

### Issue 5: App works but data doesn't save

**Cause:** Network issue or wrong configuration

**Fix:**
1. Check your internet connection
2. Check Supabase project is not paused (free tier pauses after inactivity)
3. Go to Supabase dashboard to wake it up
4. Try again

### Issue 6: "Failed to fetch"

**Cause:** Network or CORS issue

**Fix:**
1. Check internet connection
2. Make sure Supabase URL starts with `https://`
3. Make sure URL ends with `.supabase.co`
4. No extra characters or spaces

---

## 🎯 Next Steps

Once your database is connected:

1. **Test all features:**
   - Register/Login
   - Create events
   - Browse vendors
   - Make bookings
   - Use AI chat

2. **Add your own data:**
   - Create real events
   - Add more vendors
   - Test notifications

3. **Customize:**
   - Add more fields to tables
   - Create custom queries
   - Add more features

4. **Deploy:**
   - Your database is already in the cloud!
   - Just deploy your app
   - Everything will work automatically

---

## 📞 Need Help?

**If you're stuck, tell me:**
- Which step you're on
- What error message you see
- What you've tried so far

**I can help you:**
- Update your `.env` file
- Provide the SQL to run
- Debug connection issues
- Test your setup

**Ready to start?**
Just say: "I'm ready for Step 1" or "I'm stuck at Step X"

---

## 🎓 Learning Resources

Want to learn more?

- **Supabase Docs**: https://supabase.com/docs
- **PostgreSQL Tutorial**: https://www.postgresqltutorial.com/
- **SQL Basics**: https://www.w3schools.com/sql/
- **Database Design**: https://www.youtube.com/watch?v=ztHopE5Wnpc

---

**Remember:** Take your time, read carefully, and don't hesitate to ask questions! 🚀

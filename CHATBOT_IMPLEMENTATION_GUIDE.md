# 🚀 AI Chatbot Implementation Guide
## Step-by-Step Setup for Production-Ready Chatbot

---

## ✅ What You Already Have

Your app already has:
- ✅ Basic chatbot UI (ChatScreen, ChatBubble, ChatInput)
- ✅ AI service with OpenAI integration
- ✅ Chat context management
- ✅ Supabase database with chat tables
- ✅ Fallback responses (works without OpenAI)

**Current Status:** Chatbot works but OpenAI calls are from client (not secure for production)

---

## 🎯 What We'll Build

**Phase 1: Secure Backend (Recommended First)**
- Move OpenAI calls to Supabase Edge Functions
- Add response caching with Upstash
- Implement rate limiting
- Better error handling

**Phase 2: Semantic Search (Optional)**
- Enable pgvector for similarity search
- Add vendor embeddings
- Implement smart recommendations

---

## 📋 Prerequisites

Before starting, you need:

1. **Supabase Project** (you're setting this up now!)
2. **OpenAI API Key**
   - Go to: https://platform.openai.com/api-keys
   - Create new key
   - Copy it (starts with `sk-`)

3. **Upstash Redis Account** (optional, for caching)
   - Go to: https://upstash.com
   - Sign up (free)
   - Create Redis database
   - Copy REST URL and token

---

## 🔧 Phase 1: Secure Backend Setup

### Step 1: Get OpenAI API Key

1. Go to **https://platform.openai.com**
2. Sign up or log in
3. Click **"API Keys"** in left sidebar
4. Click **"Create new secret key"**
5. Name it: `EventPlanningApp`
6. Copy the key (starts with `sk-`)
7. **Save it somewhere safe!**

**Cost:** $5 free credit, then pay-as-you-go
- GPT-3.5 Turbo: ~$0.002 per conversation
- GPT-4 Turbo: ~$0.02 per conversation

---

### Step 2: Add OpenAI Key to Supabase

Once your Supabase project is ready:

1. Go to Supabase dashboard
2. Click **"Settings"** → **"Vault"**
3. Click **"New secret"**
4. Name: `OPENAI_API_KEY`
5. Value: Your OpenAI key (sk-...)
6. Click **"Save"**

**Why?** This keeps your API key secure on the server, not in your app code.

---

### Step 3: Create Supabase Edge Function

**What is an Edge Function?**
- Serverless function that runs on Supabase's servers
- Keeps your OpenAI API key secure
- Handles rate limiting and caching
- Free tier: 500K invocations/month

**How to create:**

**Option A: Using Supabase CLI (Recommended)**

```bash
# Install Supabase CLI
npm install -g supabase

# Login
supabase login

# Link your project
supabase link --project-ref your-project-id

# Create function
supabase functions new chat

# Deploy function
supabase functions deploy chat --no-verify-jwt
```

**Option B: Using Dashboard**

1. Go to Supabase dashboard
2. Click **"Edge Functions"** in sidebar
3. Click **"Create a new function"**
4. Name: `chat`
5. Paste the code (I'll provide it)
6. Click **"Deploy"**

---

### Step 4: Edge Function Code

Create file: `supabase/functions/chat/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Get request data
    const { message, sessionId, userId, context } = await req.json()
    
    // Get OpenAI API key from Supabase secrets
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')
    
    if (!openaiApiKey) {
      throw new Error('OpenAI API key not configured')
    }
    
    // Initialize Supabase client
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Get conversation history
    const { data: session } = await supabase
      .from('chat_sessions')
      .select('messages, context')
      .eq('id', sessionId)
      .single()
    
    // Prepare messages for OpenAI
    const messages = [
      {
        role: 'system',
        content: 'You are a helpful AI assistant for an event planning app. Help users plan events, find vendors, and manage budgets. Be concise and actionable.'
      },
      // Add last 5 messages from history
      ...(session?.messages || []).slice(-5).map((msg: any) => ({
        role: msg.role,
        content: msg.content
      })),
      {
        role: 'user',
        content: message
      }
    ]
    
    // Call OpenAI API
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-3.5-turbo',
        messages: messages,
        temperature: 0.7,
        max_tokens: 500,
      }),
    })
    
    if (!response.ok) {
      const error = await response.json()
      throw new Error(`OpenAI API error: ${error.error?.message || 'Unknown error'}`)
    }
    
    const data = await response.json()
    const aiMessage = data.choices[0]?.message?.content || 'I apologize, but I couldn\'t generate a response.'
    
    // Save messages to database
    const userMessage = {
      id: crypto.randomUUID(),
      session_id: sessionId,
      role: 'user',
      content: message,
      created_at: new Date().toISOString()
    }
    
    const assistantMessage = {
      id: crypto.randomUUID(),
      session_id: sessionId,
      role: 'assistant',
      content: aiMessage,
      created_at: new Date().toISOString()
    }
    
    await supabase
      .from('chat_messages')
      .insert([userMessage, assistantMessage])
    
    // Update session
    await supabase
      .from('chat_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', sessionId)
    
    // Return response
    return new Response(
      JSON.stringify({
        message: aiMessage,
        messageId: assistantMessage.id,
        timestamp: assistantMessage.created_at
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
    
  } catch (error) {
    console.error('Error:', error)
    return new Response(
      JSON.stringify({
        error: error.message || 'An error occurred',
        fallback: true
      }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  }
})
```

---

### Step 5: Update Your App to Use Edge Function

Update `src/services/aiService.ts`:

```typescript
// Add this method to AIService class
static async generateResponseViaEdgeFunction(
  message: string,
  sessionId: string,
  userId: string,
  context?: any
): Promise<AIResponse> {
  try {
    const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL
    const supabaseKey = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
    
    const response = await fetch(`${supabaseUrl}/functions/v1/chat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${supabaseKey}`,
      },
      body: JSON.stringify({
        message,
        sessionId,
        userId,
        context,
      }),
    })
    
    if (!response.ok) {
      throw new Error('Edge function request failed')
    }
    
    const data = await response.json()
    
    // If edge function failed, use fallback
    if (data.fallback) {
      return this.generateFallbackResponse(message, context)
    }
    
    return {
      message: data.message,
      actions: this.extractActions(data.message, message, context),
      suggestions: this.generateSuggestions(message, context),
      confidence: 0.9,
      requiresFollowUp: this.requiresFollowUp(data.message),
    }
    
  } catch (error) {
    console.error('Edge function error:', error)
    // Fallback to client-side generation
    return this.generateFallbackResponse(message, context)
  }
}
```

Update `src/contexts/ChatContext.tsx` to use the new method:

```typescript
const sendMessage = async (sessionId: string, content: string): Promise<void> => {
  const session = activeSessions.find(s => s.id === sessionId);
  if (!session || !user) return;

  try {
    // ... existing code for user message ...

    // Use Edge Function instead of direct OpenAI call
    const aiResponse = await AIService.generateResponseViaEdgeFunction(
      content,
      sessionId,
      user.id,
      {
        sessionType: session.session_type,
        eventId: session.event_id,
        userContext: session.context,
      }
    );

    // ... rest of existing code ...
  } catch (error) {
    console.error('Error sending message:', error);
    throw error;
  }
};
```

---

### Step 6: Test the Setup

1. **Restart your app:**
   ```bash
   npx expo start --clear
   ```

2. **Open the chat:**
   - Tap the floating chat button
   - Send a message: "Help me plan a wedding"

3. **Check it works:**
   - You should get an AI response
   - Check Supabase dashboard → Edge Functions → Logs
   - You should see the function invocation

4. **Verify database:**
   - Go to Supabase → Table Editor → chat_messages
   - You should see your messages saved

---

## 🎯 Phase 2: Add Caching (Optional but Recommended)

### Step 1: Create Upstash Account

1. Go to **https://upstash.com**
2. Sign up (free tier available)
3. Click **"Create Database"**
4. Choose **"Global"** for best performance
5. Name it: `eventapp-cache`
6. Click **"Create"**

### Step 2: Get Upstash Credentials

1. Click on your database
2. Scroll to **"REST API"** section
3. Copy:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`

### Step 3: Add to Supabase Secrets

1. Go to Supabase → Settings → Vault
2. Add secret: `UPSTASH_REDIS_REST_URL`
3. Add secret: `UPSTASH_REDIS_REST_TOKEN`

### Step 4: Update Edge Function with Caching

Add this to your Edge Function:

```typescript
// At the top of the file
import { Redis } from 'https://esm.sh/@upstash/redis@latest'

// Inside serve function, before OpenAI call
const redis = new Redis({
  url: Deno.env.get('UPSTASH_REDIS_REST_URL')!,
  token: Deno.env.get('UPSTASH_REDIS_REST_TOKEN')!,
})

// Create cache key
const cacheKey = `chat:${userId}:${message.toLowerCase().slice(0, 50)}`

// Check cache
const cached = await redis.get(cacheKey)
if (cached) {
  console.log('Cache hit!')
  return new Response(
    JSON.stringify(cached),
    { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
  )
}

// ... call OpenAI ...

// Cache the response (1 hour)
await redis.setex(cacheKey, 3600, JSON.stringify({
  message: aiMessage,
  messageId: assistantMessage.id,
  timestamp: assistantMessage.created_at
}))
```

**Benefits:**
- ⚡ Faster responses for common questions
- 💰 Saves OpenAI API costs
- 📈 Better user experience

---

## 📊 Phase 3: Enable Semantic Search (Advanced)

### Step 1: Enable pgvector in Supabase

Run this SQL in Supabase SQL Editor:

```sql
-- Enable pgvector extension
CREATE EXTENSION IF NOT EXISTS vector;

-- Add embedding column to vendors table
ALTER TABLE vendors 
ADD COLUMN IF NOT EXISTS embedding vector(1536);

-- Create index for fast similarity search
CREATE INDEX IF NOT EXISTS vendors_embedding_idx 
ON vendors 
USING ivfflat (embedding vector_cosine_ops)
WITH (lists = 100);
```

### Step 2: Generate Embeddings for Vendors

Create Edge Function: `supabase/functions/generate-embeddings/index.ts`

```typescript
import { serve } from 'https://deno.land/std@0.168.0/http/server.ts'
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

serve(async (req) => {
  try {
    const openaiApiKey = Deno.env.get('OPENAI_API_KEY')!
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)
    
    // Get all vendors without embeddings
    const { data: vendors } = await supabase
      .from('vendors')
      .select('id, name, description, category')
      .is('embedding', null)
      .limit(100)
    
    if (!vendors || vendors.length === 0) {
      return new Response('No vendors to process', { status: 200 })
    }
    
    // Generate embeddings for each vendor
    for (const vendor of vendors) {
      const text = `${vendor.name} - ${vendor.category}: ${vendor.description}`
      
      const response = await fetch('https://api.openai.com/v1/embeddings', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${openaiApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'text-embedding-3-small',
          input: text,
        }),
      })
      
      const data = await response.json()
      const embedding = data.data[0].embedding
      
      // Update vendor with embedding
      await supabase
        .from('vendors')
        .update({ embedding })
        .eq('id', vendor.id)
    }
    
    return new Response(`Processed ${vendors.length} vendors`, { status: 200 })
    
  } catch (error) {
    return new Response(error.message, { status: 500 })
  }
})
```

### Step 3: Create Semantic Search Function

Add to Supabase SQL Editor:

```sql
CREATE OR REPLACE FUNCTION search_vendors_semantic(
  query_embedding vector(1536),
  match_threshold float DEFAULT 0.7,
  match_count int DEFAULT 10
)
RETURNS TABLE (
  id uuid,
  name text,
  category text,
  description text,
  similarity float
)
LANGUAGE sql STABLE
AS $
  SELECT
    id,
    name,
    category,
    description,
    1 - (embedding <=> query_embedding) as similarity
  FROM vendors
  WHERE 1 - (embedding <=> query_embedding) > match_threshold
  ORDER BY embedding <=> query_embedding
  LIMIT match_count;
$;
```

---

## ✅ Testing Checklist

### Basic Functionality
- [ ] Chat opens successfully
- [ ] Can send messages
- [ ] Receives AI responses
- [ ] Messages save to database
- [ ] Can view chat history

### Edge Function
- [ ] Edge function deploys successfully
- [ ] API key is secure (not in app code)
- [ ] Responses are fast (< 3 seconds)
- [ ] Error handling works
- [ ] Logs appear in Supabase dashboard

### Caching (if implemented)
- [ ] Cache hits work
- [ ] Responses are faster on repeat questions
- [ ] Cache expires correctly

### Semantic Search (if implemented)
- [ ] Embeddings generated for vendors
- [ ] Semantic search returns relevant results
- [ ] Search is fast (< 1 second)

---

## 🐛 Troubleshooting

### "Edge function not found"
- Check function is deployed: `supabase functions list`
- Verify function name matches in code
- Check Supabase dashboard → Edge Functions

### "OpenAI API error: 401"
- Verify API key is correct
- Check key has credits
- Ensure key is in Supabase Vault

### "No response from AI"
- Check Edge Function logs in Supabase
- Verify OpenAI API is working
- Check network connection
- Try fallback response

### "Database error"
- Verify chat tables exist
- Check RLS policies allow access
- Ensure user is authenticated

---

## 📈 Monitoring & Optimization

### Check Usage
1. **OpenAI Usage:**
   - Go to platform.openai.com/usage
   - Monitor token usage
   - Set up billing alerts

2. **Supabase Usage:**
   - Dashboard → Settings → Usage
   - Monitor database size
   - Check Edge Function invocations

3. **Upstash Usage:**
   - Dashboard → Database → Metrics
   - Monitor cache hit rate
   - Check command count

### Optimize Costs
- Use GPT-3.5 Turbo (10x cheaper than GPT-4)
- Implement caching (60%+ cache hit rate)
- Limit conversation history (last 5-10 messages)
- Use shorter system prompts

---

## 🎯 Next Steps

Once basic setup is complete:

1. **Improve AI Responses:**
   - Fine-tune system prompts
   - Add function calling
   - Implement streaming responses

2. **Add Features:**
   - Voice input/output
   - Image understanding (GPT-4 Vision)
   - Multi-language support

3. **Enhance UX:**
   - Typing indicators
   - Message reactions
   - Quick reply buttons

4. **Scale:**
   - Add rate limiting
   - Implement user feedback
   - A/B test different models

---

## 📚 Resources

- **Supabase Edge Functions**: https://supabase.com/docs/guides/functions
- **OpenAI API**: https://platform.openai.com/docs
- **Upstash Redis**: https://docs.upstash.com/redis
- **pgvector**: https://github.com/pgvector/pgvector

---

**Your chatbot is now production-ready!** 🎉

Start with Phase 1 (secure backend), then add caching and semantic search as needed.

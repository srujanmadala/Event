/**
 * Enhanced NLP Service
 * Provides semantic intent recognition, entity extraction, and context management
 * Replaces basic regex matching with weighted keyword scoring and fuzzy matching
 */

export interface Intent {
  name: string;
  keywords: string[];
  patterns: RegExp[];
  synonyms: Record<string, string[]>;
  requiredEntities?: string[];
  followUpIntents?: string[];
}

export interface Entity {
  type: string;
  value: any;
  confidence: number;
  startIndex: number;
  endIndex: number;
  normalizedValue?: any;
}

export interface NLPResult {
  intent: string;
  confidence: number;
  entities: Entity[];
  sentiment: 'positive' | 'neutral' | 'negative';
  isQuestion: boolean;
  requiresFollowUp: boolean;
  suggestedFollowUp?: string;
}

export interface ConversationContext {
  currentIntent?: string;
  entities: Record<string, any>;
  turnCount: number;
  lastUserMessage: string;
  pendingClarification?: string;
  history: Array<{ role: 'user' | 'assistant'; message: string; timestamp: string }>;
}

// Intent definitions with keywords, patterns, and synonyms
const INTENT_DEFINITIONS: Intent[] = [
  {
    name: 'plan_event',
    keywords: ['plan', 'organize', 'create', 'arrange', 'host', 'throw', 'setup', 'prepare', 'schedule'],
    patterns: [
      /\b(plan|organize|create|arrange|host|throw|setup|prepare)\b.*\b(event|party|celebration|wedding|birthday|anniversary|gathering|ceremony|reception)\b/i,
      /\b(event|party|celebration|wedding|birthday)\b.*\b(plan|organize|create|arrange)\b/i,
      /\bi\s+(want|need|would like)\s+to\s+(plan|organize|have|throw)\b/i,
      /\bhelp\s+(me\s+)?(plan|organize|with)\b.*\b(event|party)\b/i,
    ],
    synonyms: {
      'plan': ['organize', 'arrange', 'setup', 'prepare', 'create'],
      'event': ['party', 'celebration', 'gathering', 'ceremony', 'function'],
      'birthday': ['bday', 'b-day', 'birth day'],
      'anniversary': ['anni', 'wedding anniversary', 'work anniversary'],
    },
    requiredEntities: ['eventType'],
    followUpIntents: ['find_vendor', 'budget_planning'],
  },
  {
    name: 'find_vendor',
    keywords: ['find', 'search', 'look', 'need', 'recommend', 'suggest', 'show', 'get', 'book', 'hire'],
    patterns: [
      /\b(find|search|look for|need|recommend|suggest|show|get|book|hire)\b.*\b(vendor|caterer|photographer|decorator|venue|florist|dj|baker|planner)\b/i,
      /\b(vendor|caterer|photographer|decorator|venue|florist)\b.*\b(near|in|around|recommendation)\b/i,
      /\bwho\s+(can|could|should)\s+(i\s+)?(hire|book|get)\b/i,
      /\bbest\s+(vendors?|caterers?|photographers?|venues?)\b/i,
    ],
    synonyms: {
      'vendor': ['service provider', 'supplier', 'provider'],
      'caterer': ['catering', 'food service', 'chef'],
      'photographer': ['photo', 'photography', 'camera person'],
      'decorator': ['decoration', 'decor', 'decorating'],
      'venue': ['place', 'location', 'hall', 'space', 'spot'],
      'florist': ['flower', 'floral', 'flowers'],
    },
    requiredEntities: ['vendorCategory'],
  },
  {
    name: 'gift_recommendation',
    keywords: ['gift', 'present', 'buy', 'purchase', 'recommend', 'suggest', 'idea', 'get'],
    patterns: [
      /\b(gift|present)\b.*\b(for|ideas?|suggestions?|recommend)\b/i,
      /\b(what|which)\s+(should|can|could)\s+i\s+(buy|get|give)\b/i,
      /\b(recommend|suggest)\b.*\b(gift|present)\b/i,
      /\bsomething\s+(nice|special|good)\s+for\b/i,
      /\bperfect\s+(gift|present)\s+for\b/i,
    ],
    synonyms: {
      'gift': ['present', 'something', 'item'],
      'recommend': ['suggest', 'advise', 'propose'],
    },
  },
  {
    name: 'budget_planning',
    keywords: ['budget', 'cost', 'expense', 'money', 'afford', 'price', 'spend', 'cheap', 'expensive', 'save'],
    patterns: [
      /\b(budget|cost|expense|price|spend)\b/i,
      /\b(how\s+much)\b.*\b(cost|spend|need|budget)\b/i,
      /\b(afford|expensive|cheap|save)\b/i,
      /\b(estimate|calculate|predict)\b.*\b(cost|budget|expenses?)\b/i,
      /\bunder\s+\$?\d+/i,
    ],
    synonyms: {
      'budget': ['cost', 'expense', 'price', 'spending'],
      'cheap': ['affordable', 'economical', 'budget-friendly', 'inexpensive'],
      'expensive': ['costly', 'premium', 'high-end', 'luxury'],
    },
    followUpIntents: ['find_vendor'],
  },
  {
    name: 'set_reminder',
    keywords: ['remind', 'reminder', 'notify', 'alert', 'schedule', 'remember', "don't forget"],
    patterns: [
      /\b(remind|reminder|notify|alert)\b/i,
      /\bdon'?t\s+(let\s+me\s+)?forget\b/i,
      /\bset\s+(a\s+)?(reminder|alert|notification)\b/i,
      /\bremember\s+to\b/i,
    ],
    synonyms: {
      'remind': ['notify', 'alert', 'ping'],
      'reminder': ['notification', 'alert', 'heads up'],
    },
  },
  {
    name: 'check_status',
    keywords: ['status', 'progress', 'how', 'check', 'update', 'where', 'track'],
    patterns: [
      /\b(status|progress)\b.*\b(of|on|for)\b/i,
      /\bhow\s+(is|are)\s+(my|the)\b/i,
      /\bcheck\s+(on|the|my)\b/i,
      /\bwhere\s+(are|is)\s+(we|it|my)\b/i,
    ],
    synonyms: {},
  },
  {
    name: 'greeting',
    keywords: ['hi', 'hello', 'hey', 'good', 'morning', 'evening', 'afternoon', 'thanks', 'thank'],
    patterns: [
      /^(hi|hello|hey|hola|howdy)[\s!,.]*/i,
      /^good\s+(morning|evening|afternoon|day)/i,
      /^(thanks|thank\s+you|ty)/i,
      /^(bye|goodbye|see\s+you|later)/i,
    ],
    synonyms: {},
  },
  {
    name: 'help',
    keywords: ['help', 'how', 'what', 'can', 'assist', 'support'],
    patterns: [
      /\bhelp\s+(me)?\b/i,
      /\bwhat\s+can\s+you\s+do\b/i,
      /\bhow\s+do(es)?\s+(i|this|it)\b/i,
      /\bcan\s+you\s+(help|assist)\b/i,
    ],
    synonyms: {},
  },
];

// Entity extraction patterns
const ENTITY_PATTERNS = {
  eventType: {
    patterns: [
      { regex: /\b(birthday|bday|b-day)\b/i, value: 'birthday' },
      { regex: /\b(wedding|marriage)\b/i, value: 'wedding' },
      { regex: /\b(anniversary|anni)\b/i, value: 'anniversary' },
      { regex: /\b(corporate|business|company|office)\b.*\b(event|party|meeting)\b/i, value: 'corporate' },
      { regex: /\b(graduation|grad)\b/i, value: 'graduation' },
      { regex: /\b(baby\s*shower)\b/i, value: 'baby_shower' },
      { regex: /\b(housewarming|house\s*warming)\b/i, value: 'housewarming' },
      { regex: /\b(retirement)\b/i, value: 'retirement' },
      { regex: /\b(engagement)\b/i, value: 'engagement' },
      { regex: /\b(bridal\s*shower)\b/i, value: 'bridal_shower' },
      { regex: /\b(holiday|christmas|new\s*year|diwali|eid)\b/i, value: 'holiday' },
    ],
  },
  vendorCategory: {
    patterns: [
      { regex: /\b(caterer|catering|food\s*service)\b/i, value: 'caterer' },
      { regex: /\b(photographer|photography|photo)\b/i, value: 'photographer' },
      { regex: /\b(videographer|videography|video)\b/i, value: 'videographer' },
      { regex: /\b(venue|hall|location|place|space)\b/i, value: 'venue' },
      { regex: /\b(decorator|decor|decoration)\b/i, value: 'decorator' },
      { regex: /\b(florist|flower|floral)\b/i, value: 'florist' },
      { regex: /\b(dj|disc\s*jockey|music)\b/i, value: 'dj' },
      { regex: /\b(baker|bakery|cake)\b/i, value: 'baker' },
      { regex: /\b(makeup|mua|stylist)\b/i, value: 'makeup' },
      { regex: /\b(planner|coordinator|organizer)\b/i, value: 'planner' },
    ],
  },
  budget: {
    patterns: [
      { regex: /\$\s*(\d{1,3}(?:,\d{3})*(?:\.\d{2})?)/i, extract: (m: string[]) => parseFloat(m[1].replace(/,/g, '')) },
      { regex: /(\d{1,3}(?:,\d{3})*)\s*(dollars?|usd|₹|rs\.?|inr|rupees?)/i, extract: (m: string[]) => parseFloat(m[1].replace(/,/g, '')) },
      { regex: /\bbudget\s*(?:is|of|around|about)?\s*\$?\s*(\d+)/i, extract: (m: string[]) => parseInt(m[1]) },
      { regex: /\bunder\s*\$?\s*(\d+)/i, extract: (m: string[]) => parseInt(m[1]) },
    ],
  },
  guestCount: {
    patterns: [
      { regex: /(\d+)\s*(?:guests?|people|attendees?|persons?)/i, extract: (m: string[]) => parseInt(m[1]) },
      { regex: /(?:for|about|around|approximately)\s*(\d+)\s*(?:guests?|people)?/i, extract: (m: string[]) => parseInt(m[1]) },
      { regex: /\b(small|intimate)\b/i, extract: () => 25 },
      { regex: /\b(medium|moderate)\b/i, extract: () => 75 },
      { regex: /\b(large|big)\b/i, extract: () => 150 },
    ],
  },
  date: {
    patterns: [
      { regex: /\b(today)\b/i, extract: () => new Date().toISOString().split('T')[0] },
      { regex: /\b(tomorrow)\b/i, extract: () => {
        const d = new Date(); d.setDate(d.getDate() + 1);
        return d.toISOString().split('T')[0];
      }},
      { regex: /\b(next\s*week)\b/i, extract: () => {
        const d = new Date(); d.setDate(d.getDate() + 7);
        return d.toISOString().split('T')[0];
      }},
      { regex: /\b(next\s*month)\b/i, extract: () => {
        const d = new Date(); d.setMonth(d.getMonth() + 1);
        return d.toISOString().split('T')[0];
      }},
      { regex: /\b(this\s*weekend)\b/i, extract: () => {
        const d = new Date();
        const daysUntilSaturday = (6 - d.getDay() + 7) % 7 || 7;
        d.setDate(d.getDate() + daysUntilSaturday);
        return d.toISOString().split('T')[0];
      }},
      { regex: /\b(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})\b/, extract: (m: string[]) => {
        const year = m[3].length === 2 ? `20${m[3]}` : m[3];
        return `${year}-${m[1].padStart(2, '0')}-${m[2].padStart(2, '0')}`;
      }},
      { regex: /\b(january|february|march|april|may|june|july|august|september|october|november|december)\s*(\d{1,2})(?:st|nd|rd|th)?\b/i, extract: (m: string[]) => {
        const months: Record<string, string> = {
          january: '01', february: '02', march: '03', april: '04',
          may: '05', june: '06', july: '07', august: '08',
          september: '09', october: '10', november: '11', december: '12',
        };
        const month = months[m[1].toLowerCase()];
        const year = new Date().getFullYear();
        return `${year}-${month}-${m[2].padStart(2, '0')}`;
      }},
      { regex: /\bin\s*(\d+)\s*(days?|weeks?|months?)\b/i, extract: (m: string[]) => {
        const d = new Date();
        const num = parseInt(m[1]);
        if (m[2].includes('day')) d.setDate(d.getDate() + num);
        else if (m[2].includes('week')) d.setDate(d.getDate() + num * 7);
        else if (m[2].includes('month')) d.setMonth(d.getMonth() + num);
        return d.toISOString().split('T')[0];
      }},
    ],
  },
  location: {
    patterns: [
      { regex: /\b(?:in|at|near|around)\s+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)/i, extract: (m: string[]) => m[1] },
      { regex: /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+)*)\s+(?:area|city|town|location)/i, extract: (m: string[]) => m[1] },
    ],
  },
  relationship: {
    patterns: [
      { regex: /\b(?:for\s+)?(?:my\s+)?(mother|mom|mum|father|dad|wife|husband|son|daughter|brother|sister|friend|colleague|boss|partner|girlfriend|boyfriend)\b/i, extract: (m: string[]) => m[1].toLowerCase() },
    ],
  },
  age: {
    patterns: [
      { regex: /(\d+)\s*(?:year|yr)s?\s*old/i, extract: (m: string[]) => parseInt(m[1]) },
      { regex: /\bage(?:d)?\s*(\d+)/i, extract: (m: string[]) => parseInt(m[1]) },
      { regex: /\b(teen|teenager)\b/i, extract: () => 15 },
      { regex: /\b(child|kid)\b/i, extract: () => 8 },
      { regex: /\b(adult)\b/i, extract: () => 30 },
      { regex: /\b(senior|elderly)\b/i, extract: () => 65 },
    ],
  },
};

class EnhancedNLPService {
  private conversationContexts: Map<string, ConversationContext> = new Map();

  /**
   * Process a user message with full NLP pipeline
   */
  processMessage(userId: string, message: string): NLPResult {
    // Get or create conversation context
    let context = this.conversationContexts.get(userId);
    if (!context) {
      context = {
        entities: {},
        turnCount: 0,
        lastUserMessage: '',
        history: [],
      };
      this.conversationContexts.set(userId, context);
    }

    // Update context
    context.turnCount++;
    context.lastUserMessage = message;
    context.history.push({
      role: 'user',
      message,
      timestamp: new Date().toISOString(),
    });

    // Preprocess message
    const preprocessed = this.preprocessMessage(message);

    // Extract entities
    const entities = this.extractEntities(preprocessed, message);

    // Merge with context entities
    entities.forEach((entity) => {
      context!.entities[entity.type] = entity.normalizedValue || entity.value;
    });

    // Recognize intent with context awareness
    const { intent, confidence } = this.recognizeIntent(preprocessed, context);

    // Update context intent
    context.currentIntent = intent;

    // Analyze sentiment
    const sentiment = this.analyzeSentiment(preprocessed);

    // Check if it's a question
    const isQuestion = this.isQuestion(message);

    // Determine if follow-up is needed
    const intentDef = INTENT_DEFINITIONS.find((i) => i.name === intent);
    const requiresFollowUp = this.checkRequiresFollowUp(intent, entities, intentDef);
    const suggestedFollowUp = requiresFollowUp
      ? this.generateFollowUpQuestion(intent, entities, intentDef)
      : undefined;

    return {
      intent,
      confidence,
      entities,
      sentiment,
      isQuestion,
      requiresFollowUp,
      suggestedFollowUp,
    };
  }

  /**
   * Recognize intent using weighted keyword scoring
   */
  private recognizeIntent(
    message: string,
    context: ConversationContext
  ): { intent: string; confidence: number } {
    const scores: Array<{ intent: string; score: number }> = [];

    for (const intentDef of INTENT_DEFINITIONS) {
      let score = 0;

      // Pattern matching (highest weight)
      for (const pattern of intentDef.patterns) {
        if (pattern.test(message)) {
          score += 0.5;
          break;
        }
      }

      // Keyword matching with TF-like scoring
      const messageWords = message.toLowerCase().split(/\s+/);
      const allKeywords = [
        ...intentDef.keywords,
        ...Object.values(intentDef.synonyms).flat(),
      ];

      let keywordMatches = 0;
      for (const word of messageWords) {
        if (allKeywords.some((kw) => this.fuzzyMatch(word, kw))) {
          keywordMatches++;
        }
      }

      // Normalize keyword score (more keywords = higher score, but diminishing returns)
      score += Math.min(keywordMatches * 0.15, 0.4);

      // Context continuation bonus
      if (context.currentIntent === intentDef.name && context.turnCount > 1) {
        score += 0.1;
      }

      // Follow-up intent bonus
      if (context.currentIntent) {
        const prevIntent = INTENT_DEFINITIONS.find((i) => i.name === context.currentIntent);
        if (prevIntent?.followUpIntents?.includes(intentDef.name)) {
          score += 0.15;
        }
      }

      scores.push({ intent: intentDef.name, score });
    }

    // Sort by score and get the best match
    scores.sort((a, b) => b.score - a.score);
    const best = scores[0];

    // Minimum threshold for confidence
    if (best.score < 0.2) {
      return { intent: 'general_question', confidence: 0.4 };
    }

    // Convert score to confidence (0-1 range)
    const confidence = Math.min(best.score + 0.3, 0.95);

    return { intent: best.intent, confidence };
  }

  /**
   * Extract entities from message
   */
  private extractEntities(preprocessed: string, original: string): Entity[] {
    const entities: Entity[] = [];

    for (const [entityType, config] of Object.entries(ENTITY_PATTERNS)) {
      for (const pattern of config.patterns) {
        const match = original.match(pattern.regex);
        if (match) {
          let value: any;
          let normalizedValue: any;

          if ('extract' in pattern && typeof pattern.extract === 'function') {
            value = pattern.extract(match);
            normalizedValue = value;
          } else if ('value' in pattern) {
            value = match[0];
            normalizedValue = pattern.value;
          } else {
            value = match[0];
          }

          entities.push({
            type: entityType,
            value,
            normalizedValue,
            confidence: 0.9,
            startIndex: match.index || 0,
            endIndex: (match.index || 0) + match[0].length,
          });

          break; // Only first match per entity type
        }
      }
    }

    return entities;
  }

  /**
   * Analyze sentiment of message
   */
  private analyzeSentiment(message: string): 'positive' | 'neutral' | 'negative' {
    const positiveWords = ['great', 'good', 'love', 'like', 'amazing', 'wonderful', 'excellent', 'perfect', 'happy', 'excited', 'awesome', 'fantastic', 'thanks', 'thank'];
    const negativeWords = ['bad', 'hate', 'terrible', 'awful', 'horrible', 'poor', 'wrong', 'problem', 'issue', 'disappointed', 'frustrated', 'angry', 'upset', 'not working', 'doesn\'t work'];

    const words = message.toLowerCase().split(/\s+/);
    let positiveScore = 0;
    let negativeScore = 0;

    for (const word of words) {
      if (positiveWords.some((pw) => word.includes(pw))) positiveScore++;
      if (negativeWords.some((nw) => word.includes(nw))) negativeScore++;
    }

    // Check for negation
    if (/\b(not|don't|doesn't|isn't|aren't|won't|can't)\b/i.test(message)) {
      [positiveScore, negativeScore] = [negativeScore, positiveScore];
    }

    if (positiveScore > negativeScore) return 'positive';
    if (negativeScore > positiveScore) return 'negative';
    return 'neutral';
  }

  /**
   * Check if message is a question
   */
  private isQuestion(message: string): boolean {
    return /\?$/.test(message.trim()) ||
      /^(what|who|where|when|why|how|can|could|would|should|is|are|do|does|did|will)\b/i.test(message.trim());
  }

  /**
   * Check if follow-up is required
   */
  private checkRequiresFollowUp(
    intent: string,
    entities: Entity[],
    intentDef?: Intent
  ): boolean {
    if (!intentDef?.requiredEntities) return false;

    const extractedTypes = entities.map((e) => e.type);
    return intentDef.requiredEntities.some((req) => !extractedTypes.includes(req));
  }

  /**
   * Generate follow-up question for missing entities
   */
  private generateFollowUpQuestion(
    intent: string,
    entities: Entity[],
    intentDef?: Intent
  ): string {
    const extractedTypes = entities.map((e) => e.type);
    const missing = intentDef?.requiredEntities?.filter((req) => !extractedTypes.includes(req)) || [];

    const questions: Record<string, string> = {
      eventType: 'What type of event are you planning? (birthday, wedding, anniversary, corporate, etc.)',
      vendorCategory: 'What type of vendor are you looking for? (caterer, photographer, venue, decorator, florist, etc.)',
      budget: 'What is your budget for this?',
      guestCount: 'How many guests are you expecting?',
      date: 'When is the event scheduled for?',
      location: 'Where would you like to have the event?',
    };

    if (missing.length > 0) {
      return questions[missing[0]] || 'Could you provide more details?';
    }

    return 'Could you tell me more about what you need?';
  }

  /**
   * Fuzzy string matching
   */
  private fuzzyMatch(str1: string, str2: string, threshold: number = 0.8): boolean {
    if (str1 === str2) return true;
    if (str1.includes(str2) || str2.includes(str1)) return true;

    // Simple Levenshtein-based similarity
    const distance = this.levenshteinDistance(str1, str2);
    const maxLength = Math.max(str1.length, str2.length);
    const similarity = 1 - distance / maxLength;

    return similarity >= threshold;
  }

  /**
   * Levenshtein distance for fuzzy matching
   */
  private levenshteinDistance(str1: string, str2: string): number {
    const m = str1.length;
    const n = str2.length;
    const dp: number[][] = Array(m + 1).fill(null).map(() => Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (str1[i - 1] === str2[j - 1]) {
          dp[i][j] = dp[i - 1][j - 1];
        } else {
          dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
        }
      }
    }

    return dp[m][n];
  }

  /**
   * Preprocess message for NLP
   */
  private preprocessMessage(message: string): string {
    return message
      .toLowerCase()
      .replace(/[^\w\s$₹]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }

  /**
   * Get conversation context for a user
   */
  getContext(userId: string): ConversationContext | undefined {
    return this.conversationContexts.get(userId);
  }

  /**
   * Update context with assistant response
   */
  updateContextWithResponse(userId: string, response: string): void {
    const context = this.conversationContexts.get(userId);
    if (context) {
      context.history.push({
        role: 'assistant',
        message: response,
        timestamp: new Date().toISOString(),
      });

      // Keep history limited to last 20 turns
      if (context.history.length > 40) {
        context.history = context.history.slice(-40);
      }
    }
  }

  /**
   * Clear context for a user (start fresh conversation)
   */
  clearContext(userId: string): void {
    this.conversationContexts.delete(userId);
  }

  /**
   * Get recent conversation history for AI context
   */
  getConversationHistory(userId: string, turns: number = 5): Array<{ role: 'user' | 'assistant'; message: string }> {
    const context = this.conversationContexts.get(userId);
    if (!context) return [];

    return context.history.slice(-turns * 2).map(({ role, message }) => ({ role, message }));
  }
}

export const enhancedNLPService = new EnhancedNLPService();

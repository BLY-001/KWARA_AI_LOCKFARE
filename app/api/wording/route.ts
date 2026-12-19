import { NextRequest } from 'next/server';

// Always evaluate at request time (the GET health check must not be prerendered)
export const dynamic = 'force-dynamic';

type WordingType = 'reason' | 'copilot' | 'driver';

interface WordingRequest {
  type: WordingType;
  facts: Record<string, any>;
}

const JSON_HEADERS = { 'Content-Type': 'application/json' };

// Simple in-memory cache (per server instance)
const cache = new Map<string, string>();

// Template fallbacks (used when there is no API key or the AI call fails)
const TEMPLATES: Record<WordingType, (facts: any) => string> = {
  reason: (facts) => {
    const { km, vehicle, condition } = facts;
    if (condition === 'Rain') {
      return `${km} km ${vehicle} trip in rain: +20% demand uplift`;
    }
    if (condition === 'Rush hour') {
      return `${km} km ${vehicle} trip at rush hour: +15% demand uplift`;
    }
    return `${km} km ${vehicle} trip in normal conditions`;
  },

  copilot: (facts) => {
    const { suggested, chance } = facts;
    if (suggested && chance) {
      if (chance >= 90) {
        return 'This is a good offer to make';
      }
      if (chance >= 70) {
        return 'This offer has a decent chance';
      }
      return 'This offer might be too low';
    }
    return 'Consider adjusting your offer';
  },

  driver: (facts) => {
    const { action, amount } = facts;
    if (action === 'accept' && amount) {
      return `I accept your offer of ₦${amount}`;
    }
    if (action === 'reject' && amount) {
      return `That's too low. My minimum is ₦${amount}`;
    }
    if (action === 'counter' && amount) {
      return `I can do ₦${amount} for this trip`;
    }
    return 'Let me think about this offer';
  }
};

const SYSTEM_RULES =
  'You write ONE short, friendly sentence (max 22 words) for a Nigerian ride negotiation app. ' +
  'Use only the numbers provided. Never invent or change prices. Plain English, no emoji.\n\n';

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: JSON_HEADERS });
}

// Generate cache key from facts
function generateCacheKey(type: string, facts: Record<string, any>): string {
  const keyParts = Object.keys(facts)
    .sort()
    .map(key => `${key}:${facts[key]}`);
  return `${type}:${keyParts.join('|')}`;
}

function buildPrompt(type: WordingType, facts: Record<string, any>): string {
  switch (type) {
    case 'reason':
      return (
        SYSTEM_RULES +
        `Route: ${facts.km} km ${facts.vehicle} trip\n` +
        `Condition: ${facts.condition}\n` +
        `Fares: low ₦${facts.low}, fair ₦${facts.fair}, high ₦${facts.high}\n`
      );
    case 'copilot':
      return (
        SYSTEM_RULES +
        `Suggested offer: ₦${facts.suggested}\n` +
        `Success chance: ${facts.chance}%\n`
      );
    case 'driver':
      return (
        SYSTEM_RULES +
        `Action: ${facts.action}\n` +
        `Amount: ₦${facts.amount}\n`
      );
  }
}

// Every price-sized number (>= 100) in the AI text must be one of the numbers we supplied.
// Small numbers (km, percentages) are allowed through.
function validateFareNumbers(text: string, facts: Record<string, any>): boolean {
  const allowed = Object.values(facts)
    .map(value => Number(value))
    .filter(value => Number.isFinite(value));

  const found = text.replace(/,/g, '').match(/\d+(?:\.\d+)?/g) || [];
  for (const raw of found) {
    const num = parseFloat(raw);
    if (num >= 100 && !allowed.some(fare => Math.abs(fare - num) <= 1)) {
      return false;
    }
  }
  return true;
}

function templateResponse(type: WordingType, facts: Record<string, any>, cacheKey: string): Response {
  const text = TEMPLATES[type](facts);
  cache.set(cacheKey, text);
  return jsonResponse({ text, cached: false });
}

export async function POST(request: NextRequest) {
  try {
    const { type, facts }: WordingRequest = await request.json();

    if (!TEMPLATES[type] || !facts || typeof facts !== 'object') {
      return jsonResponse({ text: 'Invalid request.', cached: false }, 400);
    }

    const cacheKey = generateCacheKey(type, facts);

    // Check cache first
    const cached = cache.get(cacheKey);
    if (cached !== undefined) {
      return jsonResponse({ text: cached, cached: true });
    }

    // No API key: use template fallback
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      return templateResponse(type, facts, cacheKey);
    }

    const model = process.env.OPENROUTER_MODEL || 'qwen/qwen3-coder';
    const prompt = buildPrompt(type, facts);

    // Call OpenRouter with a 3 second timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000);

    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://lockfare.example.com',
          'X-Title': 'LockFare'
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 50
        }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      const data = await response.json();
      const responseText: string = data.choices?.[0]?.message?.content?.trim() || '';

      if (!responseText) {
        throw new Error('Empty response from API');
      }

      if (!validateFareNumbers(responseText, facts)) {
        throw new Error('Response contains a price that was not supplied');
      }

      cache.set(cacheKey, responseText);
      return jsonResponse({ text: responseText, cached: false });
    } catch (apiError) {
      // Any AI failure falls back to the template
      console.error('Wording AI fallback:', apiError);
      return templateResponse(type, facts, cacheKey);
    } finally {
      clearTimeout(timeoutId);
    }
  } catch (error) {
    console.error('Wording API error:', error);
    return jsonResponse({ text: "Sorry, I couldn't generate that right now.", cached: false }, 500);
  }
}

// Health check endpoint
export async function GET() {
  return jsonResponse({
    status: 'ok',
    cacheSize: cache.size,
    apiKeySet: !!process.env.OPENROUTER_API_KEY
  });
}


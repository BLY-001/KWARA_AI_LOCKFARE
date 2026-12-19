import { NextRequest } from 'next/server';

// Types for the wording requests
interface WordingRequest {
  type: 'reason' | 'copilot' | 'driver';
  facts: Record<string, any>;
}

interface WordingResponse {
  text: string;
  cached: boolean;
}

// Simple in-memory cache (in production, use Redis or similar)
const cache = new Map<string, string>();

// Template fallbacks
const TEMPLATES = {
  reason: (facts: any) => {
    const { km, vehicle, condition } = facts;
    if (condition === 'Rain') {
      return `${km} km ${vehicle} trip in rain: +20% demand uplift`;
    } else if (condition === 'Rush hour') {
      return `${km} km ${vehicle} trip at rush hour: +15% demand uplift`;
    }
    return `${km} km ${vehicle} trip in normal conditions`;
  },
  
  copilot: (facts: any) => {
    const { suggested, chance } = facts;
    if (suggested && chance) {
      if (chance >= 90) {
        return `This is a good offer to make`;
      } else if (chance >= 70) {
        return `This offer has a decent chance`;
      } else {
        return `This offer might be too low`;
      }
    }
    return `Consider adjusting your offer`;
  },
  
  driver: (facts: any) => {
    const { action, amount } = facts;
    if (action === 'accept' && amount) {
      return `I accept your offer of ₦${amount}`;
    } else if (action === 'reject' && amount) {
      return `That's too low. My minimum is ₦${amount}`;
    } else if (action === 'counter' && amount) {
// Validate fare numbers in the response
    } else if (action === 'counter' && amount) {
      return `I can do ₦${amount} for this trip`;
    }
    return `Let me think about this offer`;
  }
};
function validateFareNumbers(responseText: string, allowedFares: Record<string, number>): boolean {
  // Extract all numbers from the response
  const numberRegex = /\d+/g;
  const numbers = responseText.match(numberRegex) || [];
  
  // Check if all extracted numbers match allowed fares
  for (const numStr of numbers) {
    const num = parseInt(numStr);
    if (num > 0) {
      const isValidFare = Object.values(allowedFares).some(fare => 
        Math.abs(fare - num) <= 1 // Allow for rounding differences
      );
      if (!isValidFare) {
        return false;
      }
    }
  }
  
  return true;
}

export async function POST(request: NextRequest) {
  try {
    const { type, facts }: WordingRequest = await request.json();
    
    // Generate cache key
    const cacheKey = generateCacheKey(type, facts);
    
    // Check cache first
    if (cache.has(cacheKey)) {
      return new Response(JSON.stringify({
        text: cache.get(cacheKey),
        cached: true
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // If no API key, use template fallback
    const apiKey = process.env.OPENROUTER_API_KEY;
    if (!apiKey) {
      const templateFn = TEMPLATES[type as keyof typeof TEMPLATES];
      if (templateFn) {
        const text = templateFn(facts);
        cache.set(cacheKey, text);
        return new Response(JSON.stringify({
          text,
          cached: false
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
    // Prepare allowed fares for validation
    const allowedFares = {
      low: facts.low,
      fair: facts.fair,
      high: facts.high,
      currentAsk: facts.currentAsk,
      suggested: facts.suggested,
      offer: facts.offer,
      counter: facts.counter,
      savings: facts.savings
    };
    
    // Clean up undefined values
    Object.keys(allowedFares).forEach(key => {
      if (allowedFares[key as keyof typeof allowedFares] === undefined) {
        delete allowedFares[key as keyof typeof allowedFares];
      }
    });
    
    // Call OpenRouter API
    const model = process.env.OPENROUTER_MODEL || 'qwen/qwen3-coder';
    
    // Create prompt based on type
    let prompt = '';
    switch (type) {
      case 'reason':
        prompt = `You write ONE short, friendly sentence (max 22 words) for a Nigerian ride negotiation app. Use only the numbers provided. Never invent or change prices. Plain English, no emoji.\n\n`;
        prompt += `Route: ${facts.km} km ${facts.vehicle} trip\n`;
        prompt += `Condition: ${facts.condition}\n`;
        prompt += `Fares: low ₦${facts.low}, fair ₦${facts.fair}, high ₦${facts.high}\n`;
        break;
      case 'copilot':
        prompt = `You write ONE short, friendly sentence (max 22 words) for a Nigerian ride negotiation app. Use only the numbers provided. Never invent or change prices. Plain English, no emoji.\n\n`;
        prompt += `Suggested offer: ₦${facts.suggested}\n`;
        prompt += `Success chance: ${facts.chance}%\n`;
        break;
      case 'driver':
        prompt = `You write ONE short, friendly sentence (max 22 words) for a Nigerian ride negotiation app. Use only the numbers provided. Never invent or change prices. Plain English, no emoji.\n\n`;
        prompt += `Action: ${facts.action}\n`;
        prompt += `Amount: ₦${facts.amount}\n`;
        break;
    }

    // Make API call with timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 3000); // 3 second timeout
    
    try {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': 'https://lockfare.example.com', // Optional, for policy enforcement
          'X-Title': 'LockFare' // Optional, for policy enforcement
        },
        body: JSON.stringify({
          model,
          messages: [{ role: 'user', content: prompt }],
          max_tokens: 50 // Tiny output as requested
        }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }
      
      const data = await response.json();
      const responseText = data.choices?.[0]?.message?.content?.trim() || '';
      
      // Validate the response
      if (!responseText) {
        throw new Error('Empty response from API');
      }
      
      // Validate currency numbers in response
      if (!validateFareNumbers(responseText, allowedFares)) {
        throw new Error('Invalid fare numbers in response');
      }
      
      // Extract only currency numbers for validation
      const currencyNumber = extractCurrency(responseText);
      if (currencyNumber !== null) {
        // Check if extracted currency matches one of allowed fares
        const isValidCurrency = Object.values(allowedFares).some(fare => 
          Math.abs(fare - currencyNumber) <= 1 // Allow for minor rounding differences
        );
        if (!isValidCurrency) {
          throw new Error('Currency number doesn\'t match allowed fares');
        }
      }
      
      // Cache the successful response
      cache.set(cacheKey, responseText);
      
      return new Response(JSON.stringify({
        text: responseText,
        cached: false
      }), {
        headers: { 'Content-Type': 'application/json' }
      return new Response(JSON.stringify({
        text: responseText,
        cached: false
      }), {
        headers: { 'Content-Type': 'application/json' }
      });
      
    } catch (error) {
      clearTimeout(timeoutId);
      
      // On any API error, fall back to template
      const templateFn = TEMPLATES[type as keyof typeof TEMPLATES];
      if (templateFn) {
        const text = templateFn(facts);
        cache.set(cacheKey, text);
        return new Response(JSON.stringify({
          text,
          cached: false
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      throw error;
    }
    
  } catch (error) {
    console.error('Wording API error:', error);
    
    // Generic fallback
    return new Response(JSON.stringify({
      text: 'Sorry, I couldn\'t generate that right now.',
      cached: false
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Health check endpoint
export async function GET() {
  return new Response(JSON.stringify({ 
    status: 'ok', 
    cacheSize: cache.size,
    apiKeySet: !!process.env.OPENROUTER_API_KEY 
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
// Health check endpoint
export async function GET() {
  return new Response(JSON.stringify({ 
    status: 'ok', 
    cacheSize: cache.size,
    apiKeySet: !!process.env.OPENROUTER_API_KEY 
  }), {
    headers: { 'Content-Type': 'application/json' }
  });
}
      });
      
    } catch (error) {
      clearTimeout(timeoutId);
      
      // On any API error, fall back to template
      const templateFn = TEMPLATES[type as keyof typeof TEMPLATES];
      if (templateFn) {
        const text = templateFn(facts);
        cache.set(cacheKey, text);
        return new Response(JSON.stringify({
          text,
          cached: false
        }), {
          headers: { 'Content-Type': 'application/json' }
        });
      }
      
      throw error;
    }
    
  } catch (error) {
    console.error('Wording API error:', error);
    
    // Generic fallback
    return new Response(JSON.stringify({
      text: 'Sorry, I couldn\'t generate that right now.',
      cached: false
    }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Generate cache key from facts
function generateCacheKey(type: string, facts: Record<string, any>): string {
  const sortedKeys = Object.keys(facts).sort();
  const keyParts = sortedKeys.map(key => `${key}:${facts[key]}`);
  return `${type}:${keyParts.join('|')}`;
}

// Extract currency numbers from text
function extractCurrency(text: string): number | null {
  // Match ₦X, NGN X, or plain numbers on price/offer lines
  const currencyRegex = /[₦₦]?\s*(\d+(?:,\d{3})*(?:\.\d+)?)|NGN\s*(\d+(?:,\d{3})*(?:\.\d+)?)/i;
  const match = text.match(currencyRegex);
  if (match) {
    const numberStr = match[1] || match[2];
    if (numberStr) {
      return parseFloat(numberStr.replace(/,/g, ''));
    }
  }
  return null;
}

import { getFunctions, httpsCallable } from "firebase/functions";

/**
 * ✨ GEMINI API - ENABLED VIA CLOUD FUNCTION ✨
 *
 * Configuration for Gemini AI API usage across the app.
 */

/**
 * Feature flag - Gemini API
 */
const ENABLE_GEMINI = true;

/**
 * Configuration object - MUST BE EXPORTED
 */
export const GEMINI_CONFIG = {
  ENABLED: ENABLE_GEMINI,
  MODEL: "gemini-1.5-flash-latest", // This is now informational
  PRICING: {
    INPUT_TOKEN: 0.00000035, 
    OUTPUT_TOKEN: 0.00000070,
  },
  LIMITS: {
    MAX_INPUT_TOKENS: 1048576,
    MAX_OUTPUT_TOKENS: 8192,
    RATE_LIMIT_PER_MINUTE: 15,
  }
};

/**
 * Stats tracking storage key
 */
const STATS_STORAGE_KEY = 'walvee_gemini_stats';

/**
 * Initialize or get stats from sessionStorage
 */
function getStatsObject() {
  try {
    const stored = sessionStorage.getItem(STATS_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (error) {
    console.warn('[Gemini Stats] Error reading from storage:', error);
  }
  
  return {
    callCount: 0,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    estimatedCost: 0,
    lastReset: new Date().toISOString(),
    errors: 0
  };
}

/**
 * Save stats to sessionStorage
 */
function saveStatsObject(stats) {
  try {
    sessionStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch (error) {
    console.warn('[Gemini Stats] Error saving to storage:', error);
  }
}

/**
 * Log Gemini API call stats
 */
export function logGeminiStats(inputTokens, outputTokens) {
  const stats = getStatsObject();
  
  stats.callCount++;
  stats.totalInputTokens += inputTokens;
  stats.totalOutputTokens += outputTokens;
  
  const inputCost = inputTokens * GEMINI_CONFIG.PRICING.INPUT_TOKEN;
  const outputCost = outputTokens * GEMINI_CONFIG.PRICING.OUTPUT_TOKEN;
  stats.estimatedCost += (inputCost + outputCost);
  
  saveStatsObject(stats);
  
  console.log('[Gemini Stats] Call logged:', {
    inputTokens,
    outputTokens,
    callCost: (inputCost + outputCost).toFixed(6),
    totalCost: stats.estimatedCost.toFixed(6)
  });
}

/**
 * Get current Gemini stats
 */
export function getGeminiStats() {
  return getStatsObject();
}

/**
 * Reset Gemini stats
 */
export function resetGeminiStats() {
  const freshStats = {
    callCount: 0,
    totalInputTokens: 0,
    totalOutputTokens: 0,
    estimatedCost: 0,
    lastReset: new Date().toISOString(),
    errors: 0
  };
  
  saveStatsObject(freshStats);
  console.log('[Gemini Stats] Stats reset');
  
  return freshStats;
}

/**
 * Check if Gemini API should be used
 */
export function shouldUseGemini() {
  if (!ENABLE_GEMINI) {
    console.warn('[Gemini] API DISABLED - no AI calls will be made');
    return false;
  }
  return true;
}

/**
 * Call Gemini API via Cloud Function with stats tracking
 */
export async function callGeminiAPI(prompt, options = {}) {
  if (!shouldUseGemini()) {
    console.error('[Gemini] Cannot make AI call. API is disabled.');
    throw new Error('Gemini API is not enabled.');
  }

  const functions = getFunctions();
  const generateWithGemini = httpsCallable(functions, 'generateWithGemini');

  try {
    const fullPrompt = Array.isArray(prompt) ? prompt.map(p => p.content).join('\n') : prompt;
    const result = await generateWithGemini({ prompt: fullPrompt });
    const { text } = result.data;

    // Simplified token counting for logging. A more accurate system would require a different approach.
    const inputTokens = Math.ceil(fullPrompt.length / 4);
    const outputTokens = Math.ceil(text.length / 4);

    logGeminiStats(inputTokens, outputTokens);

    return text;

  } catch (error) {
    console.error('[Gemini] Cloud Function Call Failed:', error);
    const stats = getStatsObject();
    stats.errors++;
    saveStatsObject(stats);
    throw new Error(`[Gemini Error] ${error.message}`);
  }
}

/**
 * Get available Gemini models
 */
export function getAvailableModels() {
  return [
    {
      name: "gemini-1.5-flash-latest",
      description: "Latest Flash model.",
      inputPrice: GEMINI_CONFIG.PRICING.INPUT_TOKEN,
      outputPrice: GEMINI_CONFIG.PRICING.OUTPUT_TOKEN,
      disabled: !ENABLE_GEMINI
    }
  ];
}

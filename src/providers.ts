import type { LanguageModelV1 } from '@ai-sdk/provider';

/**
 * Model name mappings and provider detection
 */

// Known model prefixes for each provider
const ANTHROPIC_PREFIXES = ['claude-', 'anthropic/'];
const OPENAI_PREFIXES = ['gpt-', 'o1-', 'openai/', 'chatgpt-'];
const GOOGLE_PREFIXES = ['gemini-', 'google/', 'gemini/'];

/**
 * Detect the provider from a model string
 */
export function detectProvider(model: string): 'anthropic' | 'openai' | 'google' {
  const lower = model.toLowerCase();
  
  if (ANTHROPIC_PREFIXES.some(p => lower.startsWith(p))) {
    return 'anthropic';
  }
  if (OPENAI_PREFIXES.some(p => lower.startsWith(p))) {
    return 'openai';
  }
  if (GOOGLE_PREFIXES.some(p => lower.startsWith(p))) {
    return 'google';
  }
  
  // Default to OpenAI for unknown models
  return 'openai';
}

/**
 * Strip provider prefix from model name if present
 */
export function normalizeModelName(model: string): string {
  // Remove provider/ prefix if present
  const prefixes = ['anthropic/', 'openai/', 'google/', 'gemini/'];
  for (const prefix of prefixes) {
    if (model.toLowerCase().startsWith(prefix)) {
      return model.slice(prefix.length);
    }
  }
  return model;
}

/**
 * Get a LanguageModel instance from a model string
 * 
 * Supports formats:
 * - 'claude-sonnet-4-20250514' → Anthropic
 * - 'gpt-4o' → OpenAI
 * - 'gemini-2.5-flash' → Google
 * - 'anthropic/claude-...' → Anthropic
 * - 'openai/gpt-...' → OpenAI
 * - 'google/gemini-...' → Google
 */
export async function getModel(model: string): Promise<LanguageModelV1> {
  const provider = detectProvider(model);
  const modelName = normalizeModelName(model);
  
  switch (provider) {
    case 'anthropic': {
      const { anthropic } = await import('@ai-sdk/anthropic');
      return anthropic(modelName);
    }
    case 'openai': {
      const { openai } = await import('@ai-sdk/openai');
      return openai(modelName);
    }
    case 'google': {
      const { google } = await import('@ai-sdk/google');
      return google(modelName);
    }
  }
}

/**
 * List of commonly used models for convenience
 */
export const models = {
  // Anthropic
  claude4Sonnet: 'claude-sonnet-4-20250514',
  claude4Opus: 'claude-opus-4-20250514',
  claude37Sonnet: 'claude-3-7-sonnet-20250219',
  claude35Sonnet: 'claude-3-5-sonnet-20241022',
  
  // OpenAI
  gpt4o: 'gpt-4o',
  gpt4oMini: 'gpt-4o-mini',
  o1: 'o1',
  o1Mini: 'o1-mini',
  
  // Google
  gemini25Flash: 'gemini-2.5-flash',
  gemini25Pro: 'gemini-2.5-pro',
} as const;

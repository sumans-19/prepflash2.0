/**
 * Centralized Gemini API Configuration
 * 
 * This file contains all Gemini API settings in one place.
 * To change the API key or model settings, update this file only.
 * 
 * Usage:
 * import { GEMINI_CONFIG } from '@/core/config/gemini.config';
 * const apiKey = GEMINI_CONFIG.apiKey;
 * const model = GEMINI_CONFIG.defaultModel;
 */

export const GEMINI_CONFIG = {
  /**
   * API Key - Change this to update across entire project
   * Set in .env file as VITE_GEMINI_API_KEY
   */
  apiKey: import.meta.env.VITE_GEMINI_API_KEY || '',

  /**
   * Base API URL
   */
  baseUrl: 'https://generativelanguage.googleapis.com/v1beta/models',

  /**
   * Default Model
   * Options: 
   * - 'gemini-2.0-flash-exp' (fastest, latest experimental)
   * - 'gemini-1.5-flash-002' (stable versioned)
   * - 'gemini-1.5-flash' (standard)
   * - 'gemini-1.5-pro' (more capable, slower)
   * - 'gemini-1.0-pro' (legacy fallback)
   */
  defaultModel: 'gemini-2.0-flash-exp' as const,

  /**
   * Model Fallback Order
   * If primary model fails, try these in order
   */
  fallbackModels: [
    'gemini-2.0-flash-exp',
    'gemini-1.5-flash-002',
    'gemini-1.5-flash',
    'gemini-1.5-pro',
    'gemini-1.0-pro',
  ] as const,

  /**
   * Live API Configuration (for Voice Conversation Live)
   */
  liveApi: {
    model: 'models/gemini-2.5-flash-native-audio-preview-09-2025',
    wsUrl: 'wss://generativelanguage.googleapis.com/ws/google.ai.generativelanguage.v1alpha.GenerativeService.BidiGenerateContent',
  },

  /**
   * Generation Settings
   */
  generationConfig: {
    temperature: 0.7,
    topK: 40,
    topP: 0.95,
    maxOutputTokens: 2048,
  },

  /**
   * Retry Configuration
   */
  retry: {
    maxRetries: 3,
    retryDelay: 1000, // milliseconds
  },

  /**
   * Voice Configuration Options
   */
  voices: [
    { id: 'Puck', label: 'US Male', accent: 'US' },
    { id: 'Charon', label: 'US Female', accent: 'US' },
    { id: 'Kore', label: 'UK Female', accent: 'UK' },
    { id: 'Fenrir', label: 'UK Male', accent: 'UK' },
    { id: 'Aoede', label: 'Australian Female', accent: 'AU' },
    { id: 'Orbit', label: 'Indian Male', accent: 'IN' },
    { id: 'Kore', label: 'Indian Female', accent: 'IN' },
  ] as const,
} as const;

/**
 * Type exports for TypeScript
 */
export type GeminiModelName = typeof GEMINI_CONFIG.fallbackModels[number];
export type GeminiVoiceId = typeof GEMINI_CONFIG.voices[number]['id'];

/**
 * Validation helper
 */
export function validateGeminiConfig(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!GEMINI_CONFIG.apiKey) {
    errors.push('VITE_GEMINI_API_KEY is not set in environment variables');
  }

  if (!GEMINI_CONFIG.defaultModel) {
    errors.push('Default model is not configured');
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Get API endpoint URL
 */
export function getGeminiApiUrl(model: string = GEMINI_CONFIG.defaultModel): string {
  return `${GEMINI_CONFIG.baseUrl}/${model}:generateContent?key=${GEMINI_CONFIG.apiKey}`;
}

/**
 * Get WebSocket URL for Live API
 */
export function getGeminiLiveWsUrl(): string {
  return `${GEMINI_CONFIG.liveApi.wsUrl}?key=${GEMINI_CONFIG.apiKey}`;
}

export default GEMINI_CONFIG;

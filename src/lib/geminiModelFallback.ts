import { GoogleGenerativeAI, GenerativeModel } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(import.meta.env.VITE_GEMINI_API_KEY);

/**
 * Model fallback configuration
 * Models are tried in order until one succeeds
 */
export const MODEL_FALLBACK_ORDER = [
  'gemini-2.0-flash-exp',      // Latest experimental - fast and capable
  'gemini-1.5-flash-002',      // Stable versioned model
  'gemini-1.5-flash',          // Standard flash model
  'gemini-1.5-pro',            // More capable, slower
  'gemini-1.0-pro',            // Fallback to older stable
] as const;

export type GeminiModelName = typeof MODEL_FALLBACK_ORDER[number];

interface ModelAttemptResult {
  success: boolean;
  response?: any;
  error?: any;
  modelUsed?: GeminiModelName;
}

interface GenerateContentOptions {
  temperature?: number;
  maxOutputTokens?: number;
  topP?: number;
  topK?: number;
}

/**
 * Try generating content with automatic model fallback
 * If one model fails (rate limit, quota, 404), automatically tries the next
 */
export async function generateContentWithFallback(
  prompt: string,
  options: GenerateContentOptions = {}
): Promise<{ text: string; modelUsed: GeminiModelName }> {
  const errors: Array<{ model: GeminiModelName; error: any }> = [];

  for (const modelName of MODEL_FALLBACK_ORDER) {
    try {
      console.log(`🔄 Trying model: ${modelName}...`);
      
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: options.temperature ?? 0.9,
          maxOutputTokens: options.maxOutputTokens ?? 2048,
          topP: options.topP ?? 0.95,
          topK: options.topK ?? 40,
        },
      });

      const result = await model.generateContent(prompt);
      const response = result.response;
      const text = response.text();

      console.log(`✅ Success with model: ${modelName}`);
      return { text, modelUsed: modelName };
      
    } catch (error: any) {
      console.warn(`⚠️ Model ${modelName} failed:`, error.message);
      errors.push({ model: modelName, error });

      // Check if it's a rate limit or quota error - definitely try next model
      const isRateLimit = error?.message?.includes('429') || error?.message?.includes('quota');
      const isNotFound = error?.message?.includes('404') || error?.message?.includes('not found');
      const isServerError = error?.message?.includes('500') || error?.message?.includes('503');

      if (isRateLimit) {
        console.log(`💡 Rate limit hit on ${modelName}. Trying next model...`);
        continue;
      }
      
      if (isNotFound) {
        console.log(`💡 Model ${modelName} not found. Trying next model...`);
        continue;
      }

      if (isServerError) {
        console.log(`💡 Server error on ${modelName}. Trying next model...`);
        continue;
      }

      // For other errors, still try next model but log it
      console.log(`💡 Error on ${modelName}. Trying next model...`);
    }
  }

  // All models failed
  console.error('❌ All models failed:', errors);
  throw new Error(
    `All Gemini models failed. Last error: ${errors[errors.length - 1]?.error?.message || 'Unknown error'}`
  );
}

/**
 * Get a model with fallback capability
 * Returns the first available model that works
 */
export async function getAvailableModel(
  options: GenerateContentOptions = {}
): Promise<{ model: GenerativeModel; modelName: GeminiModelName }> {
  for (const modelName of MODEL_FALLBACK_ORDER) {
    try {
      const model = genAI.getGenerativeModel({
        model: modelName,
        generationConfig: {
          temperature: options.temperature ?? 0.9,
          maxOutputTokens: options.maxOutputTokens ?? 2048,
          topP: options.topP ?? 0.95,
          topK: options.topK ?? 40,
        },
      });

      // Test with a simple prompt
      await model.generateContent('Test');
      
      console.log(`✅ Available model found: ${modelName}`);
      return { model, modelName };
      
    } catch (error: any) {
      console.warn(`⚠️ Model ${modelName} not available:`, error.message);
      continue;
    }
  }

  throw new Error('No Gemini models are currently available');
}

/**
 * Generate content with retry logic on the same model
 * Useful for transient errors like network issues
 */
export async function generateContentWithRetry(
  model: GenerativeModel,
  prompt: string,
  maxRetries: number = 3
): Promise<string> {
  let lastError: any;

  for (let attempt = 1; attempt <= maxRetries; attempt++) {
    try {
      const result = await model.generateContent(prompt);
      const response = result.response;
      return response.text();
    } catch (error: any) {
      lastError = error;
      console.warn(`⚠️ Attempt ${attempt}/${maxRetries} failed:`, error.message);
      
      // Don't retry on rate limits or auth errors
      if (error?.message?.includes('429') || 
          error?.message?.includes('quota') ||
          error?.message?.includes('API key') ||
          error?.message?.includes('401') ||
          error?.message?.includes('403')) {
        throw error;
      }

      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries) {
        const waitTime = Math.min(1000 * Math.pow(2, attempt - 1), 5000);
        await new Promise(resolve => setTimeout(resolve, waitTime));
      }
    }
  }

  throw lastError;
}

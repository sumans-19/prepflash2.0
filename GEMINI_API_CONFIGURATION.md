# Gemini API Configuration Guide

## 📍 Centralized Configuration

All Gemini API settings are now managed in **ONE** file:

```
src/core/config/gemini.config.ts
```

## 🔑 How to Change API Key

### Method 1: Environment Variable (Recommended)
1. Open `.env` file in the root directory
2. Update or add:
   ```env
   VITE_GEMINI_API_KEY=your_new_api_key_here
   ```
3. Restart the development server

### Method 2: Direct Configuration (For Testing)
1. Open `src/core/config/gemini.config.ts`
2. Update line 17:
   ```typescript
   apiKey: 'your_new_api_key_here',
   ```

## 🎛️ Configuration Options

### Change Default Model
In `gemini.config.ts`, update:
```typescript
defaultModel: 'gemini-1.5-flash-002', // Change this
```

Available models:
- `gemini-2.0-flash-exp` - Latest experimental (fastest)
- `gemini-1.5-flash-002` - Stable versioned
- `gemini-1.5-flash` - Standard
- `gemini-1.5-pro` - More capable (slower)
- `gemini-1.0-pro` - Legacy fallback

### Adjust Model Fallback Order
Change the priority when models fail:
```typescript
fallbackModels: [
  'gemini-1.5-flash-002', // Try this first
  'gemini-2.0-flash-exp', // Then this
  // ... etc
]
```

### Modify Generation Settings
```typescript
generationConfig: {
  temperature: 0.9,     // 0-1, higher = more creative
  topK: 40,            // Sampling parameter
  topP: 0.95,          // Nucleus sampling
  maxOutputTokens: 4096, // Max response length
}
```

### Change Retry Settings
```typescript
retry: {
  maxRetries: 5,        // Number of retry attempts
  retryDelay: 2000,     // Delay between retries (ms)
}
```

## 📂 Files Using Gemini API

The configuration is used in these files:

### Core Services
- `src/core/services/GeminiService3.ts` - Main flashcard/quiz service
- `src/core/services/geminiService.ts` - Legacy service
- `src/core/services/api.ts` - General API service

### Interview Features
- `src/features/interview/components/VoiceConversation.tsx` - Standard voice practice
- `src/features/interview/components/VoiceConversationLive.tsx` - Live API voice practice
- `src/lib/interviewServices.ts` - Interview question generation

### Libraries
- `src/lib/gemini.sdk.ts` - Gemini SDK wrapper
- `src/lib/gemini2.sdk.ts` - Enhanced SDK
- `src/lib/geminiModelFallback.ts` - Fallback logic
- `src/lib/geminiService.ts` - Service utilities

### Other Features
- `src/features/resume/components/ATSScoreChecker.tsx` - Resume analysis
- `src/shared/hooks/useGemini.tsx` - React hook for Gemini

## 🔄 Migration Guide

To update all files to use the centralized config:

### Step 1: Update Import
Replace:
```typescript
const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
const model = 'gemini-2.0-flash-exp';
```

With:
```typescript
import { GEMINI_CONFIG, getGeminiApiUrl } from '@/core/config/gemini.config';
const apiKey = GEMINI_CONFIG.apiKey;
const model = GEMINI_CONFIG.defaultModel;
```

### Step 2: Use Helper Functions
For API calls:
```typescript
import { getGeminiApiUrl } from '@/core/config/gemini.config';
const url = getGeminiApiUrl();
// OR with custom model:
const url = getGeminiApiUrl('gemini-1.5-pro');
```

For WebSocket (Live API):
```typescript
import { getGeminiLiveWsUrl } from '@/core/config/gemini.config';
const wsUrl = getGeminiLiveWsUrl();
```

## ✅ Quick Validation

Check if your config is valid:
```typescript
import { validateGeminiConfig } from '@/core/config/gemini.config';

const { valid, errors } = validateGeminiConfig();
if (!valid) {
  console.error('Configuration errors:', errors);
}
```

## 🎯 Best Practices

1. **Always use environment variables** for API keys in production
2. **Never commit API keys** to version control
3. **Use the centralized config** instead of hardcoded values
4. **Test with different models** to find the best balance of speed/quality
5. **Monitor usage** to avoid hitting API limits

## 🔧 Troubleshooting

### API Key Not Found
```
Error: VITE_GEMINI_API_KEY is not set
```
**Solution:** Add `VITE_GEMINI_API_KEY=your_key` to `.env` file

### Model Not Available
```
Error: 429 - Resource exhausted
```
**Solution:** The fallback system will automatically try other models. Check console for which model succeeded.

### All Models Failed
```
Error: All Gemini models failed
```
**Solution:** 
1. Check your API key is valid
2. Verify you have quota remaining
3. Check network connection
4. Try again in a few minutes

## 📊 Current Usage Summary

Files using Gemini API: **15+**
- Services: 3 files
- Interview features: 2 files  
- Libraries: 4 files
- Hooks: 1 file
- Other components: 2 files

All can be configured from **one central file**! 🎉

## 🚀 Quick Start

To change your API key for the entire project:

1. **Option A (Recommended):**
   ```bash
   # Edit .env file
   VITE_GEMINI_API_KEY=your_new_key_here
   ```

2. **Option B (Direct):**
   Edit `src/core/config/gemini.config.ts` line 17

3. **Restart dev server:**
   ```bash
   npm run dev
   ```

That's it! All 15+ files will use the new key automatically. ✨

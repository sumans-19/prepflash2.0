# Multi-Model Fallback System 🔄

## Overview
PrepFlash now features an **automatic model fallback system** that ensures uninterrupted AI services even when individual models hit rate limits or quotas.

## How It Works

### Model Hierarchy
When making an AI request, the system tries models in this order:

1. **gemini-2.0-flash-exp** (Primary) - Latest experimental, fast and capable
2. **gemini-1.5-flash-002** - Stable versioned model
3. **gemini-1.5-flash** - Standard flash model
4. **gemini-1.5-pro** - More capable but slower
5. **gemini-1.0-pro** - Fallback to older stable model

### Automatic Switching
The system automatically switches to the next model when encountering:
- **429 errors** - Rate limit or quota exceeded
- **404 errors** - Model not found or unavailable
- **500/503 errors** - Server errors
- **Other API errors** - Network issues, timeouts, etc.

### Retry Logic
For transient errors (network issues), the system includes:
- **Exponential backoff** - Waits longer between each retry (1s, 2s, 4s, max 5s)
- **Max 3 retries** per model before moving to next
- **No retry on auth errors** - Immediately fails on 401/403/API key issues

## Implementation

### Core Utility
Located in: `src/lib/geminiModelFallback.ts`

```typescript
// Simple usage - auto fallback
const { text, modelUsed } = await generateContentWithFallback(prompt, {
  temperature: 0.9,
  maxOutputTokens: 150,
  topP: 0.95,
  topK: 40,
})

console.log(`Response from: ${modelUsed}`)
```

### Integrated Components

#### 1. Voice Conversation (`VoiceConversation.tsx`)
- Shows current model in UI with badge
- Auto-switches on rate limits
- Displays "(Auto-switches if quota exceeded)" message
- Logs model changes to console

#### 2. Aptitude Questions (`gemini2.sdk.ts`)
- `generateAptitudeQuestion()` - Uses fallback
- `generateTopicContent()` - Uses fallback
- `generateFormula()` - Uses fallback

#### 3. Interview Services (`interviewServices.ts`)
- `createInterview()` - Uses fallback for question generation
- `analyzeAnswer()` - Uses fallback for feedback analysis

## Benefits

### 1. Zero Downtime ✅
- If one model hits quota, automatically tries the next
- No more "Quota exceeded" errors breaking the app
- Users don't need to wait or refresh

### 2. Better Reliability 🛡️
- Multiple models mean multiple quotas
- Distributes load across different models
- Gracefully handles API outages

### 3. Transparent Operation 👁️
- Console logs show which model is being used
- UI displays current active model
- Clear error messages if all models fail

### 4. Cost Optimization 💰
- Uses faster/cheaper models first
- Falls back to more capable models only when needed
- Efficient quota management

## Console Output Example

```
🔄 Trying model: gemini-2.0-flash-exp...
✅ Success with model: gemini-2.0-flash-exp

// Later, if quota exceeded:
🔄 Trying model: gemini-2.0-flash-exp...
⚠️ Model gemini-2.0-flash-exp failed: 429 Resource exhausted
💡 Rate limit hit on gemini-2.0-flash-exp. Trying next model...
🔄 Trying model: gemini-1.5-flash-002...
✅ Success with model: gemini-1.5-flash-002
🔄 Switched to model: gemini-1.5-flash-002
```

## UI Indicator

In Voice Conversation page:
```
🤖 AI Model: gemini-2.0-flash-exp
(Auto-switches if quota exceeded)
```

The badge updates in real-time when the model changes.

## Error Handling

### If All Models Fail
```typescript
throw new Error(
  `All Gemini models failed. Last error: ${lastError}`
)
```

User sees a friendly error message:
- "All AI models are currently unavailable"
- "Please try again in a few moments"
- Suggests using Live API mode (unlimited quota)

### Specific Error Types
- **Rate Limit (429)**: Tries next model immediately
- **Not Found (404)**: Model unavailable, tries next
- **Server Error (5xx)**: Temporary issue, tries next
- **Auth Error (401/403)**: Fails immediately (API key issue)

## Future Enhancements

### Planned Features
1. **Model Performance Tracking**
   - Track success rates per model
   - Automatically prioritize best-performing models

2. **Smart Model Selection**
   - Use simpler models for simple tasks
   - Reserve powerful models for complex queries

3. **Quota Monitoring**
   - Track usage across all models
   - Predict when quotas will reset
   - Show remaining quota in UI

4. **Custom Fallback Order**
   - Allow users to configure model preference
   - Support custom model names
   - API key-specific configurations

## Testing

To test the fallback system:

1. **Exhaust First Model**
   ```bash
   # Make many requests to hit quota
   # System should automatically switch
   ```

2. **Simulate 404 Error**
   ```typescript
   // Temporarily change first model to invalid name
   MODEL_FALLBACK_ORDER[0] = 'invalid-model'
   ```

3. **Check Console Logs**
   - Look for "Trying model..." messages
   - Verify "Success with model..." shows fallback
   - Confirm UI badge updates

## Migration Guide

### Old Code
```typescript
const model = genAI.getGenerativeModel({ 
  model: "gemini-2.0-flash-exp"
})
const result = await model.generateContent(prompt)
const text = result.response.text()
```

### New Code
```typescript
import { generateContentWithFallback } from '@/lib/geminiModelFallback'

const { text, modelUsed } = await generateContentWithFallback(prompt, {
  temperature: 0.9,
  maxOutputTokens: 2048,
})
console.log(`Used: ${modelUsed}`)
```

## Configuration

### Modify Fallback Order
Edit `src/lib/geminiModelFallback.ts`:

```typescript
export const MODEL_FALLBACK_ORDER = [
  'your-preferred-model',
  'gemini-2.0-flash-exp',
  'gemini-1.5-flash',
  // ... more models
] as const
```

### Adjust Retry Settings
```typescript
export async function generateContentWithRetry(
  model: GenerativeModel,
  prompt: string,
  maxRetries: number = 3  // Change this
)
```

### Modify Backoff Strategy
```typescript
const waitTime = Math.min(
  1000 * Math.pow(2, attempt - 1),  // Exponential
  5000  // Max wait time (change this)
)
```

## API Reference

### `generateContentWithFallback()`
Tries multiple models until one succeeds.

**Parameters:**
- `prompt: string` - The prompt to send
- `options?: GenerateContentOptions` - Generation config
  - `temperature?: number` - Default: 0.9
  - `maxOutputTokens?: number` - Default: 2048
  - `topP?: number` - Default: 0.95
  - `topK?: number` - Default: 40

**Returns:**
- `{ text: string, modelUsed: GeminiModelName }`

**Throws:**
- Error if all models fail

### `getAvailableModel()`
Finds the first working model.

**Parameters:**
- `options?: GenerateContentOptions` - Generation config

**Returns:**
- `{ model: GenerativeModel, modelName: GeminiModelName }`

### `generateContentWithRetry()`
Retries on the same model with exponential backoff.

**Parameters:**
- `model: GenerativeModel` - The model to use
- `prompt: string` - The prompt
- `maxRetries: number` - Default: 3

**Returns:**
- `string` - Generated text

## Troubleshooting

### Issue: Still getting quota errors
**Solution:** All models in fallback chain may be exhausted. Wait for quota reset or add more models to the chain.

### Issue: Model not found (404)
**Solution:** Check that model names in `MODEL_FALLBACK_ORDER` are correct and available in your region.

### Issue: All models immediately fail
**Solution:** Check API key validity and quota limits. May need to upgrade API plan.

### Issue: Fallback too slow
**Solution:** Reduce `maxRetries` or adjust backoff strategy to fail faster.

## Support

For issues or questions:
1. Check console logs for detailed error messages
2. Verify API key has access to models
3. Check Google AI Studio for quota status
4. Try Live API mode (unlimited quota)

---

**Version:** 1.0.0  
**Last Updated:** October 28, 2025  
**Status:** ✅ Production Ready

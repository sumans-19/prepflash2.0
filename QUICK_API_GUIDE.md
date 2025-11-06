# 🔑 Quick API Key Change Guide

## ⚡ Change API Key in 30 Seconds

### Step 1: Open .env File
Located at the root of your project:
```
PrepFlash-main/.env
```

### Step 2: Update or Add This Line
```env
VITE_GEMINI_API_KEY=your_new_api_key_here
```

### Step 3: Restart Dev Server
```bash
# Stop the current server (Ctrl+C)
# Then restart:
npm run dev
```

**That's it!** ✨ The entire project will use the new API key.

---

## 📍 Where Everything is Configured

### Main Configuration File
```
src/core/config/gemini.config.ts
```
This ONE file controls:
- ✅ API Key
- ✅ Default Model
- ✅ Fallback Models
- ✅ Generation Settings (temperature, tokens, etc.)
- ✅ Retry Logic
- ✅ Voice Options

### Files Currently Using Gemini API
Total: **15+ files**

**Core Services:**
1. `src/core/services/GeminiService3.ts` ✅ (Uses centralized config)
2. `src/core/services/geminiService.ts`
3. `src/core/services/api.ts`

**Interview Features:**
4. `src/features/interview/components/VoiceConversation.tsx`
5. `src/features/interview/components/VoiceConversationLive.tsx`

**Libraries:**
6. `src/lib/gemini.sdk.ts`
7. `src/lib/gemini2.sdk.ts`
8. `src/lib/interviewServices.ts`
9. `src/lib/geminiModelFallback.ts`
10. `src/lib/geminiService.ts`

**Other Components:**
11. `src/features/resume/components/ATSScoreChecker.tsx`
12. `src/shared/hooks/useGemini.tsx`

---

## 🎛️ Advanced Configuration

### Change Default Model
Edit `src/core/config/gemini.config.ts`:
```typescript
defaultModel: 'gemini-1.5-flash-002', // Change this line
```

### Available Models
- `gemini-2.0-flash-exp` - Latest, fastest (current default)
- `gemini-1.5-flash-002` - Stable versioned
- `gemini-1.5-flash` - Standard
- `gemini-1.5-pro` - More capable (slower)
- `gemini-1.0-pro` - Legacy

### Adjust Response Quality
In `gemini.config.ts`:
```typescript
generationConfig: {
  temperature: 0.9,     // Higher = more creative (0-1)
  maxOutputTokens: 4096, // Longer responses
}
```

---

## 🔄 API Key Rotation Workflow

When you need to switch API keys (e.g., quota limit reached):

1. **Get New API Key** from Google AI Studio
2. **Update .env**:
   ```env
   VITE_GEMINI_API_KEY=new_key_here
   ```
3. **Restart Server**: `npm run dev`
4. **Done!** All features use new key immediately

---

## 📊 Current Implementation Status

### ✅ Migrated to Centralized Config
- GeminiService3.ts (Main flashcard/quiz service)

### ⚠️ Still Using Direct env Variables
These files work but could be migrated for consistency:
- Voice Conversation components
- Interview services
- Resume ATS checker
- Other Gemini hooks

**They all still work!** They just read from env directly instead of through the config file.

---

## 🛠️ Helpful Tools

### Check API Usage
Run this script to see all files using Gemini:
```bash
./check-gemini-usage.sh
```

### Documentation
Full details in:
```
GEMINI_API_CONFIGURATION.md
```

---

## ⚠️ Important Notes

1. **Never commit API keys to Git**
   - Add `.env` to `.gitignore` (already done)
   - Use `.env.example` for templates

2. **Restart server after changing .env**
   - Environment variables load at startup
   - Changes require restart to take effect

3. **Check quota limits**
   - Monitor usage in Google AI Studio
   - Use fallback models if primary fails

4. **Production deployment**
   - Set `VITE_GEMINI_API_KEY` in hosting platform
   - Vercel: Settings → Environment Variables
   - Netlify: Site settings → Environment variables

---

## 🎯 Quick Reference

| Task | Location | Time |
|------|----------|------|
| Change API key | `.env` file | 30 sec |
| Change model | `gemini.config.ts` line 35 | 1 min |
| Add new model to fallback | `gemini.config.ts` line 43 | 2 min |
| View all API usage | Run `./check-gemini-usage.sh` | 10 sec |

---

## 📞 Need Help?

1. Read `GEMINI_API_CONFIGURATION.md` for details
2. Check console for error messages
3. Verify API key is valid in Google AI Studio
4. Ensure `.env` file exists and has correct format

---

**Made with ❤️ for easy API management**

*Last Updated: November 2025*

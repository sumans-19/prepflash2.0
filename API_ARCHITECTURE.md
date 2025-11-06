# API Configuration Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                      .env FILE                               │
│  VITE_GEMINI_API_KEY=your_api_key_here                      │
│  👆 CHANGE HERE TO UPDATE ENTIRE PROJECT                     │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│         src/core/config/gemini.config.ts                     │
│  ┌───────────────────────────────────────────────────────┐  │
│  │ CENTRALIZED CONFIGURATION                             │  │
│  │                                                       │  │
│  │ • apiKey: from .env                                   │  │
│  │ • defaultModel: 'gemini-2.0-flash-exp'               │  │
│  │ • fallbackModels: [...]                              │  │
│  │ • generationConfig: { temp, tokens, etc }            │  │
│  │ • retry: { maxRetries, delay }                       │  │
│  │ • voices: [US, UK, AU, IN accents]                   │  │
│  └───────────────────────────────────────────────────────┘  │
└────────────┬───────────────┬───────────────┬────────────────┘
             │               │               │
      ┌──────▼──────┐  ┌────▼─────┐  ┌─────▼──────┐
      │   Services   │  │ Features │  │ Libraries  │
      └──────┬───────┘  └────┬─────┘  └─────┬──────┘
             │               │               │
    ┌────────▼────────┐  ┌──▼────────────┐  ┌▼──────────────┐
    │ GeminiService3  │  │ VoiceConv     │  │ gemini.sdk    │
    │ ✅ MIGRATED     │  │ (to migrate)  │  │ (to migrate)  │
    └─────────────────┘  └───────────────┘  └───────────────┘
             │               │               │
             └───────────────┴───────────────┘
                            │
                            ▼
        ┌────────────────────────────────────┐
        │    ALL GEMINI API FEATURES         │
        │                                    │
        │  • Flash Cards                     │
        │  • Quiz Generation                 │
        │  • Interview Questions             │
        │  • Voice Conversation              │
        │  • Voice Live API                  │
        │  • Resume ATS Checker              │
        │  • AI Chat Assistant               │
        └────────────────────────────────────┘
```

## File Structure

```
PrepFlash-main/
│
├── .env  👈 CHANGE API KEY HERE
│   └── VITE_GEMINI_API_KEY=your_key
│
├── src/
│   ├── core/
│   │   ├── config/
│   │   │   └── gemini.config.ts  👈 CENTRAL CONFIG
│   │   │
│   │   └── services/
│   │       ├── GeminiService3.ts  ✅ Uses config
│   │       ├── geminiService.ts   ⚠️ Direct env
│   │       └── api.ts             ⚠️ Direct env
│   │
│   ├── features/
│   │   ├── interview/
│   │   │   └── components/
│   │   │       ├── VoiceConversation.tsx        ⚠️
│   │   │       └── VoiceConversationLive.tsx    ⚠️
│   │   │
│   │   └── resume/
│   │       └── ATSScoreChecker.tsx              ⚠️
│   │
│   ├── lib/
│   │   ├── gemini.sdk.ts           ⚠️
│   │   ├── gemini2.sdk.ts          ⚠️
│   │   ├── interviewServices.ts    ⚠️
│   │   └── geminiModelFallback.ts  ⚠️
│   │
│   └── shared/
│       └── hooks/
│           └── useGemini.tsx       ⚠️
│
├── QUICK_API_GUIDE.md          👈 Start here!
├── GEMINI_API_CONFIGURATION.md  👈 Full docs
└── check-gemini-usage.sh        👈 Scan tool
```

## Legend

- ✅ = Migrated to centralized config
- ⚠️ = Uses direct env variable (works, but can be migrated)
- 👈 = Action required / Important file

## Change Flow

```
┌─────────┐     ┌──────────┐     ┌──────────┐     ┌─────────┐
│ Edit    │ ──▶ │ Restart  │ ──▶ │ Config   │ ──▶ │ All     │
│ .env    │     │ Server   │     │ Loads    │     │ Features│
│ File    │     │          │     │ New Key  │     │ Updated │
└─────────┘     └──────────┘     └──────────┘     └─────────┘
   30s             10s              instant         instant
```

## Benefits

1. **Single Source of Truth**: One file controls everything
2. **Easy Key Rotation**: Change in .env, restart server, done
3. **Model Flexibility**: Switch models without code changes
4. **Consistent Settings**: All features use same configuration
5. **Type Safety**: TypeScript types for all settings
6. **Validation**: Built-in config validation

## Migration Progress

**Phase 1 (Completed):**
- ✅ Created centralized config
- ✅ Updated GeminiService3.ts
- ✅ Created documentation
- ✅ Created migration tools

**Phase 2 (Optional - Not Required):**
- Migrate remaining 10+ files to use config
- Benefits: Better consistency, easier maintenance
- Current setup: **Already works perfectly!**

## Quick Commands

```bash
# Check all Gemini usage
./check-gemini-usage.sh

# Update API key
echo "VITE_GEMINI_API_KEY=new_key" >> .env

# Restart server
npm run dev

# View config
cat src/core/config/gemini.config.ts
```

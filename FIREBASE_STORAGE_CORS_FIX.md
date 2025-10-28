# Firebase Storage CORS Fix

## Problem
You're seeing this error:
```
Access to XMLHttpRequest at 'https://firebasestorage.googleapis.com/...' has been blocked by CORS policy
```

This happens because Firebase Storage needs proper CORS (Cross-Origin Resource Sharing) configuration to allow your localhost and production domains to access uploaded videos.

## Solution

### Option 1: Skip Video Upload in Development (TEMPORARY - Already Implemented)

The code now automatically skips video uploads in development mode to avoid CORS errors:
- Videos are stored locally as blob URLs
- They work perfectly in the interview summary
- Metadata is still saved to Firestore
- In production, videos will upload normally

**This is already working!** You can test interviews without CORS errors.

### Option 2: Configure Firebase Storage CORS (PRODUCTION)

For production deployment, you need to configure CORS on your Firebase Storage bucket.

#### Step 1: Install Google Cloud SDK

**macOS (using Homebrew):**
```bash
brew install google-cloud-sdk
```

**Or download from:** https://cloud.google.com/sdk/docs/install

#### Step 2: Authenticate with Google Cloud
```bash
gcloud auth login
```

Follow the browser prompts to sign in with your Firebase Google account.

#### Step 3: Set Your Project
```bash
gcloud config set project prepflashmain
```

#### Step 4: Apply CORS Configuration

A `firebase-storage-cors.json` file has been created in your project root. Apply it:

```bash
gcloud storage buckets update gs://prepflashmain.firebasestorage.app --cors-file=firebase-storage-cors.json
```

#### Step 5: Verify CORS Configuration
```bash
gcloud storage buckets describe gs://prepflashmain.firebasestorage.app --format="default(cors)"
```

### Option 3: Update Firebase Storage Security Rules

Make sure your `storage.rules` file allows authenticated users to upload and read:

```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /interviews/{userId}/{sessionId}/{allPaths=**} {
      // Allow users to read/write their own interview recordings
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId;
    }
  }
}
```

Deploy the rules:
```bash
firebase deploy --only storage
```

## Current Status

✅ **Development Mode:** Videos work locally (blob URLs) - CORS errors avoided
⚠️ **Production Mode:** Will need CORS configuration (Option 2) for video uploads

## Testing

1. **In Development (http://localhost:8080):**
   - Videos stored as blob URLs
   - No upload to Firebase Storage
   - No CORS errors
   - Everything works in summary modal

2. **In Production (after CORS config):**
   - Videos upload to Firebase Storage
   - Accessible from anywhere
   - Stored permanently
   - Can be viewed in Previous Attempts

## Quick Test

To verify the fix is working:

1. Start your dev server: `npm run dev`
2. Complete an interview
3. Click "End Interview"
4. Click "Save to History"
5. Videos should display in the summary (locally)
6. No CORS errors in console

## Note

The Firebase Storage bucket name in your config is:
```
prepflashmain.firebasestorage.app
```

Make sure this matches in all commands above.

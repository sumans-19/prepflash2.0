# Firebase Security Rules Setup Guide

## Problem
You're seeing this error:
```
FirebaseError: Missing or insufficient permissions.
```

This happens because your Firestore database doesn't have security rules configured to allow users to save their interview data.

## Files Created

I've created the necessary Firebase configuration files:

1. **`firestore.rules`** - Firestore security rules
2. **`storage.rules`** - Firebase Storage security rules
3. **`firebase.json`** - Firebase project configuration
4. **`firestore.indexes.json`** - Firestore indexes for optimized queries

## Solution - Deploy Rules to Firebase

### Option 1: Using Firebase Console (Quick & Easy)

#### A. Firestore Rules

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **prepflashmain**
3. Click **Firestore Database** in the left menu
4. Click the **Rules** tab
5. Replace the content with the rules from `firestore.rules`:

```javascript
rules_version = '2';

service cloud.firestore {
  match /databases/{database}/documents {
    
    // User profiles
    match /users/{userId} {
      // Allow users to read and write their own profile
      allow read, write: if request.auth != null && request.auth.uid == userId;
      
      // Interview sessions
      match /interviews/{interviewId} {
        // Allow users to read and write their own interview sessions
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
      
      // Allow subcollections within user documents
      match /{document=**} {
        allow read, write: if request.auth != null && request.auth.uid == userId;
      }
    }
    
    // Community posts (if you have this feature)
    match /posts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && request.auth.uid == resource.data.userId;
    }
    
    // Default deny all other access
    match /{document=**} {
      allow read, write: if false;
    }
  }
}
```

6. Click **Publish**

#### B. Storage Rules

1. Still in Firebase Console
2. Click **Storage** in the left menu
3. Click the **Rules** tab
4. Replace the content with the rules from `storage.rules`:

```javascript
rules_version = '2';

service firebase.storage {
  match /b/{bucket}/o {
    // Interview recordings
    match /interviews/{userId}/{sessionId}/{fileName} {
      // Allow users to read and write their own interview recordings
      allow read: if request.auth != null && request.auth.uid == userId;
      allow write: if request.auth != null && request.auth.uid == userId 
                   && request.resource.size < 100 * 1024 * 1024  // Max 100MB
                   && request.resource.contentType.matches('video/.*');
    }
    
    // User profile images
    match /profiles/{userId}/{fileName} {
      allow read: if request.auth != null;
      allow write: if request.auth != null && request.auth.uid == userId
                   && request.resource.size < 5 * 1024 * 1024  // Max 5MB
                   && request.resource.contentType.matches('image/.*');
    }
    
    // Default deny all other access
    match /{allPaths=**} {
      allow read, write: if false;
    }
  }
}
```

5. Click **Publish**

### Option 2: Using Firebase CLI (Automated)

If you have Firebase CLI installed:

```bash
# Login to Firebase
firebase login

# Initialize Firebase in your project (if not already done)
firebase init

# Deploy only Firestore rules
firebase deploy --only firestore:rules

# Deploy only Storage rules
firebase deploy --only storage

# Or deploy everything at once
firebase deploy
```

### Option 3: Install Firebase CLI First

If you don't have Firebase CLI:

```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Link this project to your Firebase project
firebase use prepflashmain

# Deploy the rules
firebase deploy --only firestore:rules,storage
```

## What These Rules Do

### Firestore Rules:
✅ Allow users to read/write their own profile data
✅ Allow users to save interview sessions to `users/{userId}/interviews/`
✅ Allow users to read their own interview history
✅ Prevent unauthorized access to other users' data

### Storage Rules:
✅ Allow users to upload interview recordings (max 100MB)
✅ Allow users to upload profile images (max 5MB)
✅ Ensure only video files for interviews
✅ Ensure only image files for profiles
✅ Users can only access their own files

## Verify Rules Are Working

After deploying the rules:

1. Refresh your application
2. Complete an interview
3. Click "End Interview"
4. Click "Save to History"
5. ✅ Should save successfully!

## Troubleshooting

### Still getting permission errors?

1. **Check if you're logged in:**
   - Open browser console
   - Type: `firebase.auth().currentUser`
   - Should show your user object

2. **Check Firebase Console:**
   - Firestore Rules should show "Published"
   - Storage Rules should show "Published"

3. **Clear browser cache:**
   ```bash
   # Hard refresh
   Cmd + Shift + R (Mac)
   Ctrl + Shift + R (Windows/Linux)
   ```

4. **Check user ID in code:**
   - The `userId` in the path must match `request.auth.uid`
   - Verify in your console logs

## Quick Fix for Testing (TEMPORARY)

If you want to test immediately without deploying rules, you can temporarily set open rules in Firebase Console:

**Firestore:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if request.auth != null;  // Allow all authenticated users
    }
  }
}
```

**⚠️ WARNING:** This is LESS SECURE. Use only for testing, then deploy the proper rules above.

## Production Ready

Once you deploy the rules from `firestore.rules` and `storage.rules`, your app is production-ready with proper security:

- ✅ Users can only access their own data
- ✅ File size limits enforced
- ✅ File type validation
- ✅ Authentication required
- ✅ Protected from unauthorized access

## Need Help?

If you continue to see permission errors, please share:
1. The exact error message
2. Your Firebase Console rules screenshot
3. The user ID from browser console: `firebase.auth().currentUser.uid`

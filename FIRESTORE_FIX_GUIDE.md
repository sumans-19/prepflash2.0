# 🔧 Firestore 400 Error - Quick Fix Guide

## The Problem
You're seeing this error:
```
GET https://firestore.googleapis.com/google.firestore.v1.Firestore/Listen/... 400 (Bad Request)
```

This happens when trying to sign up/login with Google because Firestore is not enabled or properly configured.

---

## ✅ Solution Steps

### Step 1: Enable Firestore Database

1. Go to [Firebase Console](https://console.firebase.google.com)
2. Select your project: **prepflashmain**
3. Click **Firestore Database** in the left sidebar
4. Click **Create database** button
5. Choose **Start in test mode** (for development)
   - Test mode rules allow read/write for 30 days
6. Select a location (choose closest to your users, e.g., `us-central1`)
7. Click **Enable**

Wait 1-2 minutes for Firestore to be provisioned.

---

### Step 2: Set Up Security Rules

After Firestore is enabled:

1. Go to **Firestore Database** → **Rules** tab
2. Replace the default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow authenticated users to read/write their own user document
    match /users/{userId} {
      allow read, write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Allow all authenticated users to read all user documents (for leaderboard, etc.)
    match /users/{userId} {
      allow read: if request.auth != null;
    }
    
    // Study groups
    match /studyGroups/{groupId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        resource.data.creatorId == request.auth.uid;
    }
    
    // Forum posts
    match /forumPosts/{postId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null;
      allow update, delete: if request.auth != null && 
        resource.data.authorId == request.auth.uid;
    }
    
    // Daily challenges
    match /dailyChallenges/{challengeId} {
      allow read: if request.auth != null;
      allow write: if false; // Only admins can create challenges (via console)
    }
  }
}
```

3. Click **Publish**

---

### Step 3: Verify the Fix

1. **Clear browser cache** and refresh the page
2. Try signing in with Google again
3. Check browser console - the 400 error should be gone
4. Check Firestore Database → Data tab - you should see a `users` collection with your user document

---

## 🎯 What Was Fixed in the Code

I've already fixed the code issues:

### 1. Fixed `createUserIfNotExists` function
- Changed from `updateDoc` to `setDoc` (you can't update a non-existent document)
- Added proper `setDoc` import

### 2. Made Profile Creation Non-Blocking
- Wrapped `createUserIfNotExists` calls in try-catch
- Auth won't fail even if Firestore has issues
- Logs errors without breaking login flow

### 3. Updated User Profile Structure
- Changed collection from `profiles` to `users` (matches your other code)
- Added proper fields: `name`, `avatar`, `points`, `streak`, `solved`, etc.
- Uses `serverTimestamp()` for consistent timestamps

---

## 🧪 Testing After Fix

### Test Google Login:
```
1. Go to http://localhost:8080/auth
2. Click "Continue with Google"
3. Select your Google account
4. Should redirect to /dashboard
5. Check Firestore console - you should see:
   - Collection: users
   - Document ID: your Firebase UID
   - Fields: email, name, avatar, points, etc.
```

### Test GitHub Login:
```
(Make sure GitHub OAuth is set up first - see FIREBASE_SETUP_GUIDE.md)
1. Go to http://localhost:8080/auth
2. Click "Continue with GitHub"
3. Authorize the app
4. Should redirect to /dashboard
5. Check Firestore for new user document
```

### Test Email/Password:
```
1. Click "Sign Up" tab
2. Enter name, email, password
3. Click "Create Account"
4. Check email for verification link
5. Click verification link
6. Login with email/password
7. Should redirect to /dashboard
8. Check Firestore for user document
```

---

## 🚨 Common Issues

### Issue: Still getting 400 error
**Solution:** 
- Make sure Firestore is fully enabled (check Firebase Console)
- Clear browser cache completely
- Try in incognito/private window
- Check browser console for more specific error messages

### Issue: "Missing or insufficient permissions"
**Solution:**
- Update Firestore security rules (Step 2 above)
- Make sure rules are published
- Wait 1-2 minutes for rules to propagate

### Issue: User document not created
**Solution:**
- Check browser console for errors
- Verify Firestore security rules allow write to `users/{userId}`
- The app will still work - profile just won't be created

### Issue: "Quota exceeded" error
**Solution:**
- You're on Firebase free plan with limited Firestore reads/writes
- Upgrade to Blaze (pay-as-you-go) plan or optimize queries

---

## 📊 Verify Firestore is Working

After signing in with Google, check:

### In Browser Console:
```javascript
// Should NOT see any 400 errors
// Should see: "Profile creation failed (non-blocking):" if Firestore isn't set up
// Should see nothing if everything works
```

### In Firebase Console:
```
Firestore Database → Data tab
├── users (collection)
    ├── [your-user-id] (document)
        ├── email: "your@email.com"
        ├── name: "Your Name"
        ├── avatar: "..."
        ├── points: 0
        ├── streak: 0
        ├── solved: 0
        ├── createdAt: [timestamp]
        ├── joinedGroups: []
        └── achievements: []
```

---

## ✅ Summary

**What you need to do:**
1. ✅ Enable Firestore Database in Firebase Console
2. ✅ Set up security rules
3. ✅ Test Google login again

**What I already fixed in code:**
- ✅ Changed `updateDoc` to `setDoc` in firestore.ts
- ✅ Made profile creation non-blocking
- ✅ Updated profile structure to match `users` collection
- ✅ Added proper error handling

After enabling Firestore, Google and GitHub login should work perfectly! 🎉

# Firebase Console Setup Guide

## 🔥 Required Configuration in Firebase Console

Your Firebase project credentials are already configured in the code. However, you need to enable authentication providers in the Firebase Console.

### 1. Access Firebase Console
1. Go to [https://console.firebase.google.com](https://console.firebase.google.com)
2. Select your project: **prepflashmain**

---

## 📧 Enable Email/Password Authentication

### Steps:
1. In Firebase Console, click **Authentication** in the left sidebar
2. Click on the **Sign-in method** tab
3. Find **Email/Password** in the list
4. Click on it to expand
5. Toggle **Enable** switch to ON
6. Click **Save**

✅ Email/Password authentication is now enabled!

---

## 🔵 Enable Google Authentication

### Steps:
1. In Firebase Console → **Authentication** → **Sign-in method**
2. Find **Google** in the list
3. Click on it to expand
4. Toggle **Enable** switch to ON
5. Select a **Project support email** from dropdown (your email)
6. Click **Save**

✅ Google OAuth is now enabled! (No additional configuration needed)

---

## 🐙 Enable GitHub Authentication

GitHub OAuth requires a bit more setup:

### Part 1: Create GitHub OAuth App

1. Go to [GitHub Developer Settings](https://github.com/settings/developers)
2. Click **OAuth Apps** in left sidebar
3. Click **New OAuth App** button
4. Fill in the form:
   - **Application name**: PrepFlash
   - **Homepage URL**: `http://localhost:8080` (for development)
   - **Authorization callback URL**: `https://prepflashmain.firebaseapp.com/__/auth/handler`
5. Click **Register application**
6. **Copy the Client ID** (you'll need this)
7. Click **Generate a new client secret**
8. **Copy the Client Secret** (you'll need this - it's shown only once!)

### Part 2: Configure GitHub in Firebase Console

1. Go back to Firebase Console → **Authentication** → **Sign-in method**
2. Find **GitHub** in the list
3. Click on it to expand
4. Toggle **Enable** switch to ON
5. Paste the **Client ID** from GitHub
6. Paste the **Client Secret** from GitHub
7. **Copy the authorization callback URL** shown in Firebase (should be: `https://prepflashmain.firebaseapp.com/__/auth/handler`)
8. Click **Save**

### Part 3: Update GitHub OAuth App (for production)

When deploying to production:
1. Go back to GitHub OAuth App settings
2. Update **Homepage URL** to your production domain (e.g., `https://prepflash.com`)
3. Update **Authorization callback URL** to remain: `https://prepflashmain.firebaseapp.com/__/auth/handler`

✅ GitHub OAuth is now enabled!

---

## 🎯 Testing Authentication

After enabling all providers, test them:

### Test Email/Password:
1. Go to `http://localhost:8080/auth`
2. Click "Sign Up" tab
3. Enter test credentials
4. Check email for verification link
5. Verify and login

### Test Google:
1. Go to `http://localhost:8080/auth`
2. Click "Continue with Google"
3. Select your Google account
4. Should redirect to Dashboard

### Test GitHub:
1. Go to `http://localhost:8080/auth`
2. Click "Continue with GitHub"
3. Authorize the app
4. Should redirect to Dashboard

---

## 📱 Email Verification Settings (Optional)

To customize the verification email:

1. Firebase Console → **Authentication** → **Templates**
2. Click **Email address verification**
3. Customize the email template with your branding
4. Click **Save**

You can customize:
- From name
- Reply-to email
- Email subject
- Email body content

---

## 🌐 Production Deployment Configuration

When deploying to production (Vercel, Netlify, etc.):

### Update Authorized Domains:
1. Firebase Console → **Authentication** → **Settings**
2. Scroll to **Authorized domains**
3. Click **Add domain**
4. Add your production domain (e.g., `prepflash.vercel.app`)
5. Click **Add**

### Update OAuth Redirect URLs:
For Google: Automatic, nothing needed
For GitHub: Update Homepage URL in GitHub OAuth App settings

---

## 🔐 Security Rules (Important!)

### Firestore Security Rules:
Make sure you have proper security rules for the `profiles` collection:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Profiles collection
    match /profiles/{userId} {
      // Users can read their own profile
      allow read: if request.auth != null && request.auth.uid == userId;
      
      // Users can create/update their own profile
      allow write: if request.auth != null && request.auth.uid == userId;
    }
    
    // Add rules for other collections as needed
  }
}
```

To set these rules:
1. Firebase Console → **Firestore Database** → **Rules** tab
2. Paste the rules above
3. Click **Publish**

---

## ✅ Verification Checklist

Before going live, make sure:
- [ ] Email/Password provider enabled
- [ ] Google provider enabled
- [ ] GitHub OAuth app created and configured
- [ ] GitHub provider enabled in Firebase
- [ ] Firestore security rules configured
- [ ] Production domain added to authorized domains
- [ ] Email templates customized (optional)
- [ ] Test all login methods work

---

## 🆘 Troubleshooting

### "This domain is not authorized"
- Add the domain in Firebase Console → Authentication → Settings → Authorized domains

### "Invalid OAuth redirect_uri"
- Check the GitHub OAuth app's Authorization callback URL matches Firebase's URL

### "Email not verified" loop
- Check email spam folder for verification link
- Make sure user clicks the verification link before logging in

### Social login popup blocked
- Allow popups for localhost:8080 in browser settings
- Try incognito/private window

### "Permission denied" in Firestore
- Check Firestore security rules allow authenticated users to read/write profiles

---

## 📞 Need Help?

If you encounter issues:
1. Check browser console for error messages
2. Check Firebase Console → Authentication → Users to see registered users
3. Check Firestore Database → profiles collection to see created profiles
4. Verify all providers are enabled in Sign-in method tab

---

**Your authentication system is ready! Just complete the Firebase Console setup above.** 🚀

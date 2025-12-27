# Google Sign-In Setup Guide for Android

## Current Status
- ✅ SHA-1 Certificate Fingerprint: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
- ❌ Web Client ID: Not configured (needs to be set in `src/services/firebase.ts`)
- ❌ OAuth Client: Not configured in Firebase

## Step-by-Step Setup

### Step 1: Add SHA-1 Certificate to Firebase

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **nanayam-a8f60**
3. Click the gear icon ⚙️ → **Project Settings**
4. Scroll down to **Your apps** section
5. Find your Android app (package: `com.nocturnall.nanayam`)
6. Click **Add fingerprint**
7. Paste your SHA-1: `5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25`
8. Click **Save**

### Step 2: Enable Google Sign-In in Firebase

1. In Firebase Console, go to **Authentication**
2. Click **Get started** (if not already enabled)
3. Go to **Sign-in method** tab
4. Click on **Google**
5. Toggle **Enable**
6. Select your **Support email**
7. Click **Save**

### Step 3: Create OAuth 2.0 Client ID (Web Application)

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: **nanayam-a8f60** (or search for it)
3. Go to **APIs & Services** → **Credentials**
4. Click **+ CREATE CREDENTIALS** → **OAuth client ID**
5. If prompted, configure OAuth consent screen:
   - User Type: **External** (for testing) or **Internal** (for Google Workspace)
   - App name: **Nanayam**
   - User support email: Your email
   - Developer contact: Your email
   - Click **Save and Continue**
   - Scopes: Leave default, click **Save and Continue**
   - Test users: Add your email (for external apps)
   - Click **Save and Continue** → **Back to Dashboard**
6. Back to Credentials:
   - Application type: **Web application**
   - Name: **Nanayam Web Client**
   - Authorized JavaScript origins: Leave empty (not needed for mobile)
   - Authorized redirect URIs: Leave empty (not needed for mobile)
   - Click **Create**
7. **Copy the Client ID** (it looks like: `123456789-abcdefghijklmnop.apps.googleusercontent.com`)

### Step 4: Update Your Code

1. Open `src/services/firebase.ts`
2. Find the line: `const GOOGLE_WEB_CLIENT_ID = 'YOUR_WEB_CLIENT_ID';`
3. Replace `YOUR_WEB_CLIENT_ID` with the Client ID you copied:
   ```typescript
   const GOOGLE_WEB_CLIENT_ID = '123456789-abcdefghijklmnop.apps.googleusercontent.com';
   ```
4. Save the file

### Step 5: Rebuild the App

After making changes, rebuild your Android app:

```bash
# Clean build
cd android
./gradlew clean
cd ..

# Rebuild and run
npm run android
```

## Verification Checklist

- [ ] SHA-1 certificate added to Firebase Console
- [ ] Google Sign-In enabled in Firebase Authentication
- [ ] OAuth 2.0 Client ID (Web) created in Google Cloud Console
- [ ] Web Client ID updated in `src/services/firebase.ts`
- [ ] App rebuilt after configuration changes

## Troubleshooting

### Error: "DEVELOPER_ERROR"
**Cause**: SHA-1 certificate not added or Web Client ID not configured
**Solution**: 
1. Verify SHA-1 is added in Firebase Console
2. Wait 5-10 minutes after adding SHA-1
3. Verify Web Client ID is correct in `firebase.ts`
4. Rebuild the app

### Error: "SIGN_IN_REQUIRED"
**Cause**: User needs to sign in again
**Solution**: This is normal, user should try signing in again

### Error: "NETWORK_ERROR"
**Cause**: No internet connection or Firebase services down
**Solution**: Check internet connection and Firebase status

### Error: "10: " (API not enabled)
**Cause**: Google Sign-In API not enabled
**Solution**:
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. APIs & Services → Library
3. Search for "Google Sign-In API"
4. Click **Enable**

### App crashes on sign-in button
**Cause**: Google Sign-In not properly configured
**Solution**:
1. Check console logs for specific error
2. Verify all steps above are completed
3. Check that `google-services.json` is in `android/app/` directory
4. Verify Google Services plugin is applied in `android/app/build.gradle`

## Testing

1. Run the app: `npm run android`
2. Click "Sign in with Google"
3. Select your Google account
4. Grant permissions
5. You should be redirected to the Dashboard

## Additional Notes

### For Production Release

When building for production, you'll need to:
1. Generate a release keystore
2. Get SHA-1 from release keystore:
   ```bash
   keytool -list -v -keystore your-release-key.keystore -alias your-key-alias
   ```
3. Add production SHA-1 to Firebase Console
4. Update `android/app/build.gradle` with release signing config

### Multiple Environments

If you have debug and release builds:
- Add both SHA-1 certificates to Firebase
- Use the same Web Client ID for both

## Need Help?

If you're still having issues:
1. Check the console logs for specific error messages
2. Verify all configuration steps are completed
3. Ensure you've waited 5-10 minutes after adding SHA-1
4. Try cleaning and rebuilding the project


# Google Drive Setup Guide

## Issue: "Permission denied. Please check Google Drive permissions."

This error occurs when the Google Drive API is not properly configured. Follow these steps to fix it:

## Important: You Don't Need a New OAuth Client

**✅ Use your existing Web Client ID (Web client 1)** - The same OAuth client that you use for Google Sign-In can also be used for Google Drive API. You don't need to create a new one.

**What you need to do:**
1. Enable Google Drive API (Step 1 below)
2. Add Drive scope to OAuth consent screen (Step 2 below)
3. Use the same Web Client ID that's already configured in your app

The app is already configured to use your existing Web Client ID with the Drive scope.

## Step 1: Enable Google Drive API

**This is the most common issue!** The error message will tell you if the API is not enabled.

### Quick Enable Link:
Click this link to enable Google Drive API for your project:
👉 **[Enable Google Drive API](https://console.cloud.google.com/apis/library/drive.googleapis.com)**

Or follow these steps:

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project: **nanayam-a8f60** (or your project name)
   - Your project ID is: `349843237756` (from the error message)
3. Go to **APIs & Services** → **Library**
   - Or use direct link: https://console.cloud.google.com/apis/library/drive.googleapis.com?project=349843237756
4. Search for **"Google Drive API"**
5. Click on **Google Drive API**
6. Click **Enable** button
7. **Wait 2-3 minutes** for the API to be enabled and propagate to all systems

### Verify API is Enabled:
- Go to **APIs & Services** → **Enabled APIs**
- You should see **"Google Drive API"** in the list
- Status should show as **"Enabled"**

## Step 2: Configure OAuth Consent Screen

1. In Google Cloud Console, go to **APIs & Services** → **OAuth consent screen**
   - You can find this in the left sidebar menu
   - Or go directly: https://console.cloud.google.com/apis/credentials/consent

2. If not already configured, complete the setup:
   - **User Type**: External (for public apps) or Internal (for Google Workspace)
   - **App name**: Nanayam
   - **User support email**: Your email
   - **Developer contact**: Your email
   - Click **Save and Continue**

3. **Finding the Scopes Section:**
   - After clicking "Save and Continue" from step 2, you'll see a page with multiple sections
   - Look for the section titled **"Scopes"** (it's usually the second or third section)
   - If you don't see it, you might need to scroll down or click through the setup wizard
   - The Scopes section will show a list of currently configured scopes (if any)

4. **Adding the Drive Scope:**
   - In the **Scopes** section, click the button **"ADD OR REMOVE SCOPES"** (or **"+ ADD OR REMOVE SCOPES"**)
   - A dialog/popup will appear showing available scopes
   - In the search box, type: `drive.file` or `https://www.googleapis.com/auth/drive.file`
   - You should see: **"../auth/drive.file"** in the results
   - Check the checkbox next to it to select it
   - Click **"UPDATE"** or **"ADD TO TABLE"** button at the bottom
   - The scope should now appear in your scopes list
   - Click **"SAVE AND CONTINUE"** to proceed

5. Add test users (if app is in testing mode):
   - On the next page, you'll see **"Test users"** section
   - Click **"+ ADD USERS"**
   - Add your email address
   - Click **"ADD"**
   - Click **"SAVE AND CONTINUE"**

6. Review and submit:
   - Review the summary page
   - Click **"BACK TO DASHBOARD"** or **"SUBMIT"** (if in production)

### Alternative: If OAuth Consent Screen is Already Configured

If you've already set up the OAuth consent screen before:

1. Go to **APIs & Services** → **OAuth consent screen**
2. You'll see your app's current configuration
3. Look for the **"Scopes"** section on the page (it shows your current scopes)
4. Click **"EDIT APP"** button (usually at the top)
5. Navigate through the wizard until you reach the **"Scopes"** step
6. Click **"ADD OR REMOVE SCOPES"**
7. Search for `drive.file` and add it
8. Continue through the wizard and save

**Visual Guide:**
- The OAuth consent screen has multiple tabs/sections: App information → Scopes → Test users → Summary
- The **Scopes** section is typically the 2nd or 3rd step in the wizard
- You'll see a table/list of scopes with an "ADD OR REMOVE SCOPES" button above or below it

## Step 3: Verify Your Web Client ID

**Q: Do I need to create a new OAuth client for Google Drive?**  
**A: NO!** Use your existing **Web client 1** (or whatever you named it).

**How it works:**
- One OAuth client (Web Client ID) can be used for multiple Google APIs
- Your existing Web Client ID is already configured in the app
- The same client works for:
  - ✅ Google Sign-In (Firebase Authentication)
  - ✅ Google Drive API (file uploads)
  - ✅ Any other Google API you enable

**What you need to check:**
1. Your app is using the correct Web Client ID (already configured)
2. The Web Client ID is the same one you see in:
   - Google Cloud Console → Credentials → OAuth 2.0 Client IDs
   - Your `google-services.json` file (client_type: 3)
   - Your `.env` file or `env.config.ts`

**You don't need to:**
- ❌ Create a new OAuth client
- ❌ Change your Web Client ID
- ❌ Modify your app configuration

**You only need to:**
- ✅ Enable Google Drive API (Step 1)
- ✅ Add Drive scope to OAuth consent screen (Step 2)
- ✅ Sign out and sign in again to get the new scope

## Step 4: Verify Scopes in Code

The app is already configured to request Drive scope in `src/services/firebase.ts`:

```typescript
GoogleSignin.configure({
  webClientId: GOOGLE_WEB_CLIENT_ID,
  offlineAccess: true,
  scopes: [
    'https://www.googleapis.com/auth/drive.file',
  ],
});
```

## Step 5: Re-authenticate User

If you signed in **before** adding the Drive scope, you need to:

1. **Sign out** from the app
2. **Sign in again** - this will request the Drive permission
3. Grant permission when prompted

## Step 6: Verify Setup

After completing the above steps:

1. **Rebuild the app**:
   ```bash
   cd android && ./gradlew clean && cd .. && npm run android
   ```

2. **Sign out and sign in again** to get the new Drive scope

3. **Try uploading** a backup file

## Troubleshooting

### Still getting "Permission denied"?

1. **Check API is enabled**:
   - Go to APIs & Services → Enabled APIs
   - Verify "Google Drive API" is listed

2. **Check OAuth consent screen**:
   - Go to APIs & Services → OAuth consent screen
   - Verify `https://www.googleapis.com/auth/drive.file` is in the scopes list

3. **Check app is in production** (if needed):
   - If your app is in testing mode, make sure your email is in the test users list
   - Or publish the app for production use

4. **Wait for propagation**:
   - Changes in Google Cloud Console can take 5-10 minutes to propagate
   - Wait a few minutes after making changes

5. **Clear app data** (Android):
   ```bash
   adb shell pm clear com.nocturnall.nanayam
   ```

6. **Check console logs**:
   - Look for any error messages about scopes or permissions
   - Check if the access token includes the Drive scope

## Required Scopes

The app uses the following scope:
- `https://www.googleapis.com/auth/drive.file` - Allows the app to create and manage files in Google Drive that the app has created or opened

This is a restricted scope that only allows access to files created by the app, which is more secure than full Drive access.

## Additional Resources

- [Google Drive API Documentation](https://developers.google.com/drive/api/v3/about-auth)
- [OAuth 2.0 Scopes for Google APIs](https://developers.google.com/identity/protocols/oauth2/scopes)
- [Google Sign-In Setup Guide](./GOOGLE_SIGNIN_SETUP.md)


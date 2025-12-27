# Enable Firestore Database in Firebase Console

## Quick Setup (5 minutes)

### Step 1: Open Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **nanayam-a8f60**

### Step 2: Create Firestore Database
1. In the left sidebar, click on **Firestore Database**
2. If you see "Get started" or "Create database", click it
3. If you already have a database, skip to Step 3

### Step 3: Choose Database Mode
1. Select **Start in test mode** (for development)
   - ⚠️ **Note**: This allows read/write access for 30 days
   - After 30 days, you'll need to set up security rules
2. Click **Next**

### Step 4: Choose Location
1. Select a **Cloud Firestore location** closest to your users
   - Recommended: **us-central1** (Iowa) or **asia-south1** (Mumbai) for India
2. Click **Enable**

### Step 5: Wait for Database Creation
- The database will be created in 1-2 minutes
- You'll see a success message when it's ready

### Step 6: Set Up Security Rules (Important!)
1. Once the database is created, go to the **Rules** tab
2. Copy the rules from `firestore.rules` file in your project
3. Paste them into the Rules editor
4. Click **Publish**

## Verification

After enabling Firestore, verify it's working:
1. Go to **Firestore Database** → **Data** tab
2. You should see an empty database
3. Try signing in to your app - it should create a user document

## Troubleshooting

### Error: "The service is currently unavailable"
**Possible causes:**
1. Firestore is not enabled - Follow steps above
2. Database is still being created - Wait 2-3 minutes
3. Network connectivity issues - Check your internet
4. Wrong Firebase project - Verify you're using the correct project

### Error: "Permission denied"
**Solution:**
- Check that security rules are published
- Verify rules allow authenticated users to create documents
- Check that user is authenticated before accessing Firestore

### Database Location Issues
- If you selected the wrong location, you'll need to delete and recreate
- Choose a location close to your users for better performance

## Next Steps

After enabling Firestore:
1. ✅ Set up security rules (use `firestore.rules` from your project)
2. ✅ Test user creation by signing in
3. ✅ Monitor usage in Firebase Console
4. ✅ Set up indexes if needed (Firebase will prompt you)

## Important Notes

- **Test Mode**: Allows read/write for 30 days, then requires rules
- **Production Mode**: Requires security rules from the start
- **Billing**: Firestore has a free tier (50K reads, 20K writes, 20K deletes per day)
- **Security**: Always set up proper security rules before going to production


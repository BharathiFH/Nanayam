# Firestore Security Rules Setup Guide

## Overview
This guide will help you set up Firestore security rules for your Nanayam app to ensure users can only access their own data.

## Step-by-Step Instructions

### Step 1: Open Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **nanayam-a8f60**

### Step 2: Navigate to Firestore Rules
1. In the left sidebar, click on **Firestore Database**
2. Click on the **Rules** tab at the top

### Step 3: Copy and Paste the Rules
1. Copy the contents of `firestore.rules` file
2. Paste them into the Firebase Console Rules editor
3. Click **Publish** to save the rules

### Step 4: Test the Rules (Optional)
1. Click on the **Rules Playground** tab
2. Test different scenarios to ensure rules work correctly

## What These Rules Do

### Users Collection
- ✅ Users can only read their own user document
- ✅ Users can create their own user document on first login
- ✅ Users can update their own profile (name, email, photoURL)
- ✅ Users can delete their own account
- ✅ Validates required fields and data types

### Transactions Collection
- ✅ Users can only read transactions where `userId` matches their `uid`
- ✅ Users can only create transactions with their own `userId`
- ✅ Users can only update/delete their own transactions
- ✅ Validates transaction data:
  - `type` must be 'income' or 'expense'
  - `amount` must be a positive number
  - Required fields: type, amount, category, note, date, userId

### Security Features
- 🔒 All operations require authentication
- 🔒 Users cannot access other users' data
- 🔒 Data validation prevents invalid data
- 🔒 Prevents unauthorized modifications

## Testing Your Rules

### Test Case 1: User Accessing Own Data
```
User: authenticated user with uid "user123"
Action: Read transaction with userId "user123"
Expected: ✅ Allowed
```

### Test Case 2: User Accessing Other User's Data
```
User: authenticated user with uid "user123"
Action: Read transaction with userId "user456"
Expected: ❌ Denied
```

### Test Case 3: Unauthenticated Access
```
User: not authenticated
Action: Read any transaction
Expected: ❌ Denied
```

## Important Notes

⚠️ **Before Going to Production:**
1. Test all rules thoroughly in Rules Playground
2. Monitor Firestore usage in Firebase Console
3. Set up Firebase App Check for additional security
4. Enable Cloud Logging to monitor rule violations
5. Consider adding indexes for better query performance

## Indexes Required

Your app queries transactions by `userId` and orders by `date`. You may need to create a composite index:

1. Go to Firestore Database → Indexes
2. Click **Create Index**
3. Collection: `transactions`
4. Fields:
   - `userId` (Ascending)
   - `date` (Descending)
5. Click **Create**

## Troubleshooting

### Error: "Missing or insufficient permissions"
- Check that user is authenticated
- Verify `userId` field matches `request.auth.uid`
- Check that required fields are present

### Error: "The query requires an index"
- Go to Firestore → Indexes
- Click the link to create the required index
- Wait for index to build (usually a few minutes)

## Additional Security Recommendations

1. **Enable Firebase App Check** (recommended for production)
   - Helps protect your backend resources from abuse
   - Go to Firebase Console → App Check

2. **Set up Cloud Functions** (optional)
   - For server-side validation
   - For additional business logic

3. **Monitor Usage**
   - Set up alerts for unusual activity
   - Review Firestore usage regularly

4. **Backup Rules**
   - Keep a copy of your rules in version control
   - Document any custom changes


# Firestore Index Setup Guide

## Problem
When using Firestore queries with both `.where()` and `.orderBy()` on different fields, you need to create a **composite index**.

## Required Index

Your app needs an index for the `transactions` collection with:
- **Collection ID**: `transactions`
- **Fields**:
  - `userId` (Ascending)
  - `date` (Descending)

## Quick Setup (2 methods)

### Method 1: Using the Error Link (Easiest)

1. When you see the error, check the console logs
2. The error message contains a link like:
   ```
   https://console.firebase.google.com/project/nanayam-a8f60/firestore/indexes?create_composite=...
   ```
3. **Copy and open that link in your browser**
4. Click **Create Index**
5. Wait 2-5 minutes for the index to build

### Method 2: Manual Creation

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **nanayam-a8f60**
3. Click **Firestore Database** in the left sidebar
4. Go to the **Indexes** tab
5. Click **Create Index**
6. Configure the index:
   - **Collection ID**: `transactions`
   - **Fields to index**:
     - Field: `userId`
       - Order: **Ascending** ⬆️
     - Click **Add field**
     - Field: `date`
       - Order: **Descending** ⬇️
7. Click **Create**
8. Wait 2-5 minutes for the index to build

## Verify Index Creation

1. Go to Firestore Database → **Indexes** tab
2. Look for an index with:
   - Collection: `transactions`
   - Fields: `userId (Ascending)`, `date (Descending)`
   - Status: Should show **Enabled** (green checkmark)

## What This Index Does

This index allows Firestore to efficiently query:
- All transactions for a specific user (`userId == '...'`)
- Sorted by date in descending order (newest first)

Without this index, Firestore cannot efficiently execute this query.

## Other Queries That May Need Indexes

If you add more queries later, you might need additional indexes:

### Example: Filter by type and date
```javascript
.where('userId', '==', uid)
.where('type', '==', 'income')
.orderBy('date', 'desc')
```
Would need: `userId (Ascending)`, `type (Ascending)`, `date (Descending)`

### Example: Filter by category
```javascript
.where('userId', '==', uid)
.where('category', '==', 'Food')
.orderBy('date', 'desc')
```
Would need: `userId (Ascending)`, `category (Ascending)`, `date (Descending)`

## Troubleshooting

### Index is building but taking too long
- **Normal**: Indexes can take 2-10 minutes to build
- **Large collections**: May take longer (up to 30 minutes)
- **Check status**: Go to Indexes tab to see progress

### Still getting errors after creating index
1. Verify the index is **Enabled** (not building)
2. Check that field names match exactly (case-sensitive)
3. Verify sort order matches (Ascending/Descending)
4. Try refreshing the app

### Can't find the index creation link
- Check browser console for the full error message
- The link is usually in the error message
- If not available, use Method 2 (Manual Creation)

## Important Notes

- ⚠️ **Indexes are required** for queries with multiple fields
- ✅ **Single field queries** don't need indexes (e.g., just `.where('userId', '==', ...)`)
- 📊 **Indexes use storage** but are necessary for performance
- 🔄 **Indexes update automatically** when documents change
- 💰 **Free tier** includes sufficient index capacity for most apps

## After Creating the Index

Once the index is enabled:
1. The error will stop appearing
2. Your transactions list will load properly
3. Transactions will be sorted by date (newest first)


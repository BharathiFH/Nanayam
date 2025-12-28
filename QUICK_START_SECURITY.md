# 🔒 Quick Start: Secure Credentials Setup

## ⚡ Fast Setup (2 minutes)

1. **Create your .env file:**
   ```bash
   cp .env.example .env
   ```

2. **Fill in your credentials in `.env`:**
   - Get `GOOGLE_WEB_CLIENT_ID` from Google Cloud Console
   - Get Firebase values from Firebase Console

3. **Generate config:**
   ```bash
   npm run setup-env
   ```

4. **Download Firebase config:**
   - Go to Firebase Console → Project Settings
   - Download `google-services.json`
   - Place in `android/app/google-services.json`

5. **Done!** Your credentials are now secure and gitignored.

## ✅ What's Protected

All these files are now in `.gitignore`:
- ✅ `.env` - Your environment variables
- ✅ `android/app/google-services.json` - Firebase config
- ✅ `android/keystore.properties` - Keystore passwords
- ✅ `src/config/env.config.ts` - Generated config (contains secrets)

## 🚨 If You See Warnings

If you see: `⚠️ GOOGLE_WEB_CLIENT_ID is not set`

1. Make sure `.env` file exists
2. Run: `npm run setup-env`
3. Check that values in `.env` are correct

## 📚 Full Guide

See `SECURE_CREDENTIALS_GUIDE.md` for detailed instructions.


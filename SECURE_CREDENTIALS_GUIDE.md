# Secure Credentials Management Guide

## 🔒 Security Best Practices

This guide explains how to securely manage credentials and API keys in the Nanayam app.

## 📁 Credential Files Structure

```
Nanayam/
├── .env                    # ⚠️ NEVER COMMIT - Your actual credentials
├── .env.example            # ✅ Safe to commit - Template file
├── android/
│   ├── app/
│   │   ├── google-services.json          # ⚠️ NEVER COMMIT - Firebase config
│   │   └── google-services.json.example  # ✅ Safe to commit - Template
│   └── keystore.properties               # ⚠️ NEVER COMMIT - Keystore passwords
└── src/
    └── config/
        ├── env.ts          # Environment variable loader
        └── firebase.ts     # Firebase config (reads from env.ts)
```

## 🚨 Files That MUST Be Gitignored

The following files contain sensitive information and are already in `.gitignore`:

- ✅ `.env` - Environment variables
- ✅ `.env.local` - Local environment overrides
- ✅ `android/app/google-services.json` - Firebase configuration
- ✅ `android/keystore.properties` - Release keystore passwords
- ✅ `*.keystore` (except debug.keystore) - Keystore files

## 📝 Setup Instructions

### Step 1: Create Your .env File

1. Copy the example file:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and fill in your actual credentials:
   ```bash
   # Get these from Firebase Console > Project Settings
   GOOGLE_WEB_CLIENT_ID=your-actual-client-id.apps.googleusercontent.com
   FIREBASE_PROJECT_ID=your-project-id
   FIREBASE_API_KEY=your-api-key
   FIREBASE_APP_ID=your-app-id
   ```

3. **Verify `.env` is in `.gitignore`** (it should be already)

### Step 2: Configure Firebase

1. Download `google-services.json` from Firebase Console
2. Place it in `android/app/google-services.json`
3. **Verify it's gitignored** (it should be already)

### Step 3: For Production/CI/CD

#### Option A: Environment Variables (Recommended)

Set credentials as environment variables in your CI/CD platform:

**GitHub Actions:**
```yaml
env:
  GOOGLE_WEB_CLIENT_ID: ${{ secrets.GOOGLE_WEB_CLIENT_ID }}
  FIREBASE_API_KEY: ${{ secrets.FIREBASE_API_KEY }}
```

**GitLab CI:**
```yaml
variables:
  GOOGLE_WEB_CLIENT_ID: $GOOGLE_WEB_CLIENT_ID
```

**CircleCI:**
```yaml
environment:
  GOOGLE_WEB_CLIENT_ID: ${GOOGLE_WEB_CLIENT_ID}
```

#### Option B: Secure File Storage

1. Store `google-services.json` in a secure vault (e.g., AWS Secrets Manager, HashiCorp Vault)
2. Download during build process
3. Never commit to repository

## 🔐 Where to Get Credentials

### Google Web Client ID

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Select your project
3. Navigate to **APIs & Services** → **Credentials**
4. Find or create **OAuth 2.0 Client ID** (Web application)
5. Copy the Client ID

### Firebase Configuration

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project
3. Click ⚙️ → **Project Settings**
4. Scroll to **Your apps** section
5. Download `google-services.json` for Android

## 🛡️ Security Checklist

Before committing code, verify:

- [ ] `.env` file is NOT in repository
- [ ] `google-services.json` is NOT in repository
- [ ] `keystore.properties` is NOT in repository
- [ ] No hardcoded API keys in source code
- [ ] All credentials use environment variables
- [ ] `.env.example` exists (without real values)
- [ ] Team members know where to get credentials

## 🔄 Rotating Exposed Credentials

If credentials were accidentally committed:

1. **Immediately rotate the keys:**
   - Google Cloud Console → Credentials → Delete/Regenerate
   - Firebase Console → Project Settings → Regenerate

2. **Remove from Git history:**
   ```bash
   git rm --cached .env
   git rm --cached android/app/google-services.json
   git commit -m "Remove credentials from version control"
   ```

3. **Update `.gitignore`** (already done)

4. **Create new credentials** and update `.env` file

## 📱 For Team Members

When setting up the project:

1. Clone the repository
2. Copy `.env.example` to `.env`
3. Ask team lead for actual credentials (via secure channel)
4. Fill in `.env` with provided values
5. Download `google-services.json` from Firebase Console
6. Place it in `android/app/google-services.json`

**Never share credentials via:**
- ❌ Email
- ❌ Slack/Teams (unless encrypted)
- ❌ Git commits
- ❌ Screenshots

**Use secure methods:**
- ✅ Password manager (1Password, LastPass, Bitwarden)
- ✅ Encrypted file sharing
- ✅ Secure team vault
- ✅ In-person sharing

## 🚀 Build Process

The app reads credentials from:
1. Environment variables (production/CI/CD)
2. `.env` file (local development)
3. `google-services.json` (Firebase - Android only)

For production builds, credentials should be injected at build time via CI/CD secrets.

## ⚠️ Important Notes

- **Never commit credentials** - Always use `.gitignore`
- **Rotate keys immediately** if exposed
- **Use different keys** for development and production
- **Limit key permissions** - Only grant necessary scopes
- **Monitor key usage** - Check for unauthorized access
- **Use environment-specific keys** - Dev, Staging, Production

## 📚 Additional Resources

- [Firebase Security Rules](https://firebase.google.com/docs/rules)
- [Google Cloud IAM Best Practices](https://cloud.google.com/iam/docs/using-iam-securely)
- [OWASP Mobile Security](https://owasp.org/www-project-mobile-security/)

## 🆘 Need Help?

If you accidentally committed credentials:

1. **Don't panic** - But act quickly
2. **Rotate keys immediately**
3. **Remove from Git history**
4. **Notify your team**
5. **Review access logs** for suspicious activity


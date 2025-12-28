# Security Fix: Exposed Google API Key

## Issue
The `google-services.json` file containing sensitive API keys was committed to the repository. This file has been detected by GitHub's secret scanning.

## Immediate Actions Required

### 1. Add to .gitignore ✅
The file has been added to `.gitignore` to prevent future commits.

### 2. Remove from Git History
Since the file is already committed, you need to remove it from Git history:

```bash
# Remove the file from Git tracking (but keep local file)
git rm --cached android/app/google-services.json

# Commit the removal
git commit -m "Remove google-services.json from version control"

# Push the changes
git push
```

**Note:** If the file was committed in previous commits, you may need to use `git filter-branch` or BFG Repo-Cleaner to remove it from history. However, if the repository is public and the keys are already exposed, rotating them is more important.

### 3. Rotate Exposed Keys (CRITICAL)

Since the keys are already exposed, you should:

1. **Go to Google Cloud Console**: https://console.cloud.google.com/
2. **Navigate to APIs & Services > Credentials**
3. **Delete or regenerate the exposed API keys**
4. **Download a new `google-services.json` file**
5. **Replace the local file** with the new one

### 4. Update Team Members

If you're working with a team:
- Share the new `google-services.json` file securely (not via Git)
- Use a secure method like:
  - Encrypted file sharing
  - Password manager
  - Secure team communication channel
- Each team member should place it in `android/app/google-services.json`

### 5. For CI/CD

If you use CI/CD pipelines:
- Store `google-services.json` as a secret/environment variable
- Generate it during the build process
- Never commit it to the repository

## Prevention

1. ✅ `google-services.json` is now in `.gitignore`
2. ✅ `google-services.json.example` template created for reference
3. Always review files before committing sensitive data
4. Use GitHub's secret scanning (already enabled)
5. Consider using environment variables for sensitive configs

## File Location

- **Actual file** (not in Git): `android/app/google-services.json`
- **Template file** (in Git): `android/app/google-services.json.example`

## Next Steps

1. Rotate the exposed API keys immediately
2. Remove the file from Git history
3. Download new `google-services.json` from Firebase Console
4. Place it in `android/app/google-services.json` (it's now ignored by Git)
5. Test the app to ensure everything works with the new keys


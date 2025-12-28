# Building Release APK

## Option 1: Quick Build (Using Debug Keystore - For Testing Only)

This will create a release APK signed with the debug keystore. **Do not use this for production/Play Store.**

```bash
cd android
./gradlew assembleRelease
```

The APK will be located at:
```
android/app/build/outputs/apk/release/app-release.apk
```

## Option 2: Production Build (Using Release Keystore)

### Step 1: Generate a Release Keystore

Run this command in the `android/app` directory:

```bash
cd android/app
keytool -genkeypair -v -storetype PKCS12 -keystore my-release-key.keystore -alias my-key-alias -keyalg RSA -keysize 2048 -validity 10000
```

You'll be prompted to enter:
- A password for the keystore
- A password for the key
- Your name, organization, city, state, and country code

**IMPORTANT:** Save these passwords securely! You'll need them for future updates.

### Step 2: Create keystore.properties

Create a file `android/keystore.properties` with the following content:

```properties
MYAPP_RELEASE_STORE_FILE=my-release-key.keystore
MYAPP_RELEASE_KEY_ALIAS=my-key-alias
MYAPP_RELEASE_STORE_PASSWORD=your-store-password
MYAPP_RELEASE_KEY_PASSWORD=your-key-password
```

**IMPORTANT:** 
- Replace the passwords with the ones you set when creating the keystore
- Add `android/keystore.properties` to `.gitignore` to keep it secure
- Never commit this file to version control!

### Step 3: Move Keystore File

Move the keystore file to the `android/app` directory if it's not already there:

```bash
mv my-release-key.keystore android/app/
```

### Step 4: Build Release APK

```bash
cd android
./gradlew assembleRelease
```

The signed release APK will be at:
```
android/app/build/outputs/apk/release/app-release.apk
```

## Option 3: Build AAB (Android App Bundle) for Play Store

For Google Play Store, you should build an AAB instead of APK:

```bash
cd android
./gradlew bundleRelease
```

The AAB will be at:
```
android/app/build/outputs/bundle/release/app-release.aab
```

## Troubleshooting

- If you get "keystore.properties not found" error, make sure the file exists in `android/` directory
- If build fails, try cleaning first: `./gradlew clean`
- Make sure you have Java JDK installed and JAVA_HOME is set


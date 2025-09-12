# Google Sign-In Troubleshooting Guide

## Problem
Google Sign-In works on one PC's emulator but fails on other team members' emulators with configuration errors.

## Root Cause
Each PC generates a unique debug keystore with a different SHA-1 fingerprint. Google/Firebase only allows sign-in from registered SHA-1 fingerprints.

## Your Current Configuration
- **Package Name**: `app.pickfresh.mobiledev`
- **WebClient ID**: `322354396186-nuhpbhihchdn6u4thk708k0vl9rsqep1.apps.googleusercontent.com`
- **Registered SHA-1 Fingerprints** (in Firebase):
  - `1bbe6a51d0058f7463a00a67a9332e1e5d6eb36b` ✅ (Your PC)
  - `f15201f37819199496100d83886afb704a8e05d3`
  - `4f22898fc8fc2e6e59c7d616c30fd32cda5ea251`

## Solution Steps

### Step 1: Get SHA-1 Fingerprint from Failing PC
On the PC where Google Sign-In is failing, run:

```bash
cd android
gradlew signingReport
```

Look for the output under "Variant: devDebug" and copy the **SHA1** value.

### Step 2: Add SHA-1 to Firebase Console
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: **pick-fresh-dev**
3. Go to **Project Settings** ⚙️
4. Scroll down to **Your apps** section
5. Find the Android app: **app.pickfresh.mobiledev**
6. Click **Add fingerprint**
7. Paste the SHA-1 fingerprint from Step 1
8. Also add the **SHA-256** fingerprint (from same gradlew output)
9. Click **Save**

### Step 3: Update google-services.json Files
1. Download the updated `google-services.json` from Firebase Console
2. Replace both files:
   - `android/app/google-services.json`
   - `android/app/src/dev/google-services.json`

### Step 4: Clean Build and Reinstall
```bash
# Clean the build
cd android && gradlew clean

# Uninstall the app from emulator
adb uninstall app.pickfresh.mobiledev

# Rebuild and reinstall
yarn run android:dev
```

## Alternative Solution: Shared Debug Keystore
To avoid this issue in the future, team members can share the same debug keystore:

1. **Copy debug keystore** from working PC:
   - Location: `C:\Users\[username]\.android\debug.keystore`
   - Send to team members

2. **Team members replace their debug keystore**:
   - Backup their current: `C:\Users\[username]\.android\debug.keystore.backup`
   - Replace with shared keystore

3. **All team members will now have the same SHA-1**: `1B:BE:6A:51:D0:05:8F:74:63:A0:0A:67:A9:33:2E:1E:5D:6E:B3:6B`

## Error Codes and Meanings
- **Code 10 / DEVELOPER_ERROR**: SHA-1 fingerprint not registered
- **Code 12500**: Configuration error in Firebase project
- **Code 12501**: Sign-in cancelled or failed
- **Code 7**: Network connectivity issue

## Enhanced Error Logging
The app now includes detailed error logging. When Google Sign-In fails, check the console for:
- Specific error codes
- Configuration details
- Step-by-step troubleshooting instructions

## Verification Steps
1. Run `gradlew signingReport` to get your SHA-1
2. Verify it's listed in Firebase Console
3. Ensure `google-services.json` is up-to-date
4. Clean build and test

## Additional Troubleshooting
- Ensure Google Play Services are installed and updated on emulator
- Check that emulator has internet connectivity
- Verify OAuth consent screen settings in Google Cloud Console
- Make sure test users are added if app is in "Testing" mode

---
*Created: December 2024*
*Project: PickFresh Mobile App*
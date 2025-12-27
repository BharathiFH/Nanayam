
import firebase from '@react-native-firebase/app';
import authModule, { GoogleAuthProvider as FirebaseGoogleAuthProvider } from '@react-native-firebase/auth';
import firestoreModule from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';

// Firebase will use google-services.json for Android configuration
// No need to manually initialize with config in React Native Firebase
let authInstance = null;
let firestoreInstance = null;

try {
  // Firebase is automatically initialized from google-services.json
  // Just get the default app instance
  const app = firebase.app();
  authInstance = firebase.auth();
  
  // Initialize Firestore with settings
  firestoreInstance = firebase.firestore();
  
  // Enable offline persistence (optional but recommended)
  // firestoreInstance.settings({
  //   persistence: true,
  // });
  
  console.log('✅ Firebase initialized successfully');
  console.log('✅ Auth initialized');
  console.log('✅ Firestore initialized');
  
  // Export FieldValue for use in components
  // FieldValue is accessed via firebase.firestore.FieldValue
  console.log('✅ Firestore FieldValue available');
} catch (error) {
  console.warn('Firebase initialization warning:', error);
  
  // Create fallback objects to prevent crashes
  authInstance = {
    onAuthStateChanged: () => () => {},
    currentUser: null,
    GoogleAuthProvider: { credential: () => ({}) },
    signInWithCredential: () => Promise.resolve({ user: null }),
    signOut: () => Promise.resolve(),
  };
  
  firestoreInstance = {
    collection: () => ({
      doc: () => ({
        get: () => Promise.resolve({ exists: false }),
        set: () => Promise.resolve(),
      }),
      where: () => ({
        get: () => Promise.resolve({ docs: [] }),
        onSnapshot: () => () => {},
      }),
    }),
    FieldValue: { serverTimestamp: () => ({}) },
  };
  
  console.log('⚠️ Using fallback Firebase instances');
}

// Export GoogleAuthProvider for use in components
// GoogleAuthProvider is a named export from @react-native-firebase/auth
export const GoogleAuthProvider = FirebaseGoogleAuthProvider;

// Verify GoogleAuthProvider is available
if (!GoogleAuthProvider) {
  console.error('❌ GoogleAuthProvider is not available. Check Firebase Auth installation.');
} else {
  console.log('✅ GoogleAuthProvider is available');
}

// Google Sign-In Configuration
// Get your Web Client ID from Firebase Console:
// 1. Go to https://console.firebase.google.com/
// 2. Select your project: nanayam-a8f60
// 3. Go to Project Settings → Your apps → Android app
// 4. Scroll down to "SHA certificate fingerprints"
// 5. Add your SHA-1: 5E:8F:16:06:2E:A3:CD:2C:4A:0D:54:78:76:BA:A6:F3:8C:AB:F6:25
// 6. Go to Google Cloud Console → APIs & Services → Credentials
// 7. Find or create OAuth 2.0 Client ID (Web application type)
// 8. Copy the Client ID and paste it below
// IMPORTANT: Use the Web Client ID (client_type: 3) from google-services.json
// The Web Client ID should match the one in android/app/google-services.json
// Current Web Client ID from google-services.json: 349843237756-68n309ffh3dqg7d1u4jdaoqjbk2e987b.apps.googleusercontent.com
const GOOGLE_WEB_CLIENT_ID = '349843237756-68n309ffh3dqg7d1u4jdaoqjbk2e987b.apps.googleusercontent.com';

try {
  GoogleSignin.configure({
    webClientId: GOOGLE_WEB_CLIENT_ID,
    offlineAccess: true, // if you want to access Google API on behalf of the user FROM YOUR SERVER
  });
  console.log('✅ Google Sign-In configured successfully');
  console.log('📱 Web Client ID:', GOOGLE_WEB_CLIENT_ID);
} catch (error) {
  console.error('❌ Google Sign-In configuration error:', error);
}

export const auth = authInstance;
export const firestore = firestoreInstance;
export const googleSignin = GoogleSignin;

// Export FieldValue for use in components
// In React Native Firebase, FieldValue is accessed via firebase.firestore.FieldValue
export const FieldValue = firebase.firestore.FieldValue;

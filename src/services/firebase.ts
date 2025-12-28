
import firebase from '@react-native-firebase/app';
import authModule, { GoogleAuthProvider as FirebaseGoogleAuthProvider } from '@react-native-firebase/auth';
import firestoreModule from '@react-native-firebase/firestore';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '../config/firebase';

// Firebase will use google-services.json for Android configuration
// No need to manually initialize with config in React Native Firebase
let authInstance: any = null;
let firestoreInstance: any = null;
let fieldValueInstance: any = null;

try {
  // Firebase is automatically initialized from google-services.json
  // Just get the default app instance
  const app = firebase.app();
  
  // Use the imported auth module directly (it's a function that returns the auth instance)
  authInstance = authModule();
  
  // Use the imported firestore module directly (it's a function that returns the firestore instance)
  firestoreInstance = firestoreModule();
  
  // Get FieldValue from the firestore module (it's a static property on the function)
  // In React Native Firebase, FieldValue is available as a static property on the firestore function
  fieldValueInstance = firestoreModule.FieldValue || firestoreInstance.FieldValue;
  
  // Enable offline persistence (optional but recommended)
  // firestoreInstance.settings({
  //   persistence: true,
  // });
  
  console.log('✅ Firebase initialized successfully');
  console.log('✅ Auth initialized');
  console.log('✅ Firestore initialized');
  console.log('✅ Firestore FieldValue available');
} catch (error) {
  console.log('Firebase initialization warning:', error);
  
  // Create fallback objects to prevent crashes
  const fallbackFieldValue = { serverTimestamp: () => ({}) };
  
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
        update: () => Promise.resolve(),
        delete: () => Promise.resolve(),
      }),
      where: () => ({
        get: () => Promise.resolve({ docs: [] }),
        onSnapshot: () => () => {},
        orderBy: () => ({
          onSnapshot: () => () => {},
        }),
      }),
      add: () => Promise.resolve(),
    }),
    FieldValue: fallbackFieldValue,
  };
  
  fieldValueInstance = fallbackFieldValue;
  
  console.log('⚠️ Using fallback Firebase instances');
}

// Export GoogleAuthProvider for use in components
// GoogleAuthProvider is a named export from @react-native-firebase/auth
export const GoogleAuthProvider = FirebaseGoogleAuthProvider;

// Verify GoogleAuthProvider is available
if (!GoogleAuthProvider) {
  console.log('❌ GoogleAuthProvider is not available. Check Firebase Auth installation.');
} else {
  console.log('✅ GoogleAuthProvider is available');
}

// Google Sign-In Configuration
try {
  if (!GOOGLE_WEB_CLIENT_ID || GOOGLE_WEB_CLIENT_ID.trim() === '') {
    console.error('❌ GOOGLE_WEB_CLIENT_ID is empty. DEVELOPER_ERROR will occur.');
    console.error('📝 To fix: Add GOOGLE_WEB_CLIENT_ID to your .env file');
    console.error('📝 Get it from: Google Cloud Console > APIs & Services > Credentials');
    console.error('📝 Or extract from: android/app/google-services.json (client_type: 3)');
  } else {
    GoogleSignin.configure({
      webClientId: GOOGLE_WEB_CLIENT_ID,
      offlineAccess: true, // if you want to access Google API on behalf of the user FROM YOUR SERVER
      // Note: Drive scope will be requested on-demand when user uses backup feature
      // This provides better UX - only request permissions when needed
    });
    console.log('✅ Google Sign-In configured successfully');
    console.log('📱 Web Client ID:', GOOGLE_WEB_CLIENT_ID.substring(0, 20) + '...');
  }
} catch (error) {
  console.error('❌ Google Sign-In configuration error:', error);
  console.error('📝 This will cause DEVELOPER_ERROR when signing in');
}

// Ensure we always export valid instances (never null)
export const auth = authInstance || {
  onAuthStateChanged: () => () => {},
  currentUser: null,
  signInWithCredential: () => Promise.resolve({ user: null }),
  signOut: () => Promise.resolve(),
};

export const firestore = firestoreInstance || {
  collection: () => ({
    doc: () => ({
      get: () => Promise.resolve({ exists: false }),
      set: () => Promise.resolve(),
      update: () => Promise.resolve(),
      delete: () => Promise.resolve(),
    }),
    where: () => ({
      get: () => Promise.resolve({ docs: [] }),
      onSnapshot: () => () => {},
      orderBy: () => ({
        onSnapshot: () => () => {},
      }),
    }),
    add: () => Promise.resolve(),
  }),
};

export const googleSignin = GoogleSignin;

// Export FieldValue for use in components
// In React Native Firebase, FieldValue is accessed via firebase.firestore.FieldValue
export const FieldValue = fieldValueInstance || {
  serverTimestamp: () => ({}),
};

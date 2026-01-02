import { Platform } from 'react-native';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import { GOOGLE_WEB_CLIENT_ID } from '../config/firebase';

// Platform-specific imports
let firebase: any;
let authModule: any;
let FirebaseGoogleAuthProvider: any;
let firestoreModule: any;

// Import web Firebase SDK for web platform
if (Platform.OS === 'web') {
  // Web Firebase SDK
  const firebaseWeb = require('./firebase.web');
  firebase = { app: () => firebaseWeb.app };
  authModule = () => firebaseWeb.auth;
  FirebaseGoogleAuthProvider = firebaseWeb.GoogleAuthProvider;
  firestoreModule = () => firebaseWeb.firestore;
} else {
  // React Native Firebase
  firebase = require('@react-native-firebase/app').default;
  authModule = require('@react-native-firebase/auth').default;
  FirebaseGoogleAuthProvider = require('@react-native-firebase/auth').GoogleAuthProvider;
  firestoreModule = require('@react-native-firebase/firestore').default;
}

// Firebase will use google-services.json for Android configuration
// No need to manually initialize with config in React Native Firebase
let authInstance: any = null;
let firestoreInstance: any = null;
let fieldValueInstance: any = null;

try {
  if (Platform.OS === 'web') {
    // Web platform - Firebase is already initialized in firebase.web.ts
    // Use require to avoid top-level await issues
    const firebaseWeb = require('./firebase.web');
    authInstance = firebaseWeb.auth;
    firestoreInstance = firebaseWeb.firestore;
    fieldValueInstance = {
      serverTimestamp: firebaseWeb.serverTimestamp,
    };
    
    console.log('✅ Firebase Web SDK initialized successfully');
    console.log('✅ Auth initialized for web');
    console.log('✅ Firestore initialized for web');
    console.log('✅ Firestore FieldValue available for web');
  } else {
    // React Native platform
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
    
    console.log('✅ Firebase React Native initialized successfully');
    console.log('✅ Auth initialized');
    console.log('✅ Firestore initialized');
    console.log('✅ Firestore FieldValue available');
  }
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

// Google Sign-In Configuration (only for React Native, web uses Firebase Auth directly)
if (Platform.OS !== 'web') {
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
      console.log('✅ Google Sign-In configured successfully for React Native');
      console.log('📱 Web Client ID:', GOOGLE_WEB_CLIENT_ID.substring(0, 20) + '...');
    }
  } catch (error) {
    console.error('❌ Google Sign-In configuration error:', error);
    console.error('📝 This will cause DEVELOPER_ERROR when signing in');
  }
} else {
  console.log('✅ Web platform: Google Sign-In handled by Firebase Auth');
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

// GoogleSignin - use web shim on web, native on mobile
let googleSigninInstance;
if (Platform.OS === 'web') {
  // Import web shim
  const webGoogleSignin = require('../utils/GoogleSignin.web');
  googleSigninInstance = webGoogleSignin.default || webGoogleSignin.GoogleSignin;
} else {
  googleSigninInstance = GoogleSignin;
}
export const googleSignin = googleSigninInstance;

// Export FieldValue for use in components
// In React Native Firebase, FieldValue is accessed via firebase.firestore.FieldValue
export const FieldValue = fieldValueInstance || {
  serverTimestamp: () => ({}),
};

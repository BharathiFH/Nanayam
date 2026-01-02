/**
 * Web shim for @react-native-google-signin/google-signin
 * Uses Firebase Auth for web instead of native Google Sign In
 */
import React from 'react';
import { TouchableOpacity, Text, View } from 'react-native';
import { GoogleAuthProvider, signInWithPopup, signOut as firebaseSignOut, getAuth } from 'firebase/auth';
import { getApps, initializeApp } from 'firebase/app';

// Get auth instance directly to avoid circular dependency
// Firebase config matches firebase.web.ts
const firebaseConfig = {
  apiKey: 'AIzaSyA_kyaCqprr0uG6z8ryBqMyy2AcEv3qpsk',
  authDomain: 'nanayam-a8f60.firebaseapp.com',
  projectId: 'nanayam-a8f60',
  storageBucket: 'nanayam-a8f60.firebasestorage.app',
  messagingSenderId: '349843237756',
  appId: '1:349843237756:web:a6a7e8473067122a2dd2f9',
  measurementId: 'G-KLE1NTEQL7',
};

// Initialize app if not already initialized
let app;
const existingApps = getApps();
if (existingApps.length === 0) {
  app = initializeApp(firebaseConfig);
} else {
  app = existingApps[0];
}

// Get auth instance
const auth = getAuth(app);

class GoogleSignin {
  constructor() {
    this.isSignedIn = false;
    this.currentUser = null;
  }

  configure(options = {}) {
    // Configuration is handled by Firebase on web
    console.log('GoogleSignin.configure called (web shim)');
  }

  async hasPlayServices(options = {}) {
    // Play Services are not needed on web
    return true;
  }

  async signIn() {
    try {
      if (!auth) {
        throw new Error('Firebase auth is not initialized');
      }

      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      
      this.isSignedIn = true;
      this.currentUser = {
        user: result.user,
        idToken: await result.user.getIdToken(),
      };
      
      return this.currentUser;
    } catch (error) {
      console.error('Google Sign In error:', error);
      throw error;
    }
  }

  async signOut() {
    try {
      if (auth) {
        await firebaseSignOut(auth);
      }
      this.isSignedIn = false;
      this.currentUser = null;
    } catch (error) {
      console.error('Google Sign Out error:', error);
      throw error;
    }
  }

  async getCurrentUser() {
    if (auth && auth.currentUser) {
      return {
        user: auth.currentUser,
        idToken: await auth.currentUser.getIdToken(),
      };
    }
    return null;
  }

  async getTokens() {
    if (auth && auth.currentUser) {
      const idToken = await auth.currentUser.getIdToken();
      return {
        idToken,
        accessToken: idToken, // On web, we use idToken as accessToken
      };
    }
    throw new Error('No user signed in');
  }

  isSignedIn() {
    return !!auth?.currentUser;
  }

  hasPreviousSignIn() {
    return !!auth?.currentUser;
  }

  async clearCachedAccessToken(token) {
    // No-op on web
    return true;
  }

  async requestAdditionalScopes(scopes) {
    // On web, scopes are handled during sign-in
    console.warn('requestAdditionalScopes not fully supported on web');
    return true;
  }
}

// Error codes
export const statusCodes = {
  SIGN_IN_CANCELLED: 'SIGN_IN_CANCELLED',
  IN_PROGRESS: 'IN_PROGRESS',
  PLAY_SERVICES_NOT_AVAILABLE: 'PLAY_SERVICES_NOT_AVAILABLE',
  SIGN_IN_REQUIRED: 'SIGN_IN_REQUIRED',
};

// Create singleton instance
const googleSignin = new GoogleSignin();

// GoogleSigninButton component for web
// This provides a web-compatible button that matches the native API
const GoogleSigninButtonComponent = ({ onPress, style, disabled, size, color, ...props }) => {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled}
      style={[
        {
          padding: 12,
          backgroundColor: '#4285F4',
          borderRadius: 4,
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'row',
          opacity: disabled ? 0.6 : 1,
          minWidth: 200,
        },
        style,
      ]}
      {...props}
    >
      <View style={{ marginRight: 8 }}>
        <svg width="18" height="18" viewBox="0 0 18 18">
          <path
            fill="#fff"
            d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.874 2.684-6.615z"
          />
          <path
            fill="#34A853"
            d="M9 18c2.43 0 4.467-.806 5.96-2.184l-2.908-2.258c-.806.54-1.837.86-3.052.86-2.35 0-4.34-1.587-5.052-3.72H.957v2.332C2.438 15.983 5.482 18 9 18z"
          />
          <path
            fill="#FBBC05"
            d="M3.948 10.698c-.18-.54-.282-1.117-.282-1.698s.102-1.158.282-1.698V4.97H.957C.348 6.175 0 7.55 0 9s.348 2.825.957 4.03l2.991-2.332z"
          />
          <path
            fill="#EA4335"
            d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0 5.482 0 2.438 2.017.957 4.97L3.948 7.302C4.66 5.167 6.65 3.58 9 3.58z"
          />
        </svg>
      </View>
      <Text style={{ color: 'white', fontSize: 16, fontWeight: '500' }}>
        Sign in with Google
      </Text>
    </TouchableOpacity>
  );
};

// Add Size and Color enums to match native API
GoogleSigninButtonComponent.Size = {
  Standard: 'standard',
  Wide: 'wide',
  Icon: 'icon',
};

GoogleSigninButtonComponent.Color = {
  Dark: 'dark',
  Light: 'light',
};

// Export both default and named export to match the original module
export { googleSignin as GoogleSignin };
export { GoogleSigninButtonComponent as GoogleSigninButton };
export default googleSignin;


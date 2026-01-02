/**
 * Authentication service
 */

import { Platform } from 'react-native';
import {
  auth,
  googleSignin,
  firestore,
  GoogleAuthProvider,
  FieldValue,
} from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import type { User } from '../types';

export const signInWithGoogle = async (): Promise<User> => {
  try {
    let firebaseUser;

    if (Platform.OS === 'web') {
      // Web: Use Firebase Auth directly with popup
      const { signInWithPopup } = require('firebase/auth');
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      firebaseUser = result.user;
    } else {
      // React Native: Use Google Sign-In library
      // Check for Play Services
      if (googleSignin && googleSignin.hasPlayServices) {
        await googleSignin.hasPlayServices({
          showPlayServicesUpdateDialog: true,
        });
      }

      // Sign in with Google
      const signInResult = await googleSignin.signIn();
      const responseData = (signInResult as any)?.data || signInResult;
      const idToken = responseData?.idToken;

      if (!idToken || typeof idToken !== 'string') {
        console.error('❌ Failed to get ID token from Google Sign-In');
        console.error('Response data:', JSON.stringify(responseData, null, 2));
        throw new Error('Failed to get ID token from Google Sign-In');
      }

      if (!GoogleAuthProvider || !GoogleAuthProvider.credential) {
        throw new Error('GoogleAuthProvider is not properly configured');
      }

      // Create Firebase credential
      const googleCredential = GoogleAuthProvider.credential(idToken);
      if (!googleCredential) {
        throw new Error('Failed to create Google credential');
      }

      const signInResult2 = await auth.signInWithCredential(googleCredential);
      firebaseUser = signInResult2?.user;
    }

    if (!firebaseUser || !firebaseUser.uid) {
      throw new Error('Failed to authenticate with Firebase');
    }

    // Create or update user document in Firestore
    try {
      if (firestore && firestore.collection && FieldValue) {
        const userDoc = firestore
          .collection(FIRESTORE_COLLECTIONS.USERS)
          .doc(firebaseUser.uid);
        const doc = await userDoc.get();

        if (!doc.exists) {
          await userDoc.set({
            name: firebaseUser.displayName || null,
            email: firebaseUser.email || null,
            photoURL: firebaseUser.photoURL || null,
            createdAt: FieldValue.serverTimestamp(),
          });

          // Initialize default categories for new user
          try {
            const { initializeDefaultCategories } = await import(
              './categoryService'
            );
            await initializeDefaultCategories();
          } catch (categoryError) {
            console.log(
              'Error initializing categories (non-blocking):',
              categoryError,
            );
          }
        }
      }
    } catch (firestoreError: any) {
      // Firestore errors shouldn't block authentication
      console.log(
        'Firestore error (user is still authenticated):',
        firestoreError,
      );
    }

    return {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || null,
      email: firebaseUser.email || null,
      photoURL: firebaseUser.photoURL || null,
    };
  } catch (error: any) {
    console.error('Sign in error:', error);

    // Provide more detailed error information for DEVELOPER_ERROR
    if (
      error?.code === 'DEVELOPER_ERROR' ||
      error?.message?.includes('DEVELOPER_ERROR')
    ) {
      console.error('🔧 DEVELOPER_ERROR Troubleshooting:');
      console.error('1. Verify GOOGLE_WEB_CLIENT_ID is set in .env file');
      console.error(
        '2. Check that SHA-1 certificate is added to Firebase Console',
      );
      console.error(
        '3. Ensure OAuth consent screen is configured in Google Cloud Console',
      );
      console.error(
        '4. Wait 5-10 minutes after adding SHA-1, then rebuild app',
      );
      console.error(
        '5. Verify Web Client ID matches the one in Google Cloud Console',
      );
      console.error('📚 See GOOGLE_SIGNIN_SETUP.md for detailed instructions');
    }

    throw error instanceof Error
      ? error
      : new Error('Failed to sign in with Google');
  }
};

export const signOut = async (): Promise<void> => {
  try {
    if (auth && auth.signOut) {
      await auth.signOut();
    }
  } catch (error) {
    console.log('Sign out error:', error);
    throw error instanceof Error ? error : new Error('Failed to sign out');
  }
};


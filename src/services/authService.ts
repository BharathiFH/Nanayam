/**
 * Authentication service
 */

import { auth, googleSignin, firestore, GoogleAuthProvider, FieldValue } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import type { User } from '../types';

export const signInWithGoogle = async (): Promise<User> => {
  try {
    // Check for Play Services
    await googleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

    // Sign in with Google
    const signInResult = await googleSignin.signIn();
    const responseData = (signInResult as any)?.data || signInResult;
    const idToken = responseData?.idToken;

    if (!idToken || typeof idToken !== 'string') {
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
    const firebaseUser = signInResult2?.user;

    if (!firebaseUser || !firebaseUser.uid) {
      throw new Error('Failed to authenticate with Firebase');
    }

    // Create or update user document in Firestore
    try {
      if (firestore && firestore.collection && FieldValue) {
        const userDoc = firestore.collection(FIRESTORE_COLLECTIONS.USERS).doc(firebaseUser.uid);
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
            const { initializeDefaultCategories } = await import('./categoryService');
            await initializeDefaultCategories();
          } catch (categoryError) {
            console.log('Error initializing categories (non-blocking):', categoryError);
          }
        }
      }
    } catch (firestoreError: any) {
      // Firestore errors shouldn't block authentication
      console.log('Firestore error (user is still authenticated):', firestoreError);
    }

    return {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || null,
      email: firebaseUser.email || null,
      photoURL: firebaseUser.photoURL || null,
    };
  } catch (error) {
    console.log('Sign in error:', error);
    throw error instanceof Error ? error : new Error('Failed to sign in with Google');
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


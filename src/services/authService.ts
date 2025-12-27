/**
 * Authentication service
 */

import { auth, googleSignin, firestore, GoogleAuthProvider, FieldValue } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import type { User } from '../types';

export const signInWithGoogle = async (): Promise<User> => {
  // Check for Play Services
  await googleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });

  // Sign in with Google
  const signInResult = await googleSignin.signIn();
  const responseData = (signInResult as any)?.data || signInResult;
  const idToken = responseData?.idToken;

  if (!idToken) {
    throw new Error('Failed to get ID token from Google Sign-In');
  }

  if (!GoogleAuthProvider || !GoogleAuthProvider.credential) {
    throw new Error('GoogleAuthProvider is not properly configured');
  }

  // Create Firebase credential
  const googleCredential = GoogleAuthProvider.credential(idToken);
  const { user: firebaseUser } = await auth.signInWithCredential(googleCredential);

  if (!firebaseUser) {
    throw new Error('Failed to authenticate with Firebase');
  }

  // Create or update user document in Firestore
  try {
    const userDoc = firestore.collection(FIRESTORE_COLLECTIONS.USERS).doc(firebaseUser.uid);
    const doc = await userDoc.get();

    if (!doc.exists) {
      await userDoc.set({
        name: firebaseUser.displayName,
        email: firebaseUser.email,
        photoURL: firebaseUser.photoURL,
        createdAt: FieldValue.serverTimestamp(),
      });
    }
  } catch (firestoreError: any) {
    // Firestore errors shouldn't block authentication
    console.warn('Firestore error (user is still authenticated):', firestoreError);
  }

  return {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName,
    email: firebaseUser.email,
    photoURL: firebaseUser.photoURL,
  };
};

export const signOut = async (): Promise<void> => {
  await auth.signOut();
};


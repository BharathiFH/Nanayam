/**
 * Custom hook for authentication
 */

import { useState, useEffect } from 'react';
import { auth } from '../services/firebase';
import type { User } from '../types';

export const useAuth = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let unsubscribe: (() => void) | null = null;
    let isMounted = true;

    try {
      unsubscribe = auth.onAuthStateChanged(
        (firebaseUser: any) => {
          if (!isMounted) return;

          try {
            if (firebaseUser) {
              setUser({
                uid: firebaseUser.uid || '',
                name: firebaseUser.displayName || null,
                email: firebaseUser.email || null,
                photoURL: firebaseUser.photoURL || null,
              });
            } else {
              setUser(null);
            }
          } catch (error) {
            console.log('Error processing auth state:', error);
            setUser(null);
          } finally {
            if (isMounted) {
              setLoading(false);
            }
          }
        },
        (error: any) => {
          if (isMounted) {
            console.log('Auth state change error:', error);
            setUser(null);
            setLoading(false);
          }
        }
      );
    } catch (error) {
      console.log('Error setting up auth listener:', error);
      if (isMounted) {
        setLoading(false);
      }
    }

    return () => {
      isMounted = false;
      if (unsubscribe) {
        try {
          unsubscribe();
        } catch (error) {
          console.log('Error unsubscribing from auth:', error);
        }
      }
    };
  }, []);

  return { user, loading };
};


/**
 * Firebase Web SDK Initialization
 * This file initializes Firebase for web using the Firebase JS SDK
 */

import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import { getAuth, Auth } from 'firebase/auth';
import { getFirestore, Firestore } from 'firebase/firestore';
import { getAnalytics, Analytics } from 'firebase/analytics';
import { 
  collection, 
  doc, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  getDocs, 
  addDoc, 
  setDoc, 
  updateDoc, 
  deleteDoc,
  getDoc,
} from 'firebase/firestore';

// Firebase configuration for web
// Using your web app's Firebase configuration
const firebaseConfig = {
  apiKey: 'AIzaSyA_kyaCqprr0uG6z8ryBqMyy2AcEv3qpsk',
  authDomain: 'nanayam-a8f60.firebaseapp.com',
  projectId: 'nanayam-a8f60',
  storageBucket: 'nanayam-a8f60.firebasestorage.app',
  messagingSenderId: '349843237756',
  appId: '1:349843237756:web:a6a7e8473067122a2dd2f9',
  measurementId: 'G-KLE1NTEQL7',
};

// Initialize Firebase app (only if not already initialized)
let app: FirebaseApp;
const existingApps = getApps();
if (existingApps.length === 0) {
  app = initializeApp(firebaseConfig);
  console.log('✅ Firebase Web SDK initialized');
} else {
  app = existingApps[0];
  console.log('✅ Using existing Firebase app');
}

// Initialize Firebase services
let auth: Auth;
let firestore: Firestore;
let analytics: Analytics | null = null;

try {
  auth = getAuth(app);
  console.log('✅ Firebase Auth initialized for web');
} catch (error) {
  console.error('❌ Firebase Auth initialization error:', error);
  throw error;
}

try {
  const firestoreInstance = getFirestore(app);
  
  // Create a compatibility wrapper to match React Native Firebase API
  // React Native Firebase uses firestore.collection(), but web SDK v9+ uses collection(firestore, path)
  // We'll create a wrapper that provides the RN Firebase API
  
  // Helper to create a query builder that supports chaining
  const createQueryBuilder = (colRef: any) => {
    let currentQuery = colRef;
    
    const builder: any = {
      where: (field: string, operator: any, value: any) => {
        currentQuery = query(currentQuery, where(field, operator, value));
        return builder;
      },
      orderBy: (field: string, direction: 'asc' | 'desc' = 'desc') => {
        currentQuery = query(currentQuery, orderBy(field, direction));
        return builder;
      },
      get: async () => {
        const snapshot = await getDocs(currentQuery);
        return {
          docs: snapshot.docs.map((d: any) => ({
            id: d.id,
            data: () => d.data(),
            exists: () => d.exists(),
          })),
        };
      },
      onSnapshot: (callback: any, errorCallback?: any) => {
        return onSnapshot(currentQuery, callback, errorCallback);
      },
    };
    
    return builder;
  };
  
  firestore = {
    collection: (path: string) => {
      const colRef = collection(firestoreInstance, path);
      return {
        doc: (docPath?: string) => {
          const docRef = docPath ? doc(firestoreInstance, path, docPath) : doc(colRef);
          return {
            get: async () => {
              const snapshot = await getDoc(docRef);
              return {
                exists: () => snapshot.exists(),
                data: () => snapshot.data(),
                id: snapshot.id,
              };
            },
            set: async (data: any) => {
              await setDoc(docRef, data);
            },
            update: async (data: any) => {
              await updateDoc(docRef, data);
            },
            delete: async () => {
              await deleteDoc(docRef);
            },
            onSnapshot: (callback: any, errorCallback?: any) => {
              return onSnapshot(docRef, callback, errorCallback);
            },
          };
        },
        where: (field: string, operator: any, value: any) => {
          return createQueryBuilder(query(colRef, where(field, operator, value)));
        },
        orderBy: (field: string, direction: 'asc' | 'desc' = 'asc') => {
          return createQueryBuilder(query(colRef, orderBy(field, direction)));
        },
        onSnapshot: (callback: any, errorCallback?: any) => {
          return onSnapshot(colRef, callback, errorCallback);
        },
        add: async (data: any) => {
          const docRef = await addDoc(colRef, data);
          return docRef;
        },
      };
    },
  } as any;
  
  console.log('✅ Firestore initialized for web');
} catch (error) {
  console.error('❌ Firestore initialization error:', error);
  throw error;
}

// Analytics only works in browser environment
try {
  if (typeof window !== 'undefined') {
    analytics = getAnalytics(app);
    console.log('✅ Firebase Analytics initialized for web');
  } else {
    console.log('⚠️ Analytics not available (not in browser environment)');
  }
} catch (error) {
  console.warn('⚠️ Analytics initialization warning:', error);
  // Analytics is optional, don't throw
}

// Export FieldValue equivalent for web
import { serverTimestamp, FieldValue as FirestoreFieldValue } from 'firebase/firestore';

export { app, auth, firestore, analytics };
export { serverTimestamp, FirestoreFieldValue as FieldValue };
export { GoogleAuthProvider } from 'firebase/auth';


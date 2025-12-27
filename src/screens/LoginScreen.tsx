
import React, { useState } from 'react';
import { View, Button, Text, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { useTranslation } from 'react-i18next';
import { auth, googleSignin, firestore, GoogleAuthProvider } from '../services/firebase';

const LoginScreen = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const signInWithGoogle = async () => {
    try {
      setLoading(true);
      
      console.log('🔐 Starting Google Sign-In...');
      
      // Check for Play Services (required for Google Sign-In)
      const hasPlayServices = await googleSignin.hasPlayServices({ 
        showPlayServicesUpdateDialog: true 
      });
      console.log('✅ Play Services available:', hasPlayServices);
      
      // Sign in
      console.log('📱 Attempting to sign in...');
      const signInResult = await googleSignin.signIn();
      console.log('signInResult', signInResult);
      
      // Handle response structure: { type: "success", data: { idToken, user, ... } }
      const responseData = (signInResult as any)?.data || signInResult;
      const idToken = responseData?.idToken;
      
      if (!idToken) {
        console.error('❌ No ID token received from Google Sign-In');
        throw new Error('Failed to get ID token from Google Sign-In. Please check your configuration.');
      }

      console.log('✅ Got ID token from Google Sign-In');

      // Verify GoogleAuthProvider is available
      if (!GoogleAuthProvider || !GoogleAuthProvider.credential) {
        console.error('❌ GoogleAuthProvider is not available:', GoogleAuthProvider);
        throw new Error('GoogleAuthProvider is not properly configured. Please check Firebase Auth setup.');
      }

      // Create Firebase credential using GoogleAuthProvider
      console.log('🔑 Creating Firebase credential...');
      const googleCredential = GoogleAuthProvider.credential(idToken);
      console.log('✅ Created Google credential:', googleCredential);
      
      const { user } = await auth.signInWithCredential(googleCredential);
      
      if (!user) {
        throw new Error('Failed to authenticate with Firebase');
      }
      
      console.log('✅ Authenticated with Firebase:', user.email);
      
      // Create or update user document in Firestore
      // Wrap in try-catch to handle Firestore unavailability gracefully
      try {
        console.log('💾 Attempting to save user to Firestore...');
        const userDoc = (firestore as any).collection('users').doc(user.uid);
        const doc = await userDoc.get();

        if (!doc.exists) {
          await userDoc.set({
            name: user.displayName,
            email: user.email,
            photoURL: user.photoURL,
            createdAt: (firestore as any).FieldValue.serverTimestamp(),
          });
          console.log('✅ User document created in Firestore');
        } else {
          console.log('✅ User document already exists');
        }
      } catch (firestoreError: any) {
        // Firestore errors shouldn't block authentication
        console.warn('⚠️ Firestore error (user is still authenticated):', firestoreError);
        
        if (firestoreError?.code === 'firestore/unavailable') {
          console.warn('📋 Firestore is unavailable. Please:');
          console.warn('1. Enable Firestore in Firebase Console');
          console.warn('2. Wait 2-3 minutes for database creation');
          console.warn('3. See FIRESTORE_ENABLE_GUIDE.md for instructions');
          // Don't show alert - user is authenticated, just Firestore is down
        } else {
          // For other Firestore errors, log but don't block
          console.warn('Firestore operation failed, but user authentication succeeded');
        }
      }
    } catch (error: unknown) {
      console.error('Sign in error:', error);
      const errorCode = (error as any)?.code;
      let errorMessage = 'Failed to sign in. Please try again.';
      
      // Handle specific error codes
      if (errorCode === 'SIGN_IN_CANCELLED') {
        // User cancelled, don't show error
        return;
      } else if (errorCode === 'SIGN_IN_REQUIRED') {
        errorMessage = 'Google Sign-In is required. Please try again.';
      } else if (errorCode === 'DEVELOPER_ERROR') {
        errorMessage = 'Google Sign-In configuration error.\n\nPlease verify:\n1. SHA-1 certificate is added to Firebase Console\n2. Wait 5-10 minutes after adding SHA-1\n3. Web Client ID matches google-services.json\n4. OAuth consent screen is configured\n5. Rebuild the app after changes\n\nCheck console logs for details.';
        console.error('❌ DEVELOPER_ERROR details:', {
          error,
          message: error instanceof Error ? error.message : 'Unknown error',
        });
      } else if (errorCode === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error instanceof Error) {
        errorMessage = error.message;
      }
      
      Alert.alert('Sign In Error', errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.appName}>{t('appName')}</Text>
      <Text style={styles.slogan}>{t('slogan')}</Text>
      {loading ? (
        <ActivityIndicator size="large" style={styles.loader} />
      ) : (
        <Button
          title={t('login.signInWithGoogle')}
          onPress={()=>{
            signInWithGoogle()
          }}
          disabled={loading}
        />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#f5f5f5',
  },
  appName: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#333',
  },
  slogan: {
    fontSize: 16,
    color: '#666',
    marginBottom: 40,
    textAlign: 'center',
  },
  loader: {
    marginTop: 20,
    color: 'red',
  },
});

export default LoginScreen;

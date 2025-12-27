/**
 * Login Screen
 */

import React, { useState } from 'react';
import { View, Text, Alert, Image, Dimensions, StyleSheet } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GoogleSigninButton } from '@react-native-google-signin/google-signin';
import { LoadingSpinner } from '../components';
import { signInWithGoogle } from '../services/authService';
import { globalStyles } from '../styles/globalStyles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const LOGO_WIDTH = SCREEN_WIDTH * 0.75;

const LoginScreen: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    if (loading) {
      return; // Prevent multiple simultaneous sign-in attempts
    }

    try {
      setLoading(true);
      await signInWithGoogle();
    } catch (error: unknown) {
      console.log('Sign in error:', error);
      const errorCode = (error as any)?.code;
      let errorMessage = 'Failed to sign in. Please try again.';

      if (errorCode === 'SIGN_IN_CANCELLED') {
        return;
      } else if (errorCode === 'SIGN_IN_REQUIRED') {
        errorMessage = 'Google Sign-In is required. Please try again.';
      } else if (errorCode === 'DEVELOPER_ERROR') {
        errorMessage =
          'Google Sign-In configuration error.\n\nPlease verify:\n1. SHA-1 certificate is added to Firebase Console\n2. Wait 5-10 minutes after adding SHA-1\n3. Web Client ID matches google-services.json\n4. OAuth consent screen is configured\n5. Rebuild the app after changes\n\nCheck console logs for details.';
      } else if (errorCode === 'NETWORK_ERROR') {
        errorMessage = 'Network error. Please check your internet connection.';
      } else if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      }

      try {
        Alert.alert('Sign In Error', errorMessage);
      } catch (alertError) {
        console.log('Error showing alert:', alertError);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[globalStyles.container, globalStyles.centerContainer]}>
      <View style={[globalStyles.logoContainer, { width: LOGO_WIDTH, height: LOGO_WIDTH }]}>
        <Image
          source={require('../assets/nanayam.png')}
          style={globalStyles.logo}
          resizeMode="contain"
        />
      </View>

      <Text style={globalStyles.appName}>Nanayam</Text>
      <Text style={globalStyles.slogan}>{t('slogan')}</Text>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <GoogleSigninButton
          style={globalStyles.googleButton}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Light}
          onPress={handleSignIn}
          disabled={loading}
        />
      )}
    </View>
  );
};

export default LoginScreen;

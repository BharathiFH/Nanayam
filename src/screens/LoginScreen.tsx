/**
 * Login Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert, Image, Dimensions } from 'react-native';
import { useTranslation } from 'react-i18next';
import { GoogleSigninButton } from '@react-native-google-signin/google-signin';
import { LoadingSpinner } from '../components';
import { signInWithGoogle } from '../services/authService';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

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
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image
          source={require('../assets/nanayam.png')}
          style={styles.logo}
          resizeMode="contain"
        />
      </View>

      <Text style={styles.appName}>Nanayam</Text>
      <Text style={styles.slogan}>{t('slogan')}</Text>

      {loading ? (
        <LoadingSpinner />
      ) : (
        <GoogleSigninButton
          style={styles.googleButton}
          size={GoogleSigninButton.Size.Wide}
          color={GoogleSigninButton.Color.Light}
          onPress={handleSignIn}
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
    padding: SPACING.lg,
    backgroundColor: COLORS.background,
  },
  logoContainer: {
    width: LOGO_WIDTH,
    height: LOGO_WIDTH,
    marginBottom: SPACING.xl,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: '100%',
    height: '100%',
  },
  appName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    marginBottom: SPACING.md,
    color: COLORS.primary,
    textTransform: 'capitalize',
  },
  slogan: {
    fontSize: FONT_SIZES.md,
    color: COLORS.primary,
    marginBottom: SPACING.xl * 2,
    textAlign: 'center',
  },
  googleButton: {
    width: 230, 
    height: 48,
    fontSize: FONT_SIZES.md,

  },
});

export default LoginScreen;

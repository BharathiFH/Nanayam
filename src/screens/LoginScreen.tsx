/**
 * Login Screen
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, LoadingSpinner } from '../components';
import { signInWithGoogle } from '../services/authService';
import { COLORS, SPACING, FONT_SIZES } from '../constants';

const LoginScreen: React.FC = () => {
  const { t } = useTranslation();
  const [loading, setLoading] = useState(false);

  const handleSignIn = async () => {
    try {
      setLoading(true);
      await signInWithGoogle();
    } catch (error: unknown) {
      console.error('Sign in error:', error);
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
        <LoadingSpinner />
      ) : (
        <Button
          title={t('login.signInWithGoogle')}
          onPress={handleSignIn}
          disabled={loading}
          style={styles.button}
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
  appName: {
    fontSize: FONT_SIZES.xxl,
    fontWeight: 'bold',
    marginBottom: SPACING.sm,
    color: COLORS.text,
  },
  slogan: {
    fontSize: FONT_SIZES.md,
    color: COLORS.textSecondary,
    marginBottom: SPACING.xl * 2,
    textAlign: 'center',
  },
  button: {
    minWidth: 200,
  },
});

export default LoginScreen;

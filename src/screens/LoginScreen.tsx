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
import { STRINGS } from '../constants';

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
      let errorMessage = t('ALERTS_FAILED_TO_SIGN_IN');

      if (errorCode === 'SIGN_IN_CANCELLED') {
        return;
      } else if (errorCode === 'SIGN_IN_REQUIRED') {
        errorMessage = t('ALERTS_GOOGLE_SIGNIN_REQUIRED');
      } else if (errorCode === 'DEVELOPER_ERROR') {
        errorMessage = t('ALERTS_GOOGLE_SIGNIN_CONFIG_ERROR');
      } else if (errorCode === 'NETWORK_ERROR') {
        errorMessage = t('ALERTS_NETWORK_ERROR');
      } else if (error instanceof Error) {
        errorMessage = error.message || errorMessage;
      }

      try {
        Alert.alert(t('ALERTS_SIGN_IN_ERROR'), errorMessage);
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
      <Text style={globalStyles.slogan}>{t('SLOGAN')}</Text>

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

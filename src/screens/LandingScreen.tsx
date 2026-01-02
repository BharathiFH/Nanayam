/**
 * Landing Screen - Welcome screen with navigation to app
 */

import React from 'react';
import { View, Text, Image, Dimensions, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import { Button } from '../components';
import { globalStyles } from '../styles/globalStyles';
import { COLORS, SPACING, FONT_SIZES } from '../constants';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const LOGO_WIDTH = SCREEN_WIDTH * 0.6;

const LandingScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const handleGetStarted = () => {
    // Navigate to MainTabs which shows TransactionsList
    navigation.navigate('MainTabs', {
      screen: 'Transactions',
      params: {
        screen: 'TransactionsList',
      },
    });
  };

  return (
    <ScrollView
      contentContainerStyle={[
        globalStyles.container,
        {
          justifyContent: 'center',
          alignItems: 'center',
          padding: SPACING.lg,
          minHeight: '100%',
        },
      ]}
    >
      <View style={{ alignItems: 'center', width: '100%' }}>
        {/* Logo */}
        <View
          style={[
            globalStyles.logoContainer,
            {
              width: LOGO_WIDTH,
              height: LOGO_WIDTH,
              marginBottom: SPACING.xl,
            },
          ]}
        >
          <Image
            source={require('../assets/nanayam.png')}
            style={globalStyles.logo}
            resizeMode="contain"
          />
        </View>

        {/* App Name */}
        <Text
          style={[
            globalStyles.appName,
            {
              fontSize: FONT_SIZES.xxl,
              marginBottom: SPACING.sm,
              textAlign: 'center',
            },
          ]}
        >
          Nanayam
        </Text>

        {/* Tagline */}
        <Text
          style={[
            globalStyles.slogan,
            {
              fontSize: FONT_SIZES.md,
              marginBottom: SPACING.xl,
              textAlign: 'center',
              color: COLORS.textSecondary,
            },
          ]}
        >
          {t('SLOGAN') || 'Your Personal Finance Manager'}
        </Text>

        {/* Features */}
        <View style={{ width: '100%', marginBottom: SPACING.xl }}>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: SPACING.md,
            }}
          >
            <Text style={{ fontSize: 24, marginRight: SPACING.md }}>💰</Text>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                color: COLORS.text,
                flex: 1,
              }}
            >
              Track your income and expenses
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: SPACING.md,
            }}
          >
            <Text style={{ fontSize: 24, marginRight: SPACING.md }}>📊</Text>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                color: COLORS.text,
                flex: 1,
              }}
            >
              View detailed statistics
            </Text>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              marginBottom: SPACING.md,
            }}
          >
            <Text style={{ fontSize: 24, marginRight: SPACING.md }}>🔒</Text>
            <Text
              style={{
                fontSize: FONT_SIZES.md,
                color: COLORS.text,
                flex: 1,
              }}
            >
              Secure cloud backup
            </Text>
          </View>
        </View>

        {/* Get Started Button */}
        <Button
          title={t('COMMON_GET_STARTED') || 'Get Started'}
          onPress={handleGetStarted}
          style={{
            width: '100%',
            maxWidth: 300,
            paddingVertical: SPACING.md,
          }}
        />
      </View>
    </ScrollView>
  );
};

export default LandingScreen;


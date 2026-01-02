/**
 * 404 Not Found Screen - Displayed when a route doesn't exist
 */

import React from 'react';
import { View, Text, ScrollView } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useTranslation } from 'react-i18next';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { Button } from '../components';
import { globalStyles } from '../styles/globalStyles';
import { COLORS, SPACING, FONT_SIZES } from '../constants';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const NotFoundScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const handleGoHome = () => {
    // Navigate to MainTabs which shows TransactionsList
    navigation.navigate('MainTabs', {
      screen: 'Transactions',
      params: {
        screen: 'TransactionsList',
      },
    });
  };

  const handleGoBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      handleGoHome();
    }
  };

  return (
    <ScrollView
      contentContainerStyle={[
        globalStyles.container,
        globalStyles.centerContainer,
        {
          padding: SPACING.xl,
          minHeight: '100%',
        },
      ]}
    >
      <View style={{ alignItems: 'center', width: '100%' }}>
        {/* 404 Icon */}
        <Icon
          name="error-outline"
          size={120}
          color={COLORS.error}
          style={{ marginBottom: SPACING.lg }}
        />

        {/* Error Code */}
        <Text
          style={{
            fontSize: FONT_SIZES.xxl * 1.5,
            fontWeight: 'bold',
            color: COLORS.error,
            marginBottom: SPACING.sm,
          }}
        >
          404
        </Text>

        {/* Error Title */}
        <Text
          style={{
            fontSize: FONT_SIZES.xl,
            fontWeight: '600',
            color: COLORS.text,
            marginBottom: SPACING.md,
            textAlign: 'center',
          }}
        >
          {t('ERROR_PAGE_NOT_FOUND') || 'Page Not Found'}
        </Text>

        {/* Error Message */}
        <Text
          style={{
            fontSize: FONT_SIZES.md,
            color: COLORS.textSecondary,
            textAlign: 'center',
            marginBottom: SPACING.xl,
            lineHeight: 24,
          }}
        >
          {t('ERROR_PAGE_NOT_FOUND_MESSAGE') ||
            "Sorry, the page you're looking for doesn't exist."}
        </Text>

        {/* Action Buttons */}
        <View style={{ width: '100%', maxWidth: 300, gap: SPACING.md }}>
          <Button
            title={t('COMMON_GO_HOME') || 'Go to Home'}
            onPress={handleGoHome}
            style={{
              width: '100%',
              paddingVertical: SPACING.md,
            }}
          />
          <Button
            title={t('COMMON_GO_BACK') || 'Go Back'}
            onPress={handleGoBack}
            variant="outline"
            style={{
              width: '100%',
              paddingVertical: SPACING.md,
            }}
          />
        </View>
      </View>
    </ScrollView>
  );
};

export default NotFoundScreen;


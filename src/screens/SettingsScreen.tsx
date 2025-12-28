/**
 * Main Settings Screen - Simplified with navigation to sub-screens
 */

import React from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Image, Share } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../services/authService';
import { globalStyles } from '../styles/globalStyles';
import { STRINGS, COLORS, SPACING, FONT_SIZES } from '../constants';
import { useCurrency } from '../context/CurrencyContext';
import i18next from '../locales/i18n';
import { ENV } from '../config/env';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

interface SettingsOptionProps {
  icon: string;
  title: string;
  subtitle?: string;
  onPress: () => void;
  showChevron?: boolean;
}

const SettingsOption: React.FC<SettingsOptionProps> = ({
  icon,
  title,
  subtitle,
  onPress,
  showChevron = true,
}) => {
  return (
    <TouchableOpacity
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        padding: SPACING.md,
        backgroundColor: COLORS.surface,
        borderRadius: 8,
        marginBottom: SPACING.sm,
      }}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: COLORS.primary + '20',
          justifyContent: 'center',
          alignItems: 'center',
          marginRight: SPACING.md,
        }}
      >
        <Icon name={icon} size={24} color={COLORS.primary} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={[globalStyles.text, { fontWeight: '600' }]}>{title}</Text>
        {subtitle && (
          <Text style={[globalStyles.textSmall, { marginTop: SPACING.xs }]}>{subtitle}</Text>
        )}
      </View>
      {showChevron && (
        <Icon name="chevron-right" size={24} color={COLORS.textSecondary} />
      )}
    </TouchableOpacity>
  );
};

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const { currency } = useCurrency();

  const handleLogout = async () => {
    try {
      Alert.alert(
        t('SETTINGS_LOGOUT'),
        t('ALERTS_ARE_YOU_SURE'),
        [
          {
            text: t('COMMON_CANCEL'),
            style: 'cancel',
          },
          {
            text: t('ALERTS_LOGOUT'),
            style: 'destructive',
            onPress: async () => {
              try {
                await signOut();
              } catch (error) {
                console.log('Logout error:', error);
                const errorMessage = error instanceof Error ? error.message : t('ALERTS_FAILED_TO_SIGN_OUT');
                try {
                  Alert.alert(t('ALERTS_SIGN_IN_ERROR'), errorMessage);
                } catch (alertError) {
                  console.log('Error showing logout error alert:', alertError);
                }
              }
            },
          },
        ]
      );
    } catch (error) {
      console.log('Error showing logout confirmation:', error);
    }
  };

  const getLanguageName = (code: string) => {
    return code === 'en' ? t('LANGUAGES_ENGLISH') : code === 'ta' ? t('LANGUAGES_TAMIL') : code === 'hi' ? t('LANGUAGES_HINDI') : code;
  };

  const handleShareApp = async () => {
    try {
      const apkLink = ENV.APK_DOWNLOAD_LINK;
      
      if (!apkLink || apkLink.trim() === '') {
        Alert.alert(
          t('SHARE_APP_ERROR'),
          t('SHARE_APP_APK_LINK_NOT_CONFIGURED')
        );
        return;
      }

      const shareMessage = `${t('SHARE_APP_MESSAGE')}${apkLink}`;

      const result = await Share.share({
        message: shareMessage,
        title: t('SETTINGS_SHARE_APP'),
      });

      if (result.action === Share.sharedAction) {
        if (result.activityType) {
          // Shared with activity type of result.activityType
          console.log('Shared with activity type:', result.activityType);
        } else {
          // Shared
          console.log('Shared successfully');
        }
      } else if (result.action === Share.dismissedAction) {
        // Dismissed
        console.log('Share dismissed');
      }
    } catch (error) {
      console.log('Error sharing app:', error);
      const errorMessage = error instanceof Error ? error.message : t('SHARE_APP_ERROR');
      Alert.alert(t('SHARE_APP_ERROR'), errorMessage);
    }
  };

  // Get first character of first name for avatar
  const getInitials = (name: string | null | undefined): string => {
    if (!name || typeof name !== 'string' || name.trim() === '') {
      return t('COMMON_USER').charAt(0).toUpperCase();
    }
    const trimmedName = name.trim();
    const firstChar = trimmedName.charAt(0).toUpperCase();
    return firstChar;
  };

  const userName = user?.name || t('COMMON_USER');
  const userInitial = getInitials(user?.name);

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      {/* User Info Section */}
      <View style={globalStyles.userSection}>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: SPACING.md }}>
          {user?.photoURL ? (
            <Image
              source={{ uri: user.photoURL }}
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                marginRight: SPACING.md,
                backgroundColor: COLORS.border,
              }}
              resizeMode="cover"
            />
          ) : (
            <View
              style={{
                width: 64,
                height: 64,
                borderRadius: 32,
                backgroundColor: COLORS.primary,
                justifyContent: 'center',
                alignItems: 'center',
                marginRight: SPACING.md,
              }}
            >
              <Text
                style={{
                  fontSize: FONT_SIZES.xxl,
                  fontWeight: 'bold',
                  color: '#FFFFFF',
                }}
              >
                {userInitial}
              </Text>
            </View>
          )}
          <View style={{ flex: 1 }}>
            <Text style={globalStyles.userName}>{userName}</Text>
            {user?.email && <Text style={globalStyles.userEmail}>{user.email}</Text>}
          </View>
        </View>
      </View>

      {/* Settings Options */}
      <View style={globalStyles.section}>
        <Text style={[globalStyles.sectionTitle, { marginBottom: SPACING.md }]}>
          {t('SETTINGS_TITLE')}
        </Text>

        <SettingsOption
          icon="category"
          title={t('SETTINGS_CATEGORIES')}
          subtitle={t('SETTINGS_MANAGE_TRANSACTION_CATEGORIES')}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('CategorySettings');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
        />

        <SettingsOption
          icon="attach-money"
          title={t('COMMON_CURRENCY')}
          subtitle={`${currency.symbol} ${currency.name} (${currency.code})`}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('CurrencySettings');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
        />

        <SettingsOption
          icon="language"
          title={t('SETTINGS_LANGUAGE')}
          subtitle={getLanguageName(i18next.language || 'en')}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('LanguageSettings');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
        />

        <SettingsOption
          icon="file-download"
          title={t('SETTINGS_EXPORT')}
          subtitle={t('SETTINGS_DOWNLOAD_YOUR_TRANSACTIONS')}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('ExportData');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
        />

        <SettingsOption
          icon="cloud-upload"
          title={t('COMMON_BACKUP')}
          subtitle={t('SETTINGS_UPLOAD_TO_GOOGLE_DRIVE')}
          onPress={() => {
            try {
              if (navigation && navigation.navigate) {
                navigation.navigate('Backup');
              }
            } catch (error) {
              console.log('Navigation error:', error);
            }
          }}
        />

        <SettingsOption
          icon="share"
          title={t('SETTINGS_SHARE_APP')}
          subtitle={t('SETTINGS_SHARE_APP_SUBTITLE')}
          onPress={handleShareApp}
          showChevron={false}
        />
      </View>

      {/* Logout Section */}
      <View style={[globalStyles.section, { marginTop: SPACING.lg }]}>
        <SettingsOption
          icon="logout"
          title={t('SETTINGS_LOGOUT')}
          subtitle={t('SETTINGS_SIGN_OUT_OF_ACCOUNT')}
          onPress={handleLogout}
          showChevron={false}
        />
      </View>
    </ScrollView>
  );
};

export default SettingsScreen;

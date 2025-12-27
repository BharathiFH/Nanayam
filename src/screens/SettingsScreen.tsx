/**
 * Settings Screen
 */

import React from 'react';
import { View, Text, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../services/authService';
import { exportTransactions } from '../services/exportService';
import i18next, { languageResources } from '../locales/i18n';
import { SUPPORTED_LANGUAGES, EXPORT_FORMATS, STRINGS, CURRENCIES } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { useCurrency } from '../context/CurrencyContext';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();
  const { currency, setCurrency } = useCurrency();

  const changeLanguage = (lng: string) => {
    try {
      if (!lng || typeof lng !== 'string') {
        console.log('Invalid language code');
        return;
      }

      i18next.changeLanguage(lng);
      const languageName = lng === 'en' ? STRINGS.LANGUAGE_ENGLISH : lng === 'ta' ? STRINGS.LANGUAGE_TAMIL : lng === 'hi' ? STRINGS.LANGUAGE_HINDI : lng;
      try {
        Alert.alert(STRINGS.LANGUAGE_CHANGED, STRINGS.LANGUAGE_CHANGED_MESSAGE(languageName));
      } catch (alertError) {
        console.log('Error showing language change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing language:', error);
    }
  };

  const changeCurrency = async (currencyCode: keyof typeof CURRENCIES) => {
    try {
      await setCurrency(currencyCode);
      const currencyName = CURRENCIES[currencyCode].name;
      const currencySymbol = CURRENCIES[currencyCode].symbol;
      try {
        Alert.alert(STRINGS.CURRENCY_CHANGED, STRINGS.CURRENCY_CHANGED_MESSAGE(currencyName, currencySymbol));
      } catch (alertError) {
        console.log('Error showing currency change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing currency:', error);
      try {
        Alert.alert(STRINGS.SIGN_IN_ERROR, STRINGS.FAILED_TO_CHANGE_CURRENCY);
      } catch (alertError) {
        console.log('Error showing currency error alert:', alertError);
      }
    }
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      if (!format || !['xlsx', 'csv'].includes(format)) {
        throw new Error('Invalid export format');
      }

      const path = await exportTransactions(format);
      if (!path || typeof path !== 'string') {
        throw new Error('Invalid file path returned');
      }

      try {
        Alert.alert(STRINGS.EXPORT_SUCCESSFUL, STRINGS.EXPORT_SUCCESS_MESSAGE(path));
      } catch (alertError) {
        console.log('Error showing export success alert:', alertError);
      }
    } catch (error: unknown) {
      console.log('Export error:', error);
      const errorMessage = error instanceof Error ? error.message : STRINGS.AN_ERROR_OCCURRED_DURING_EXPORT;
      try {
        Alert.alert(STRINGS.EXPORT_FAILED, errorMessage);
      } catch (alertError) {
        console.log('Error showing export error alert:', alertError);
      }
    }
  };

  const handleBackupToDrive = async () => {
    try {
      // Export to Excel first
      const path = await exportTransactions('xlsx');
      if (!path || typeof path !== 'string') {
        throw new Error('Invalid file path returned');
      }

      // In a full implementation, you would upload this file to Google Drive
      // For now, we'll show a message that the feature is coming soon
      try {
        Alert.alert(
          STRINGS.BACKUP_TO_GOOGLE_DRIVE,
          STRINGS.BACKUP_SUCCESS_MESSAGE,
          [{ text: STRINGS.OK }]
        );
      } catch (alertError) {
        console.log('Error showing backup alert:', alertError);
      }
    } catch (error: unknown) {
      console.log('Backup error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during backup.';
      try {
        Alert.alert('Backup Failed', errorMessage);
      } catch (alertError) {
        console.log('Error showing backup error alert:', alertError);
      }
    }
  };

  const handleLogout = async () => {
    try {
      Alert.alert(
        t('settings.logout') || STRINGS.LOGOUT,
        STRINGS.ARE_YOU_SURE,
        [
          {
            text: STRINGS.CANCEL,
            style: 'cancel',
          },
          {
            text: STRINGS.LOGOUT,
            style: 'destructive',
            onPress: async () => {
              try {
                await signOut();
              } catch (error) {
                console.log('Logout error:', error);
                const errorMessage = error instanceof Error ? error.message : STRINGS.FAILED_TO_SIGN_OUT;
                try {
                  Alert.alert(STRINGS.SIGN_IN_ERROR, errorMessage);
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

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <View style={globalStyles.userSection}>
        <Text style={globalStyles.userName}>{user?.name || STRINGS.USER}</Text>
        {user?.email && <Text style={globalStyles.userEmail}>{user.email}</Text>}
      </View>

      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>{STRINGS.CURRENCY}</Text>
        {Object.entries(CURRENCIES).map(([code, curr]) => (
          <Button
            key={code}
            title={`${curr.symbol} ${curr.name} (${curr.code})${currency.code === code ? ' ✓' : ''}`}
            onPress={() => changeCurrency(code as keyof typeof CURRENCIES)}
            variant={currency.code === code ? 'primary' : 'outline'}
            style={globalStyles.buttonMargin}
          />
        ))}
      </View>

      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>{t('settings.language')}</Text>
        <Button
          title={`${t('settings.language')}: ${STRINGS.LANGUAGE_ENGLISH}`}
          onPress={() => changeLanguage(SUPPORTED_LANGUAGES.EN)}
          variant="outline"
          style={globalStyles.buttonMargin}
        />
        <Button
          title={`${t('settings.language')}: ${STRINGS.LANGUAGE_TAMIL}`}
          onPress={() => changeLanguage(SUPPORTED_LANGUAGES.TA)}
          variant="outline"
          style={globalStyles.buttonMargin}
        />
        <Button
          title={`${t('settings.language')}: ${STRINGS.LANGUAGE_HINDI}`}
          onPress={() => changeLanguage(SUPPORTED_LANGUAGES.HI)}
          variant="outline"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>{t('settings.export')}</Text>
        <Button
          title={t('settings.exportToExcel')}
          onPress={() => handleExport(EXPORT_FORMATS.XLSX)}
          variant="secondary"
          style={globalStyles.buttonMargin}
        />
        <Button
          title={t('settings.exportToCsv')}
          onPress={() => handleExport(EXPORT_FORMATS.CSV)}
          variant="secondary"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={globalStyles.section}>
        <Text style={globalStyles.sectionTitle}>{STRINGS.BACKUP}</Text>
        <Button
          title={t('settings.uploadToGoogleDrive')}
          onPress={handleBackupToDrive}
          variant="secondary"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={globalStyles.section}>
        <Button
          title={t('settings.logout')}
          onPress={handleLogout}
          variant="danger"
          style={globalStyles.buttonMargin}
        />
      </View>
    </ScrollView>
  );
};

export default SettingsScreen;

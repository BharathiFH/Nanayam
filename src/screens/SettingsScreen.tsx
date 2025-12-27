/**
 * Settings Screen
 */

import React from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components';
import { useAuth } from '../hooks/useAuth';
import { signOut } from '../services/authService';
import { exportTransactions } from '../services/exportService';
import i18next, { languageResources } from '../locales/i18n';
import { COLORS, SPACING, FONT_SIZES, SUPPORTED_LANGUAGES, EXPORT_FORMATS } from '../constants';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();
  const { user } = useAuth();

  const changeLanguage = (lng: string) => {
    try {
      if (!lng || typeof lng !== 'string') {
        console.log('Invalid language code');
        return;
      }

      i18next.changeLanguage(lng);
      const languageName = lng === 'en' ? 'English' : lng === 'ta' ? 'Tamil' : lng === 'hi' ? 'Hindi' : lng;
      try {
        Alert.alert('Language Changed', `Language has been changed to ${languageName}`);
      } catch (alertError) {
        console.log('Error showing language change alert:', alertError);
      }
    } catch (error) {
      console.log('Error changing language:', error);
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
        Alert.alert('Export Successful', `File saved to ${path}`);
      } catch (alertError) {
        console.log('Error showing export success alert:', alertError);
      }
    } catch (error: unknown) {
      console.log('Export error:', error);
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during export.';
      try {
        Alert.alert('Export Failed', errorMessage);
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
          'Backup to Google Drive',
          'File exported successfully. Google Drive upload feature will be available soon.',
          [{ text: 'OK' }]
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
        t('settings.logout') || 'Logout',
        'Are you sure you want to logout?',
        [
          {
            text: 'Cancel',
            style: 'cancel',
          },
          {
            text: 'Logout',
            style: 'destructive',
            onPress: async () => {
              try {
                await signOut();
              } catch (error) {
                console.log('Logout error:', error);
                const errorMessage = error instanceof Error ? error.message : 'Failed to sign out';
                try {
                  Alert.alert('Error', errorMessage);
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
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.userSection}>
        <Text style={styles.userName}>{user?.name || 'User'}</Text>
        {user?.email && <Text style={styles.userEmail}>{user.email}</Text>}
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.language')}</Text>
        <Button
          title={`${t('settings.language')}: English`}
          onPress={() => changeLanguage(SUPPORTED_LANGUAGES.EN)}
          variant="outline"
          style={styles.button}
        />
        <Button
          title={`${t('settings.language')}: Tamil`}
          onPress={() => changeLanguage(SUPPORTED_LANGUAGES.TA)}
          variant="outline"
          style={styles.button}
        />
        <Button
          title={`${t('settings.language')}: Hindi`}
          onPress={() => changeLanguage(SUPPORTED_LANGUAGES.HI)}
          variant="outline"
          style={styles.button}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{t('settings.export')}</Text>
        <Button
          title={t('settings.exportToExcel')}
          onPress={() => handleExport(EXPORT_FORMATS.XLSX)}
          variant="secondary"
          style={styles.button}
        />
        <Button
          title={t('settings.exportToCsv')}
          onPress={() => handleExport(EXPORT_FORMATS.CSV)}
          variant="secondary"
          style={styles.button}
        />
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>Backup</Text>
        <Button
          title={t('settings.uploadToGoogleDrive')}
          onPress={handleBackupToDrive}
          variant="secondary"
          style={styles.button}
        />
      </View>

      <View style={styles.section}>
        <Button
          title={t('settings.logout')}
          onPress={handleLogout}
          variant="danger"
          style={styles.button}
        />
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SPACING.md,
  },
  userSection: {
    backgroundColor: COLORS.surface,
    padding: SPACING.lg,
    borderRadius: 8,
    marginBottom: SPACING.xl,
    alignItems: 'center',
  },
  userName: {
    fontSize: FONT_SIZES.xl,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SPACING.xs,
  },
  userEmail: {
    fontSize: FONT_SIZES.sm,
    color: COLORS.textSecondary,
  },
  section: {
    marginBottom: SPACING.xl,
  },
  sectionTitle: {
    fontSize: FONT_SIZES.lg,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SPACING.md,
  },
  button: {
    marginBottom: SPACING.md,
  },
});

export default SettingsScreen;

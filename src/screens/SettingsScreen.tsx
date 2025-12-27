/**
 * Settings Screen
 */

import React from 'react';
import { View, Text, StyleSheet, Alert, ScrollView } from 'react-native';
import { useTranslation } from 'react-i18next';
import { useNavigation } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button } from '../components';
import { signOut } from '../services/authService';
import { exportTransactions } from '../services/exportService';
import i18next, { languageResources } from '../locales/i18n';
import { COLORS, SPACING, FONT_SIZES, SUPPORTED_LANGUAGES, EXPORT_FORMATS } from '../constants';
import type { RootStackParamList } from '../types';

type NavigationProp = NativeStackNavigationProp<RootStackParamList>;

const SettingsScreen: React.FC = () => {
  const { t } = useTranslation();
  const navigation = useNavigation<NavigationProp>();

  const changeLanguage = (lng: string) => {
    i18next.changeLanguage(lng);
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      const path = await exportTransactions(format);
      Alert.alert('Export Successful', `File saved to ${path}`);
    } catch (error: unknown) {
      const errorMessage = error instanceof Error ? error.message : 'An error occurred during export.';
      Alert.alert('Export Failed', errorMessage);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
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

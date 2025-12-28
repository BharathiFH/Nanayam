/**
 * Backup Screen
 */

import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../components';
import { STRINGS, SPACING } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { exportTransactions } from '../services/exportService';

const BackupScreen: React.FC = () => {
  const { t } = useTranslation();

  const handleBackupToDrive = async () => {
    try {
      // Export to Excel first
      const path = await exportTransactions('xlsx');
      if (!path || typeof path !== 'string') {
        throw new Error(t('ALERTS_INVALID_FILE_PATH'));
      }

      // In a full implementation, you would upload this file to Google Drive
      // For now, we'll show a message that the feature is coming soon
      try {
        Alert.alert(
          t('ALERTS_BACKUP_TO_GOOGLE_DRIVE'),
          t('ALERTS_BACKUP_SUCCESS_MESSAGE'),
          [{ text: t('COMMON_OK') }]
        );
      } catch (alertError) {
        console.log('Error showing backup alert:', alertError);
      }
    } catch (error: unknown) {
      console.log('Backup error:', error);
      const errorMessage = error instanceof Error ? error.message : t('ALERTS_AN_ERROR_OCCURRED_DURING_EXPORT');
      try {
        Alert.alert(t('ALERTS_BACKUP_FAILED'), errorMessage);
      } catch (alertError) {
        console.log('Error showing backup error alert:', alertError);
      }
    }
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {t('COMMON_BACKUP')}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        {t('BACKUP_DESCRIPTION')}
      </Text>

      <View style={globalStyles.section}>
        <Button
          title={t('SETTINGS_UPLOAD_TO_GOOGLE_DRIVE')}
          onPress={handleBackupToDrive}
          variant="primary"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={[globalStyles.section, { marginTop: SPACING.xl }]}>
        <Text style={[globalStyles.textSmall, { color: '#666666', marginBottom: SPACING.sm }]}>
          {t('BACKUP_NOTE_1')}
        </Text>
        <Text style={[globalStyles.textSmall, { color: '#666666' }]}>
          {t('BACKUP_NOTE_2')}
        </Text>
      </View>
    </ScrollView>
  );
};

export default BackupScreen;


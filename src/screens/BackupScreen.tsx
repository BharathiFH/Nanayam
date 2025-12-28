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
        throw new Error(STRINGS.INVALID_FILE_PATH);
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
      const errorMessage = error instanceof Error ? error.message : STRINGS.AN_ERROR_OCCURRED_DURING_EXPORT;
      try {
        Alert.alert(STRINGS.BACKUP_FAILED, errorMessage);
      } catch (alertError) {
        console.log('Error showing backup error alert:', alertError);
      }
    }
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {STRINGS.BACKUP}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        Backup your transaction data to Google Drive to keep it safe and accessible across devices.
      </Text>

      <View style={globalStyles.section}>
        <Button
          title={t('SETTINGS_UPLOAD_TO_GOOGLE_DRIVE') || 'Backup to Google Drive'}
          onPress={handleBackupToDrive}
          variant="primary"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={[globalStyles.section, { marginTop: SPACING.xl }]}>
        <Text style={[globalStyles.textSmall, { color: '#666666', marginBottom: SPACING.sm }]}>
          Note: This feature will export your data and prepare it for upload to Google Drive. Full Google Drive integration is coming soon.
        </Text>
        <Text style={[globalStyles.textSmall, { color: '#666666' }]}>
          For now, the file will be exported to your device. You can manually upload it to Google Drive if needed.
        </Text>
      </View>
    </ScrollView>
  );
};

export default BackupScreen;


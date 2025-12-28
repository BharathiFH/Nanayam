/**
 * Backup Screen
 */

import React, { useState } from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button, LoadingSpinner } from '../components';
import { STRINGS, SPACING } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { exportTransactions } from '../services/exportService';
import { uploadFileToGoogleDrive, requestDrivePermissions } from '../services/googleDriveService';

const BackupScreen: React.FC = () => {
  const { t } = useTranslation();
  const [isUploading, setIsUploading] = useState(false);

  const handleBackupToDrive = async () => {
    try {
      setIsUploading(true);
      
      // Step 1: Request Google Drive permissions (if not already granted)
      try {
        await requestDrivePermissions();
      } catch (permError) {
        if (permError instanceof Error && permError.message === 'REAUTH_REQUIRED') {
          // User needs to sign in again with Drive scope
          Alert.alert(
            t('ALERTS_DRIVE_PERMISSION_REQUIRED'),
            t('ALERTS_DRIVE_PERMISSION_REQUIRED_MESSAGE'),
            [
              { text: t('COMMON_CANCEL'), style: 'cancel' },
              {
                text: t('ALERTS_SIGN_IN_AGAIN'),
                onPress: async () => {
                  try {
                    // Sign out and sign in again with Drive scope
                    const { signOut } = await import('../services/authService');
                    await signOut();
                    // User will need to sign in again from login screen
                    Alert.alert(
                      t('ALERTS_SIGNED_OUT'),
                      t('ALERTS_PLEASE_SIGN_IN_AGAIN_FOR_DRIVE')
                    );
                  } catch (signOutError) {
                    console.error('Sign out error:', signOutError);
                  }
                },
              },
            ]
          );
          return;
        } else if (permError instanceof Error && permError.message.includes('sign in first')) {
          Alert.alert(
            t('ALERTS_SIGN_IN_REQUIRED'),
            permError.message
          );
          return;
        } else {
          // Other permission errors - show and continue (might already have permission)
          console.log('Permission request note:', permError);
        }
      }
      
      // Step 2: Export to Excel
      const path = await exportTransactions('xlsx');
      if (!path || typeof path !== 'string') {
        throw new Error(t('ALERTS_INVALID_FILE_PATH'));
      }

      // Generate filename with timestamp
      const timestamp = new Date().toISOString().replace(/[:.]/g, '-').split('T')[0];
      const fileName = `nanayam-backup-${timestamp}.xlsx`;

      // Step 3: Upload to Google Drive
      try {
        await uploadFileToGoogleDrive({
          filePath: path,
          fileName: fileName,
          mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        });

        Alert.alert(
          t('ALERTS_BACKUP_TO_GOOGLE_DRIVE'),
          t('ALERTS_BACKUP_SUCCESS_MESSAGE'),
          [{ text: t('COMMON_OK') }]
        );
      } catch (uploadError) {
        console.error('Google Drive upload error:', uploadError);
        let uploadErrorMessage: string;
        
        if (uploadError instanceof Error) {
          const errorMsg = uploadError.message;
          // Handle special error cases
          if (errorMsg.includes('DRIVE_API_NOT_ENABLED')) {
            uploadErrorMessage = errorMsg.replace('DRIVE_API_NOT_ENABLED: ', '');
          } else if (errorMsg.includes('REAUTH_REQUIRED')) {
            uploadErrorMessage = t('ALERTS_DRIVE_REAUTH_REQUIRED');
          } else if (errorMsg.includes('DRIVE_PERMISSION_DENIED')) {
            uploadErrorMessage = t('ALERTS_DRIVE_PERMISSION_DENIED');
          } else if (errorMsg.includes('Permission denied')) {
            uploadErrorMessage = t('ALERTS_DRIVE_PERMISSION_DENIED');
          } else {
            uploadErrorMessage = errorMsg;
          }
        } else {
          uploadErrorMessage = t('ALERTS_BACKUP_UPLOAD_FAILED');
        }
        
        throw new Error(uploadErrorMessage);
      }
    } catch (error: unknown) {
      console.log('Backup error:', error);
      const errorMessage = error instanceof Error ? error.message : t('ALERTS_AN_ERROR_OCCURRED_DURING_EXPORT');
      try {
        Alert.alert(t('ALERTS_BACKUP_FAILED'), errorMessage);
      } catch (alertError) {
        console.log('Error showing backup error alert:', alertError);
      }
    } finally {
      setIsUploading(false);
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
        {isUploading ? (
          <View style={{ alignItems: 'center', padding: SPACING.lg }}>
            <LoadingSpinner />
            <Text style={[globalStyles.textSmall, { marginTop: SPACING.md }]}>
              {t('ALERTS_UPLOADING_TO_GOOGLE_DRIVE')}
            </Text>
          </View>
        ) : (
          <Button
            title={t('SETTINGS_UPLOAD_TO_GOOGLE_DRIVE')}
            onPress={handleBackupToDrive}
            variant="primary"
            style={globalStyles.buttonMargin}
          />
        )}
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


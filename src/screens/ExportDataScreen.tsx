/**
 * Export Data Screen
 */

import React from 'react';
import { View, Text, ScrollView, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { Button } from '../components';
import { EXPORT_FORMATS, STRINGS, SPACING } from '../constants';
import { globalStyles } from '../styles/globalStyles';
import { exportTransactions } from '../services/exportService';

const ExportDataScreen: React.FC = () => {
  const { t } = useTranslation();

  const handleExport = async (format: 'xlsx' | 'csv') => {
    try {
      if (!format || !['xlsx', 'csv'].includes(format)) {
        throw new Error(STRINGS.INVALID_EXPORT_FORMAT);
      }

      const path = await exportTransactions(format);
      if (!path || typeof path !== 'string') {
        throw new Error(STRINGS.INVALID_FILE_PATH);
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

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {t('SETTINGS_EXPORT') || 'Export Data'}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        Export your transaction data to a file. You can choose between Excel (.xlsx) or CSV (.csv) format.
      </Text>

      <View style={globalStyles.section}>
        <Button
          title={t('SETTINGS_EXPORT_TO_EXCEL') || 'Export to Excel (.xlsx)'}
          onPress={() => handleExport(EXPORT_FORMATS.XLSX)}
          variant="primary"
          style={globalStyles.buttonMargin}
        />
        <Button
          title={t('SETTINGS_EXPORT_TO_CSV') || 'Export to CSV (.csv)'}
          onPress={() => handleExport(EXPORT_FORMATS.CSV)}
          variant="secondary"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={[globalStyles.section, { marginTop: SPACING.xl }]}>
        <Text style={[globalStyles.textSmall, { color: '#666666' }]}>
          Note: The exported file will be saved to your device's document directory. You can share it or move it to cloud storage.
        </Text>
      </View>
    </ScrollView>
  );
};

export default ExportDataScreen;


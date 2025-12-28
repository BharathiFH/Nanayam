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
        throw new Error(t('ALERTS_INVALID_EXPORT_FORMAT'));
      }

      const path = await exportTransactions(format);
      if (!path || typeof path !== 'string') {
        throw new Error(t('ALERTS_INVALID_FILE_PATH'));
      }

      try {
        Alert.alert(t('ALERTS_EXPORT_SUCCESSFUL'), t('ALERTS_EXPORT_SUCCESS_MESSAGE').replace('{{path}}', path));
      } catch (alertError) {
        console.log('Error showing export success alert:', alertError);
      }
    } catch (error: unknown) {
      console.log('Export error:', error);
      const errorMessage = error instanceof Error ? error.message : t('ALERTS_AN_ERROR_OCCURRED_DURING_EXPORT');
      try {
        Alert.alert(t('ALERTS_EXPORT_FAILED'), errorMessage);
      } catch (alertError) {
        console.log('Error showing export error alert:', alertError);
      }
    }
  };

  return (
    <ScrollView style={globalStyles.container} contentContainerStyle={globalStyles.content}>
      <Text style={[globalStyles.title, { marginBottom: SPACING.md }]}>
        {t('SETTINGS_EXPORT')}
      </Text>
      <Text style={[globalStyles.textSmall, { marginBottom: SPACING.lg }]}>
        {t('EXPORT_DESCRIPTION')}
      </Text>

      <View style={globalStyles.section}>
        <Button
          title={t('SETTINGS_EXPORT_TO_EXCEL')}
          onPress={() => handleExport(EXPORT_FORMATS.XLSX)}
          variant="primary"
          style={globalStyles.buttonMargin}
        />
        <Button
          title={t('SETTINGS_EXPORT_TO_CSV')}
          onPress={() => handleExport(EXPORT_FORMATS.CSV)}
          variant="secondary"
          style={globalStyles.buttonMargin}
        />
      </View>

      <View style={[globalStyles.section, { marginTop: SPACING.xl }]}>
        <Text style={[globalStyles.textSmall, { color: '#666666' }]}>
          {t('EXPORT_NOTE')}
        </Text>
      </View>
    </ScrollView>
  );
};

export default ExportDataScreen;


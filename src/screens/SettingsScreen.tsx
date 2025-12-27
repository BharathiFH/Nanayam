
import React from 'react';
import { View, Button, Alert } from 'react-native';
import { useTranslation } from 'react-i18next';
import { auth, firestore } from '../services/firebase';
import i18next, { languageResources } from '../locales/i18n';
import { useNavigation } from '@react-navigation/native';
import RNFS from 'react-native-fs';
import XLSX from 'xlsx';

const SettingsScreen = () => {
  const { t } = useTranslation();
  const navigation = useNavigation();

  const changeLanguage = (lng: string) => {
    i18next.changeLanguage(lng);
  };

  const handleExport = async (format: 'xlsx' | 'csv') => {
    if (!auth.currentUser) {
      Alert.alert('Error', 'Please login first');
      return;
    }

    try {
      if (!firestore || typeof firestore.collection !== 'function') {
        Alert.alert('Error', 'Firestore is not available');
        return;
      }

      const collection = firestore.collection('transactions');
      const query = (collection as any).where('userId', '==', auth.currentUser.uid);
      const transactions = await query.get();
      
      if (!transactions || !transactions.docs) {
        Alert.alert('Error', 'Failed to fetch transactions');
        return;
      }
      
      const data = transactions.docs.map((doc: any) => ({ id: doc.id, ...doc.data() }));

      if (data.length === 0) {
        Alert.alert('No Data', 'No transactions to export');
        return;
      }

      let fileContent, mimeType, fileExtension;

      if (format === 'xlsx') {
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
        const wbout = XLSX.write(wb, { type: 'binary', bookType: 'xlsx' });
        fileContent = wbout;
        mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
        fileExtension = '.xlsx';
      } else {
        const header = Object.keys(data[0]).join(',') + '\n';
        const rows = data.map((row: any) => Object.values(row).join(',') + '\n');
        fileContent = header + rows.join('');
        mimeType = 'text/csv';
        fileExtension = '.csv';
      }

      const path = `${RNFS.DocumentDirectoryPath}/transactions${fileExtension}`;

      await RNFS.writeFile(path, fileContent, format === 'xlsx' ? 'ascii' : 'utf8');
      Alert.alert('Export Successful', `File saved to ${path}`);
    } catch (error) {
      console.error(error);
      Alert.alert('Export Failed', 'An error occurred during export.');
    }
  };

  const handleLogout = async () => {
    try {
      if (auth && typeof (auth as any).signOut === 'function') {
        await (auth as any).signOut();
      } else {
        Alert.alert('Error', 'Unable to sign out');
      }
    } catch (error) {
      console.error('Logout error:', error);
      Alert.alert('Error', 'Failed to sign out');
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Button title={t('settings.language') + ': English'} onPress={() => changeLanguage('en')} />
      <Button title={t('settings.language') + ': Tamil'} onPress={() => changeLanguage('ta')} />
      <Button title={t('settings.language') + ': Hindi'} onPress={() => changeLanguage('hi')} />
      <Button title={t('settings.exportToExcel')} onPress={() => handleExport('xlsx')} />
      <Button title={t('settings.exportToCsv')} onPress={() => handleExport('csv')} />
      <Button title={t('settings.logout')} onPress={handleLogout} />
    </View>
  );
};

export default SettingsScreen;

/**
 * Export service for transactions
 */

import { firestore, auth } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import RNFS from 'react-native-fs';
import XLSX from 'xlsx';
import type { Transaction } from '../types';

export const exportTransactions = async (format: 'xlsx' | 'csv'): Promise<string> => {
  if (!auth.currentUser) {
    throw new Error('User must be authenticated');
  }

  if (!firestore || typeof firestore.collection !== 'function') {
    throw new Error('Firestore is not available');
  }

  const collection = firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS);
  const query = collection.where('userId', '==', auth.currentUser.uid);
  const transactionsSnapshot = await query.get();

  if (!transactionsSnapshot || !transactionsSnapshot.docs) {
    throw new Error('Failed to fetch transactions');
  }

  const data = transactionsSnapshot.docs.map((doc) => ({
    id: doc.id,
    ...doc.data(),
  })) as Transaction[];

  if (data.length === 0) {
    throw new Error('No transactions to export');
  }

  let fileContent: string;
  let fileExtension: string;
  let encoding: 'utf8' | 'ascii';

  if (format === 'xlsx') {
    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Transactions');
    const wbout = XLSX.write(wb, { type: 'binary', bookType: 'xlsx' });
    fileContent = wbout;
    fileExtension = '.xlsx';
    encoding = 'ascii';
  } else {
    const header = Object.keys(data[0]).join(',') + '\n';
    const rows = data.map((row) => Object.values(row).join(',') + '\n');
    fileContent = header + rows.join('');
    fileExtension = '.csv';
    encoding = 'utf8';
  }

  const path = `${RNFS.DocumentDirectoryPath}/transactions${fileExtension}`;
  await RNFS.writeFile(path, fileContent, encoding);

  return path;
};


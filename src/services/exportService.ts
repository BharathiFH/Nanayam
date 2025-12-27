/**
 * Export service for transactions
 */

import { firestore, auth } from './firebase';
import { FIRESTORE_COLLECTIONS } from '../config/firebase';
import { STRINGS } from '../constants';
import RNFS from 'react-native-fs';
import XLSX from 'xlsx';
import type { Transaction } from '../types';

export const exportTransactions = async (format: 'xlsx' | 'csv'): Promise<string> => {
  try {
    if (!auth || !auth.currentUser || !auth.currentUser.uid) {
      throw new Error('User must be authenticated');
    }

    if (!firestore || typeof firestore.collection !== 'function') {
      throw new Error('Firestore is not available');
    }

    if (!['xlsx', 'csv'].includes(format)) {
      throw new Error('Invalid export format. Must be xlsx or csv');
    }

    const collection = firestore.collection(FIRESTORE_COLLECTIONS.TRANSACTIONS);
    const query = collection.where('userId', '==', auth.currentUser.uid);
    const transactionsSnapshot = await query.get();

    if (!transactionsSnapshot || !transactionsSnapshot.docs) {
      throw new Error('Failed to fetch transactions');
    }

    const data = transactionsSnapshot.docs
      .map((doc: any) => {
        try {
          if (!doc || !doc.id) {
            return null;
          }
          return {
            id: doc.id,
            ...doc.data(),
          };
        } catch (error) {
          console.log('Error processing transaction document:', error);
          return null;
        }
      })
      .filter((item: any): item is Transaction => item !== null) as Transaction[];

    if (data.length === 0) {
      throw new Error('No transactions to export');
    }

    let fileContent: string;
    let fileExtension: string;
    let encoding: 'utf8' | 'ascii';

    if (format === 'xlsx') {
      try {
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, STRINGS.TRANSACTIONS_SHEET_NAME);
        const wbout = XLSX.write(wb, { type: 'binary', bookType: 'xlsx' });
        fileContent = wbout;
        fileExtension = '.xlsx';
        encoding = 'ascii';
      } catch (error) {
        console.log('Error creating XLSX file:', error);
        throw new Error('Failed to create Excel file');
      }
    } else {
      try {
        if (data.length === 0) {
          throw new Error('No data to export');
        }
        const header = Object.keys(data[0]).join(',') + '\n';
        const rows = data.map((row: any) => {
          try {
            return Object.values(row)
              .map((val: any) => {
                if (val === null || val === undefined) {
                  return '';
                }
                const str = String(val);
                // Escape commas and quotes in CSV
                if (str.includes(',') || str.includes('"') || str.includes('\n')) {
                  return `"${str.replace(/"/g, '""')}"`;
                }
                return str;
              })
              .join(',') + '\n';
          } catch (error) {
            console.log('Error formatting CSV row:', error);
            return '\n';
          }
        });
        fileContent = header + rows.join('');
        fileExtension = '.csv';
        encoding = 'utf8';
      } catch (error) {
        console.log('Error creating CSV file:', error);
        throw new Error('Failed to create CSV file');
      }
    }

    if (!fileContent) {
      throw new Error('Failed to generate file content');
    }

    const path = `${RNFS.DocumentDirectoryPath}/transactions${fileExtension}`;
    
    if (!path || typeof path !== 'string') {
      throw new Error('Invalid file path');
    }

    await RNFS.writeFile(path, fileContent, encoding);

    return path;
  } catch (error) {
    console.log('Export transactions error:', error);
    throw error instanceof Error ? error : new Error('Failed to export transactions');
  }
};


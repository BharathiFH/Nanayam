/**
 * Google Drive service for uploading files
 */

import { googleSignin } from './firebase';
import RNFS from 'react-native-fs';

interface UploadFileOptions {
  filePath: string;
  fileName: string;
  mimeType?: string;
}

/**
 * Request Google Drive permissions
 * This will prompt the user to grant Drive permissions when they try to backup
 * Exported so it can be called from the BackupScreen before uploading
 */
export const requestDrivePermissions = async (): Promise<void> => {
  try {
    // Check if user is signed in
    try {
      await googleSignin.getTokens();
    } catch (error) {
      throw new Error('Please sign in first to use Google Drive backup.');
    }

    // Try to request additional scopes if the method is available
    // Note: This method may not be available in all versions
    if (typeof (googleSignin as any).requestAdditionalScopes === 'function') {
      try {
        await (googleSignin as any).requestAdditionalScopes([
          'https://www.googleapis.com/auth/drive.file',
        ]);
        console.log('✅ Google Drive permissions requested successfully');
      } catch (scopeError: any) {
        // If requestAdditionalScopes fails, user might need to sign in again with new scopes
        console.error('Error requesting additional scopes:', scopeError);
        throw new Error('REAUTH_REQUIRED');
      }
    } else {
      // If method doesn't exist, we need to reconfigure with Drive scope and sign in again
      // For better UX, we'll configure it and ask user to sign in again
      try {
        // Reconfigure with Drive scope
        googleSignin.configure({
          webClientId: (googleSignin as any).config?.webClientId || '',
          offlineAccess: true,
          scopes: [
            'https://www.googleapis.com/auth/drive.file',
          ],
        });
        throw new Error('REAUTH_REQUIRED');
      } catch (configError) {
        throw new Error('REAUTH_REQUIRED');
      }
    }
  } catch (error) {
    console.error('Error requesting Drive permissions:', error);
    if ((error as Error).message === 'REAUTH_REQUIRED') {
      throw error;
    }
    throw error instanceof Error ? error : new Error('Failed to request Google Drive permissions');
  }
};

/**
 * Get Google access token for Drive API
 */
const getAccessToken = async (): Promise<string> => {
  try {
    // Get current tokens (this will throw if user is not signed in)
    // Note: getTokens() automatically refreshes expired tokens
    let tokens = await googleSignin.getTokens();
    
    if (!tokens || !tokens.accessToken) {
      throw new Error('Failed to get access token. Please sign in again.');
    }

    return tokens.accessToken;
  } catch (error) {
    console.error('Error getting access token:', error);
    throw new Error('Failed to get Google access token. Please sign in again.');
  }
};

/**
 * Upload file to Google Drive using resumable upload API
 * This is the recommended approach for React Native
 */
export const uploadFileToGoogleDrive = async ({
  filePath,
  fileName,
  mimeType = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
}: UploadFileOptions): Promise<string> => {
  try {
    // Validate file path
    if (!filePath || typeof filePath !== 'string') {
      throw new Error('Invalid file path');
    }

    // Check if file exists
    const fileExists = await RNFS.exists(filePath);
    if (!fileExists) {
      throw new Error('File does not exist');
    }

    // Get file size
    const fileInfo = await RNFS.stat(filePath);
    const fileSize = fileInfo.size;

    if (!fileSize || fileSize === 0) {
      throw new Error('File is empty');
    }

    // Get access token
    // Note: Drive permissions should be requested before calling this function
    const accessToken = await getAccessToken();

    // Step 1: Initialize resumable upload session
    const metadata = {
      name: fileName,
      mimeType: mimeType,
    };

    const initResponse = await fetch(
      'https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable',
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${accessToken}`,
          'Content-Type': 'application/json; charset=UTF-8',
          'X-Upload-Content-Type': mimeType,
          'X-Upload-Content-Length': fileSize.toString(),
        },
        body: JSON.stringify(metadata),
      }
    );

    if (!initResponse.ok) {
      const errorText = await initResponse.text();
      console.error('Google Drive init error:', errorText);
      
      if (initResponse.status === 401) {
        throw new Error('Authentication failed. Please sign in again.');
      } else if (initResponse.status === 403) {
        // Try to parse error details
        let errorData: any = {};
        try {
          errorData = JSON.parse(errorText);
        } catch (e) {
          // If parsing fails, use the text as is
        }
        
        console.error('Google Drive API error:', errorData);
        
        // Check if it's the "API not enabled" error
        const errorMessage = errorData?.error?.message || '';
        const errorReason = errorData?.error?.errors?.[0]?.reason || '';
        const activationUrl = errorData?.error?.details?.[0]?.metadata?.activationUrl || 
                             'https://console.cloud.google.com/apis/library/drive.googleapis.com';
        
        if (errorReason === 'accessNotConfigured' || errorMessage.includes('has not been used') || errorMessage.includes('it is disabled')) {
          throw new Error(`DRIVE_API_NOT_ENABLED: Google Drive API is not enabled. Please enable it here:\n${activationUrl}\n\nAfter enabling, wait 2-3 minutes and try again.`);
        }
        
        // Other 403 errors (permission denied)
        throw new Error('DRIVE_PERMISSION_DENIED: Google Drive permission denied. Please:\n\n1. Enable Google Drive API in Google Cloud Console\n2. Add Drive scope to OAuth consent screen\n3. Sign out and sign in again\n\nSee GOOGLE_DRIVE_SETUP.md for detailed instructions.');
      } else {
        throw new Error(`Upload initialization failed: ${initResponse.status} ${initResponse.statusText}`);
      }
    }

    const uploadUrl = initResponse.headers.get('Location');
    if (!uploadUrl) {
      throw new Error('Failed to get upload URL from Google Drive');
    }

    // Step 2: Upload file using XMLHttpRequest (better file support in React Native)
    return new Promise<string>((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      
      xhr.open('PUT', uploadUrl, true);
      xhr.setRequestHeader('Content-Type', mimeType);
      xhr.setRequestHeader('Content-Length', fileSize.toString());
      
      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const result = JSON.parse(xhr.responseText);
            if (result && result.id) {
              resolve(result.id);
            } else {
              reject(new Error('Upload succeeded but file ID not found'));
            }
          } catch (error) {
            reject(new Error('Failed to parse upload response'));
          }
        } else {
          if (xhr.status === 401) {
            reject(new Error('Authentication failed. Please sign in again.'));
          } else if (xhr.status === 403) {
            reject(new Error('Permission denied. Please check Google Drive permissions.'));
          } else {
            reject(new Error(`Upload failed: ${xhr.status} ${xhr.statusText}`));
          }
        }
      };
      
      xhr.onerror = () => {
        reject(new Error('Network error during upload'));
      };
      
      xhr.ontimeout = () => {
        reject(new Error('Upload timeout'));
      };
      
      // Set timeout to 5 minutes for large files
      xhr.timeout = 300000;
      
      // Read file and send
      RNFS.readFile(filePath, 'base64')
        .then((fileContent) => {
          // Convert base64 to binary for React Native
          // Use atob if available (React Native polyfill), otherwise decode manually
          let binaryString: string;
          
          try {
            // Manual base64 decoding for React Native compatibility
            const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/=';
            let output = '';
            let i = 0;
            
            // Clean the base64 string
            const cleanBase64 = fileContent.replace(/[^A-Za-z0-9\+\/\=]/g, '');
            
            while (i < cleanBase64.length) {
              const enc1 = chars.indexOf(cleanBase64.charAt(i++));
              const enc2 = chars.indexOf(cleanBase64.charAt(i++));
              const enc3 = chars.indexOf(cleanBase64.charAt(i++));
              const enc4 = chars.indexOf(cleanBase64.charAt(i++));
              
              if (enc1 === -1 || enc2 === -1 || enc3 === -1 || enc4 === -1) {
                break;
              }
              
              const bitmap = (enc1 << 18) | (enc2 << 12) | (enc3 << 6) | enc4;
              
              if (enc3 === 64) {
                output += String.fromCharCode((bitmap >> 16) & 255);
              } else if (enc4 === 64) {
                output += String.fromCharCode((bitmap >> 16) & 255, (bitmap >> 8) & 255);
              } else {
                output += String.fromCharCode((bitmap >> 16) & 255, (bitmap >> 8) & 255, bitmap & 255);
              }
            }
            
            binaryString = output;
          } catch (decodeError) {
            reject(new Error('Failed to decode file content'));
            return;
          }
          
          if (!binaryString) {
            reject(new Error('Failed to decode file content'));
            return;
          }
          
          // Convert to Uint8Array
          const bytes = new Uint8Array(binaryString.length);
          for (let i = 0; i < binaryString.length; i++) {
            bytes[i] = binaryString.charCodeAt(i);
          }
          
          xhr.send(bytes);
        })
        .catch((error) => {
          reject(new Error(`Failed to read file: ${error instanceof Error ? error.message : 'Unknown error'}`));
        });
    });

  } catch (error) {
    console.error('Google Drive upload error:', error);
    throw error instanceof Error ? error : new Error('Failed to upload file to Google Drive');
  }
};


/**
 * Web shim for react-native-fs
 * Provides web-compatible file system operations
 */

// On web, we'll use browser APIs for file operations
const DocumentDirectoryPath = '/tmp'; // Virtual path for web

const RNFS = {
  DocumentDirectoryPath,
  MainBundlePath: '/',
  CachesDirectoryPath: '/tmp/cache',
  ExternalDirectoryPath: '/tmp/external',
  ExternalStorageDirectoryPath: '/tmp/storage',
  ExternalCachesDirectoryPath: '/tmp/cache',
  TemporaryDirectoryPath: '/tmp',
  PicturesDirectoryPath: '/tmp/pictures',
  DownloadDirectoryPath: '/tmp/downloads',

  exists: async (filePath) => {
    // On web, we can't check file existence easily
    // Return true for now - actual file operations will fail if file doesn't exist
    return true;
  },

  stat: async (filePath) => {
    // For web, we'll need to handle this differently
    // This is a simplified version
    return {
      size: 0,
      isFile: () => true,
      isDirectory: () => false,
    };
  },

  readFile: async (filePath, encoding = 'utf8') => {
    // On web, if filePath is a File object or Blob, read it
    if (filePath instanceof File || filePath instanceof Blob) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (encoding === 'base64') {
            // Convert ArrayBuffer to base64
            const bytes = new Uint8Array(reader.result);
            let binary = '';
            for (let i = 0; i < bytes.byteLength; i++) {
              binary += String.fromCharCode(bytes[i]);
            }
            resolve(btoa(binary));
          } else {
            resolve(reader.result);
          }
        };
        reader.onerror = reject;
        if (encoding === 'base64') {
          reader.readAsArrayBuffer(filePath);
        } else {
          reader.readAsText(filePath, encoding);
        }
      });
    }
    
    // If it's a URL, fetch it
    if (typeof filePath === 'string' && (filePath.startsWith('http://') || filePath.startsWith('https://'))) {
      const response = await fetch(filePath);
      if (encoding === 'base64') {
        const blob = await response.blob();
        return new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => {
            const bytes = new Uint8Array(reader.result);
            let binary = '';
            for (let i = 0; i < bytes.byteLength; i++) {
              binary += String.fromCharCode(bytes[i]);
            }
            resolve(btoa(binary));
          };
          reader.onerror = reject;
          reader.readAsArrayBuffer(blob);
        });
      } else {
        return await response.text();
      }
    }
    
    throw new Error('File reading not supported on web for this path type');
  },

  writeFile: async (filePath, fileContent, encoding = 'utf8') => {
    // On web, we can't write to arbitrary paths
    // Instead, trigger a download
    const blob = encoding === 'base64' 
      ? new Blob([Uint8Array.from(atob(fileContent), c => c.charCodeAt(0))])
      : new Blob([fileContent], { type: 'text/plain' });
    
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filePath.split('/').pop() || 'download';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    
    // Return a virtual path
    return filePath;
  },

  unlink: async (filePath) => {
    // No-op on web
    return true;
  },

  mkdir: async (filePath, options) => {
    // No-op on web
    return true;
  },

  moveFile: async (filePath, destPath) => {
    // No-op on web
    return true;
  },

  copyFile: async (filePath, destPath) => {
    // No-op on web
    return true;
  },
};

export default RNFS;


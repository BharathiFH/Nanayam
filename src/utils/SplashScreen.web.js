/**
 * Web shim for react-native-splash-screen
 * On web, splash screen functionality is not needed
 */
const SplashScreen = {
  hide: () => {
    // No-op on web
  },
  show: () => {
    // No-op on web
  },
};

export default SplashScreen;


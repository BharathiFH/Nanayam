module.exports = {
  presets: ['module:@react-native/babel-preset'],
  plugins: ['babel-plugin-react-native-web'],
  env: {
    web: {
      plugins: ['babel-plugin-react-native-web'],
    },
  },
};

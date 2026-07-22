module.exports = {
  preset: 'react-native',
  setupFiles: ['./jest.setup.js'],
  transformIgnorePatterns: [
    'node_modules/(?!(react-native|@react-native|react-native-extended-stylesheet|react-native-gesture-handler|react-native-reanimated|react-native-worklets|react-native-svg|react-native-screens|react-native-safe-area-context|@react-navigation|lottie-react-native|react-native-track-player|@react-native-community)/)',
  ],
};

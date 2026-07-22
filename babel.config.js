module.exports = function (api) {
  api.cache(() => process.env.NODE_ENV !== 'development');

  return {
    presets: ['@react-native/babel-preset'],
    plugins: [
      [
        'module-resolver',
        {
          root: ['./src'],
          extensions: ['.js', '.jsx', '.ts', '.tsx'],
        },
      ],
      'react-native-worklets/plugin',
    ],
  };
};

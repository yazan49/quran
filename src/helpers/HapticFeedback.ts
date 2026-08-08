import ReactNativeHapticFeedback, { HapticFeedbackTypes } from 'react-native-haptic-feedback';

const options = {
  enableVibrateFallback: true,
  ignoreAndroidSystemSettings: false,
};

const playHapticFeedback = (type?: keyof typeof HapticFeedbackTypes) =>
  ReactNativeHapticFeedback.trigger(type || 'impactLight', options);

export default playHapticFeedback;

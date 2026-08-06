import { I18nManager } from 'react-native';

const fontValues = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 32];

const fontTokens = fontValues.reduce(
  (acc, key) => ({ ...acc, [`$${key}`]: key }),
  {} as Record<string, number>
);

/** Dark-only — the app doesn't support a light theme. */
export const createAppStyle = () => ({
  ...fontTokens,

  // Required by react-native-extended-stylesheet for correct theme caching
  $theme: 'dark',

  // Brand — deep emerald + gold, tuned for an iOS "liquid glass" surface
  $primaryColor: '#0F7A5C',
  $primaryColorDark: '#0B5C45',
  $accentColor: '#C9A227',

  // Backgrounds
  $backgroundColor: '#0B0F0E',
  $backgroundColor2: '#111614',
  $surfaceColor: 'rgba(255,255,255,0.06)',

  // Borders / dividers
  $borderColor: 'rgba(255,255,255,0.12)',

  $black: '#000000',
  $white: '#FFFFFF',

  // Grays — lighter text on dark bg
  $gray1: '#F6F5F2', // primary text
  $gray2: '#CFCFC9',
  $gray3: '#A6ACA9',
  $gray4: '#7C8280',
  $gray5: '#4D5250',
  $gray6: '#2A2E2C',
  $gray7: '#1A1E1C',

  $red: '#D64545',
  $green: '#0F7A5C',

  $bold: 'Roboto-Bold',
  $regular: 'Roboto-Regular',
  $medium: 'Roboto-Medium',
  $light: 'Roboto-Light',

  $defaultAlign: 'left',
  $inputAlign: I18nManager.isRTL ? 'right' : 'left',
});

export const appStyle = createAppStyle();

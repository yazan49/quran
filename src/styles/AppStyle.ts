export type ColorMode = 'light' | 'dark';

const fontValues = [10, 11, 12, 13, 14, 15, 16, 18, 20, 22, 24, 26, 28, 32];

const fontTokens = fontValues.reduce(
  (acc, key) => ({ ...acc, [`$${key}`]: key }),
  {} as Record<string, number>
);

export const createAppStyle = (mode: ColorMode = 'light') => {
  const isDark = mode === 'dark';

  return {
    ...fontTokens,

    // Required by react-native-extended-stylesheet for correct per-theme caching
    $theme: mode,

    // Brand — deep emerald + gold, tuned for an iOS "liquid glass" surface
    $primaryColor: '#0F7A5C',
    $primaryColorDark: '#0B5C45',
    $accentColor: '#C9A227',

    // Backgrounds
    $backgroundColor: isDark ? '#0B0F0E' : '#FBFAF7',
    $backgroundColor2: isDark ? '#111614' : '#F3F1EA',
    $surfaceColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.6)',

    // Borders / dividers
    $borderColor: isDark ? 'rgba(255,255,255,0.12)' : 'rgba(15,20,18,0.08)',

    $black: '#000000',
    $white: '#FFFFFF',

    // Grays — lighter text on dark bg
    $gray1: isDark ? '#F6F5F2' : '#1B1F1D', // primary text
    $gray2: isDark ? '#CFCFC9' : '#4A5250',
    $gray3: isDark ? '#A6ACA9' : '#6F7674',
    $gray4: isDark ? '#7C8280' : '#9AA09D',
    $gray5: isDark ? '#4D5250' : '#D6D8D3',
    $gray6: isDark ? '#2A2E2C' : '#E9E7DF',
    $gray7: isDark ? '#1A1E1C' : '#F3F1EA',

    $red: '#D64545',
    $green: '#0F7A5C',

    $bold: 'Roboto-Bold',
    $regular: 'Roboto-Regular',
    $medium: 'Roboto-Medium',
    $light: 'Roboto-Light',

    $defaultAlign: 'left',
  };
};

export const appStyle = createAppStyle('light');

let currentColorMode: ColorMode = 'light';
export const getCurrentColorMode = (): ColorMode => currentColorMode;
export const setCurrentColorMode = (mode: ColorMode): void => {
  currentColorMode = mode;
};

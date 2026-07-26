import React from 'react';
import { Platform, StyleProp, StyleSheet, View, ViewProps, ViewStyle } from 'react-native';
import { BlurView, BlurViewProps } from '@react-native-community/blur';
import { isLiquidGlassSupported, LiquidGlassView } from '@callstack/liquid-glass';
import { useTheme } from 'contexts/ThemeContext';

interface Props extends ViewProps {
  style?: StyleProp<ViewStyle>;
  /** iOS blur intensity, 0-100 — only used on the BlurView fallback path. */
  amount?: number;
  blurType?: BlurViewProps['blurType'];
  radius?: number;
  interactive?: boolean;
}

const canUseLiquidGlass = Platform.OS === 'ios' && isLiquidGlassSupported;

/**
 * Real system Liquid Glass (`UIGlassEffect`) where the OS supports it
 * (iOS 26+). Falls back to a `BlurView` simulation on older iOS, and a flat
 * translucent panel on Android, where the native blur effect isn't reliable
 * across devices.
 */
const GlassView = ({
  style,
  amount = 30,
  blurType,
  radius = 0,
  interactive = true,
  children,
  ...rest
}: Props) => {
  const { mode } = useTheme();
  const resolvedBlurType = blurType || (mode === 'dark' ? 'dark' : 'light');

  if (canUseLiquidGlass) {
    return (
      <LiquidGlassView
        style={[styles.container, { borderRadius: radius }, style]}
        effect="regular"
        colorScheme={mode}
        interactive={interactive}
        {...rest}
      >
        {children}
      </LiquidGlassView>
    );
  }

  if (Platform.OS !== 'ios') {
    return (
      <View
        style={[
          styles.fallback,
          { borderRadius: radius },
          mode === 'dark' ? styles.fallbackDark : styles.fallbackLight,
          style,
        ]}
        {...rest}
      >
        {children}
      </View>
    );
  }

  return (
    <View style={[styles.container, { borderRadius: radius }, style]} {...rest}>
      <BlurView
        style={StyleSheet.absoluteFill}
        blurType={resolvedBlurType}
        blurAmount={amount}
        reducedTransparencyFallbackColor={mode === 'dark' ? '#111614' : '#FBFAF7'}
      />
      <View
        style={[styles.border, { borderRadius: radius }]}
        pointerEvents="none"
      />
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    overflow: 'hidden',
  },
  border: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: 'rgba(255,255,255,0.25)',
  },
  fallback: {
    borderWidth: StyleSheet.hairlineWidth,
  },
  fallbackLight: {
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderColor: 'rgba(15,20,18,0.08)',
  },
  fallbackDark: {
    backgroundColor: 'rgba(20,24,22,0.85)',
    borderColor: 'rgba(255,255,255,0.12)',
  },
});

export default GlassView;

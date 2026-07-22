import React from 'react';
import { Text as RNText, TextProps } from 'react-native';

interface Props extends TextProps {
  testID?: string;
}

const Text = ({ children, testID, ...props }: Props) => (
  <RNText
    accessibilityLabel={testID || 'none'}
    allowFontScaling={false}
    {...props}
  >
    {children}
  </RNText>
);

export default Text;

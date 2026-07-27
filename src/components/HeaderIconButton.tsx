import React from 'react';
import { Pressable } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import { Attribute } from 'assets/svgr';

interface Props {
  source: Attribute;
  onPress: () => void;
}

/** Round glass icon button used in the home header (history, theme toggle). */
const HeaderIconButton = ({ source, onPress }: Props) => (
  <Pressable hitSlop={10} onPress={onPress}>
    <GlassView radius={18} style={styles.glass}>
      <Icon source={source} style={styles.icon} tintColor={EStyleSheet.value('$gray1')} />
    </GlassView>
  </Pressable>
);

const styles = EStyleSheet.create({
  glass: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 20,
    height: 20,
  },
});

export default HeaderIconButton;

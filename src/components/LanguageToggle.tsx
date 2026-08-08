import React from 'react';
import { Pressable } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import playHapticFeedback from 'helpers/HapticFeedback';

interface Props {
  language: string;
  onPress: () => void;
}

const LanguageToggle = ({ language, onPress }: Props) => (
  <Pressable
    hitSlop={10}
    onPress={() => {
      playHapticFeedback();
      onPress();
    }}
  >
    <GlassView radius={18} style={styles.glass}>
      <Icon source="ic_language" style={styles.icon} tintColor={EStyleSheet.value('$gray1')} />
      <Text style={styles.label}>{language.toUpperCase()}</Text>
    </GlassView>
  </Pressable>
);

const styles = EStyleSheet.create({
  glass: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 10,
  },
  icon: {
    width: 20,
    height: 20,
  },
  label: {
    marginLeft: 4,
    fontFamily: '$medium',
    fontSize: '$12',
    color: '$gray1',
  },
});

export default LanguageToggle;

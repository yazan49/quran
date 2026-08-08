import React from 'react';
import { Pressable } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import playHapticFeedback from 'helpers/HapticFeedback';

interface Props {
  justSaved: boolean;
  onClose: () => void;
  onSaveSpot: () => void;
}

const PlayerHeaderButtons = ({ justSaved, onClose, onSaveSpot }: Props) => (
  <>
    <Pressable
      style={styles.closeButton}
      onPress={() => {
        playHapticFeedback();
        onClose();
      }}
      hitSlop={12}
    >
      <GlassView radius={18} style={styles.glass}>
        <Icon
          source="ic_chevron_down"
          style={styles.icon}
          tintColor={EStyleSheet.value('$gray1')}
        />
      </GlassView>
    </Pressable>

    <Pressable
      style={styles.saveButton}
      onPress={() => {
        playHapticFeedback();
        onSaveSpot();
      }}
      hitSlop={12}
    >
      <GlassView radius={18} style={styles.glass}>
        <Icon
          source={justSaved ? 'ic_bookmark_filled' : 'ic_bookmark'}
          style={styles.icon}
          tintColor={EStyleSheet.value(justSaved ? '$primaryColor' : '$gray1')}
        />
      </GlassView>
    </Pressable>
  </>
);

const styles = EStyleSheet.create({
  closeButton: {
    position: 'absolute',
    top: 56,
    right: 24,
  },
  saveButton: {
    position: 'absolute',
    top: 56,
    left: 24,
  },
  glass: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: {
    width: 18,
    height: 18,
  },
});

export default PlayerHeaderButtons;

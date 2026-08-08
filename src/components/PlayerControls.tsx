import React from 'react';
import { I18nManager, Pressable } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import playHapticFeedback from 'helpers/HapticFeedback';

const SKIP_SECONDS = 10;

interface Props {
  isPlaying: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onToggle: () => void;
  onSeekBy: (delta: number) => void;
}

const PlayerControls = ({
  isPlaying,
  onPrevious,
  onNext,
  onToggle,
  onSeekBy,
}: Props) => (
  <GlassView
    radius={28}
    style={[styles.controls, I18nManager.isRTL ? styles.rowReverse : {}]}
  >
    <Pressable
      onPress={() => {
        playHapticFeedback();
        onPrevious();
      }}
      hitSlop={8}
    >
      <Icon
        source="ic_prev_track"
        style={styles.sideControl}
        tintColor={EStyleSheet.value('$gray1')}
      />
    </Pressable>
    <Pressable
      onPress={() => {
        playHapticFeedback();
        onSeekBy(-SKIP_SECONDS);
      }}
      hitSlop={8}
      style={styles.skipControl}
    >
      <Icon
        source="ic_replay"
        style={styles.skipIcon}
        tintColor={EStyleSheet.value('$gray1')}
      />
      <Text style={styles.skipLabel}>{SKIP_SECONDS}</Text>
    </Pressable>
    <Pressable
      onPress={() => {
        playHapticFeedback();
        onToggle();
      }}
      hitSlop={10}
      style={styles.playButton}
    >
      <Icon
        source={isPlaying ? 'ic_pause' : 'ic_play'}
        style={styles.playIcon}
        tintColor={EStyleSheet.value('$white')}
      />
    </Pressable>
    <Pressable
      onPress={() => {
        playHapticFeedback();
        onSeekBy(SKIP_SECONDS);
      }}
      hitSlop={8}
      style={styles.skipControl}
    >
      <Icon
        source="ic_replay"
        style={styles.skipIcon}
        tintColor={EStyleSheet.value('$gray1')}
        flipX
      />
      <Text style={styles.skipLabel}>{SKIP_SECONDS}</Text>
    </Pressable>
    <Pressable
      onPress={() => {
        playHapticFeedback();
        onNext();
      }}
      hitSlop={8}
    >
      <Icon
        source="ic_next_track"
        style={styles.sideControl}
        tintColor={EStyleSheet.value('$gray1')}
      />
    </Pressable>
  </GlassView>
);

const styles = EStyleSheet.create({
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    marginBottom: 12,
  },
  sideControl: {
    width: 26,
    height: 26,
  },
  skipControl: {
    width: 34,
    height: 34,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
  },
  skipIcon: {
    width: 30,
    height: 30,
  },
  skipLabel: {
    position: 'absolute',
    fontFamily: '$bold',
    fontSize: '$10',
    color: '$gray1',
    marginTop: 2,
  },
  playButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '$primaryColor',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 16,
  },
  playIcon: {
    width: 26,
    height: 26,
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
});

export default PlayerControls;

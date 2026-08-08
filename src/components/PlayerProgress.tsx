import React from 'react';
import { I18nManager, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Slider from '@react-native-community/slider';
import TrackPlayer from 'react-native-track-player';
import Text from 'components/base/Text';
import { debugLog, formatDuration } from 'helpers/BasicHelper';

interface Props {
  duration: number;
  displayPosition: number;
  reportedDuration: number;
  onScrubChange: (value: number | null) => void;
}

const PlayerProgress = ({
  duration,
  displayPosition,
  reportedDuration,
  onScrubChange,
}: Props) => (
  <View style={styles.progressArea}>
    <Slider
      style={styles.slider}
      minimumValue={0}
      maximumValue={duration || 1}
      value={displayPosition}
      tapToSeek
      minimumTrackTintColor={EStyleSheet.value('$primaryColor')}
      maximumTrackTintColor={EStyleSheet.value('$gray6')}
      thumbTintColor={EStyleSheet.value('$primaryColor')}
      onSlidingStart={value => onScrubChange(value)}
      onValueChange={value => onScrubChange(value)}
      onSlidingComplete={async value => {
        onScrubChange(null);
        const before = await TrackPlayer.getActiveTrackIndex();
        debugLog('PlayerScreen:seekTo requested', {
          value,
          correctedDuration: duration,
          reportedDuration,
          activeTrackIndexBefore: before,
        });
        await TrackPlayer.seekTo(value);
        setTimeout(async () => {
          const after = await TrackPlayer.getProgress();
          const afterIndex = await TrackPlayer.getActiveTrackIndex();
          debugLog('PlayerScreen:seekTo result (500ms later)', {
            activeTrackIndexAfter: afterIndex,
            position: after.position,
            duration: after.duration,
            buffered: after.buffered,
          });
        }, 500);
      }}
    />
    <View style={[styles.timeRow, I18nManager.isRTL ? styles.rowReverse : {}]}>
      <Text style={styles.timeText}>{formatDuration(displayPosition)}</Text>
      <Text style={styles.timeText}>{formatDuration(duration)}</Text>
    </View>
  </View>
);

const styles = EStyleSheet.create({
  progressArea: {
    marginBottom: 20,
  },
  slider: {
    width: '100%',
    height: 32,
  },
  timeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: -4,
  },
  timeText: {
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
  },
  rowReverse: {
    flexDirection: 'row-reverse',
  },
});

export default PlayerProgress;

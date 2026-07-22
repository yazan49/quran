import React from 'react';
import { Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import TrackPlayer, { useProgress } from 'react-native-track-player';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import { surahs } from 'assets/data/surahs';
import { usePlayer } from 'contexts/PlayerContext';
import { useTheme } from 'contexts/ThemeContext';
import { RootStackParamList } from 'types/Navigation';

type Props = NativeStackScreenProps<RootStackParamList, 'PlayerScreen'>;

const formatTime = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s.toString().padStart(2, '0')}`;
};

const PlayerScreen = ({ route, navigation }: Props) => {
  const { surahNumber } = route.params;
  const surah = surahs[surahNumber - 1];
  const insets = useSafeAreaInsets();
  const { isPlaying, isBuffering, toggle, next, previous, activeSurah } = usePlayer();
  const { position, duration } = useProgress(250);
  // Subscribing to theme here (even unused directly) forces this screen to
  // re-render on light/dark toggle, so its EStyleSheet colors stay in sync
  // while the player is open.
  useTheme();

  const displaySurah = activeSurah ?? surah;

  return (
    <View style={styles.container}>
      <Pressable style={styles.closeButton} onPress={() => navigation.goBack()} hitSlop={12}>
        <GlassView radius={18} style={styles.closeGlass}>
          <Icon source="ic_chevron_down" style={styles.closeIcon} tintColor={EStyleSheet.value('$gray1')} />
        </GlassView>
      </Pressable>

      <View style={styles.artworkArea}>
        <GlassView radius={28} style={styles.artwork}>
          <Text style={styles.artworkNumber}>{displaySurah.number}</Text>
        </GlassView>
      </View>

      <View style={styles.meta}>
        <Text style={styles.name}>{displaySurah.englishName}</Text>
        <Text style={styles.arabicName}>{displaySurah.name}</Text>
        <Text style={styles.translation}>
          {displaySurah.englishNameTranslation} · {displaySurah.numberOfAyahs} Ayahs
        </Text>
      </View>

      <View style={styles.progressArea}>
        <Slider
          style={styles.slider}
          minimumValue={0}
          maximumValue={duration || 1}
          value={position}
          minimumTrackTintColor={EStyleSheet.value('$primaryColor')}
          maximumTrackTintColor={EStyleSheet.value('$gray6')}
          thumbTintColor={EStyleSheet.value('$primaryColor')}
          onSlidingComplete={value => TrackPlayer.seekTo(value)}
        />
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatTime(position)}</Text>
          <Text style={styles.timeText}>{formatTime(duration)}</Text>
        </View>
      </View>

      <GlassView radius={28} style={styles.controls}>
        <Pressable onPress={previous} hitSlop={10}>
          <Icon source="ic_prev_track" style={styles.sideControl} tintColor={EStyleSheet.value('$gray1')} />
        </Pressable>
        <Pressable onPress={toggle} hitSlop={10} style={styles.playButton}>
          <Icon
            source={isPlaying ? 'ic_pause' : 'ic_play'}
            style={styles.playIcon}
            tintColor={EStyleSheet.value('$white')}
          />
        </Pressable>
        <Pressable onPress={next} hitSlop={10}>
          <Icon source="ic_next_track" style={styles.sideControl} tintColor={EStyleSheet.value('$gray1')} />
        </Pressable>
      </GlassView>

      <Text style={styles.bufferingHint}>{isBuffering ? 'Buffering…' : ' '}</Text>

      <View style={{ height: insets.bottom }} />
    </View>
  );
};

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '$backgroundColor',
    paddingHorizontal: 28,
    justifyContent: 'flex-end',
  },
  closeButton: {
    position: 'absolute',
    top: 56,
    right: 24,
  },
  closeGlass: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  closeIcon: {
    width: 18,
    height: 18,
  },
  artworkArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artwork: {
    width: 220,
    height: 220,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkNumber: {
    fontFamily: '$bold',
    fontSize: '$32',
    color: '$primaryColor',
  },
  meta: {
    alignItems: 'center',
    marginBottom: 24,
  },
  name: {
    fontFamily: '$bold',
    fontSize: '$24',
    color: '$gray1',
  },
  arabicName: {
    marginTop: 6,
    fontFamily: '$regular',
    fontSize: '$20',
    color: '$gray2',
  },
  translation: {
    marginTop: 6,
    fontFamily: '$regular',
    fontSize: '$13',
    color: '$gray3',
  },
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
    fontSize: '$11',
    color: '$gray3',
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    marginBottom: 12,
  },
  sideControl: {
    width: 30,
    height: 30,
    marginHorizontal: 28,
  },
  playButton: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: '$primaryColor',
    alignItems: 'center',
    justifyContent: 'center',
  },
  playIcon: {
    width: 26,
    height: 26,
  },
  bufferingHint: {
    textAlign: 'center',
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    marginBottom: 8,
  },
});

export default PlayerScreen;

import React, { useMemo, useState } from 'react';
import { Image, Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Slider from '@react-native-community/slider';
import TrackPlayer, { useProgress } from 'react-native-track-player';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import { surahs } from 'assets/data/surahs';
import { reciterImages } from 'assets/data/reciterImages';
import { usePlayer } from 'contexts/PlayerContext';
import { useTheme } from 'contexts/ThemeContext';
import { debugLog, formatDuration } from 'helpers/BasicHelper';
import { getKnownDuration } from 'services/AudioService';
import useNavigation from 'hooks/navigation';
import { PlayerScreenProps } from 'types/navigation/ScreenProps';

const SKIP_SECONDS = 10;

const PlayerScreen = ({ route }: PlayerScreenProps) => {
  const navigation = useNavigation();
  const { surahNumber } = route.params;
  const surah = surahs[surahNumber - 1];
  const insets = useSafeAreaInsets();
  const { isPlaying, isBuffering, toggle, next, previous, activeSurah, saveSpot } =
    usePlayer();
  const { position, duration: reportedDuration } = useProgress(250);
  const [scrubPosition, setScrubPosition] = useState<number | null>(null);
  const [justSaved, setJustSaved] = useState(false);
  // Subscribing to theme here (even unused directly) forces this screen to
  // re-render on light/dark toggle, so its EStyleSheet colors stay in sync
  // while the player is open.
  useTheme();

  const displaySurah = activeSurah ?? surah;
  // Stable for as long as this surah stays active; re-rolls on track change.
  const reciterImage = useMemo(
    () => reciterImages[Math.floor(Math.random() * reciterImages.length)],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-roll trigger, not a computation input
    [displaySurah.number],
  );
  // Some bundled files report a corrupt (2x) duration natively — prefer the
  // verified override so the slider range and seeking match the real audio.
  const duration = getKnownDuration(displaySurah.number, reportedDuration);
  // Native players keep ticking position a little past the reported duration
  // while draining the last buffered tail before actually ending the track —
  // harmless, but shouldn't be shown. Freeze the display at 100% instead of
  // letting the numbers race each other.
  const displayPosition = scrubPosition ?? Math.min(position, duration);

  const seekBy = async (delta: number) => {
    const target = Math.max(0, Math.min(position + delta, duration));
    debugLog('PlayerScreen:seekBy', {
      delta,
      fromPosition: position,
      target,
      duration,
    });
    // getProgress() polling can lag behind a bare seekTo() outside a slider
    // drag — show the target immediately and let the poll loop confirm it.
    setScrubPosition(target);
    await TrackPlayer.seekTo(target);
    setTimeout(() => setScrubPosition(null), 800);
  };

  const handleSaveSpot = async () => {
    await saveSpot();
    setJustSaved(true);
    setTimeout(() => setJustSaved(false), 1500);
  };

  return (
    <View style={styles.container}>
      <Pressable
        style={styles.closeButton}
        onPress={() => navigation.goBack()}
        hitSlop={12}
      >
        <GlassView radius={18} style={styles.closeGlass}>
          <Icon
            source="ic_chevron_down"
            style={styles.closeIcon}
            tintColor={EStyleSheet.value('$gray1')}
          />
        </GlassView>
      </Pressable>

      <Pressable
        style={styles.saveButton}
        onPress={handleSaveSpot}
        hitSlop={12}
      >
        <GlassView radius={18} style={styles.closeGlass}>
          <Icon
            source={justSaved ? 'ic_bookmark_filled' : 'ic_bookmark'}
            style={styles.closeIcon}
            tintColor={EStyleSheet.value(justSaved ? '$primaryColor' : '$gray1')}
          />
        </GlassView>
      </Pressable>

      <View style={styles.artworkArea}>
        <GlassView radius={28} style={styles.artwork}>
          {reciterImage ? (
            <Image
              source={reciterImage}
              style={styles.artworkImage}
              resizeMode="cover"
            />
          ) : (
            <Text style={styles.artworkNumber}>{displaySurah.number}</Text>
          )}
        </GlassView>
      </View>

      <View style={styles.meta}>
        <Text style={styles.name}>{displaySurah.englishName}</Text>
        <Text style={styles.arabicName}>{displaySurah.name}</Text>
        <Text style={styles.translation}>
          {displaySurah.englishNameTranslation} · {displaySurah.numberOfAyahs}{' '}
          Ayahs
        </Text>
      </View>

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
          onSlidingStart={value => setScrubPosition(value)}
          onValueChange={value => setScrubPosition(value)}
          onSlidingComplete={async value => {
            setScrubPosition(null);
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
        <View style={styles.timeRow}>
          <Text style={styles.timeText}>{formatDuration(displayPosition)}</Text>
          <Text style={styles.timeText}>{formatDuration(duration)}</Text>
        </View>
      </View>

      <GlassView radius={28} style={styles.controls}>
        <Pressable onPress={previous} hitSlop={8}>
          <Icon
            source="ic_prev_track"
            style={styles.sideControl}
            tintColor={EStyleSheet.value('$gray1')}
          />
        </Pressable>
        <Pressable
          onPress={() => seekBy(-SKIP_SECONDS)}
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
        <Pressable onPress={toggle} hitSlop={10} style={styles.playButton}>
          <Icon
            source={isPlaying ? 'ic_pause' : 'ic_play'}
            style={styles.playIcon}
            tintColor={EStyleSheet.value('$white')}
          />
        </Pressable>
        <Pressable
          onPress={() => seekBy(SKIP_SECONDS)}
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
        <Pressable onPress={next} hitSlop={8}>
          <Icon
            source="ic_next_track"
            style={styles.sideControl}
            tintColor={EStyleSheet.value('$gray1')}
          />
        </Pressable>
      </GlassView>

      <Text style={styles.bufferingHint}>
        {isBuffering ? 'Buffering…' : ' '}
      </Text>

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
  saveButton: {
    position: 'absolute',
    top: 56,
    left: 24,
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
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkImage: {
    width: 220,
    height: 250,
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
  bufferingHint: {
    textAlign: 'center',
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    marginBottom: 8,
  },
});

export default PlayerScreen;

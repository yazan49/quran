import React, { useMemo, useState } from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import TrackPlayer, { useProgress } from 'react-native-track-player';
import PlayerHeaderButtons from 'components/PlayerHeaderButtons';
import PlayerArtwork from 'components/PlayerArtwork';
import PlayerMeta from 'components/PlayerMeta';
import PlayerProgress from 'components/PlayerProgress';
import PlayerControls from 'components/PlayerControls';
import Text from 'components/base/Text';
import { surahs } from 'assets/data/surahs';
import { reciterImages } from 'assets/data/reciterImages';
import { usePlayer } from 'contexts/PlayerContext';
import { debugLog, getSafeAreaPadding } from 'helpers/BasicHelper';
import { getKnownDuration } from 'services/AudioService';
import useNavigation from 'hooks/navigation';
import { PlayerScreenProps } from 'types/navigation/ScreenProps';

const PlayerScreen = ({ route }: PlayerScreenProps) => {
  const navigation = useNavigation();
  const { surahNumber } = route.params;
  const surah = surahs[surahNumber - 1];
  const {
    isPlaying,
    isBuffering,
    toggle,
    next,
    previous,
    activeSurah,
    saveSpot,
  } = usePlayer();
  const { position, duration: reportedDuration } = useProgress(250);
  const [scrubPosition, setScrubPosition] = useState<number | null>(null);
  const [justSaved, setJustSaved] = useState(false);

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
      <PlayerHeaderButtons
        justSaved={justSaved}
        onClose={() => navigation.goBack()}
        onSaveSpot={handleSaveSpot}
      />

      <PlayerArtwork surah={displaySurah} reciterImage={reciterImage} />

      <PlayerMeta surah={displaySurah} />

      <PlayerProgress
        duration={duration}
        displayPosition={displayPosition}
        reportedDuration={reportedDuration}
        onScrubChange={setScrubPosition}
      />

      <PlayerControls
        isPlaying={isPlaying}
        onPrevious={previous}
        onNext={next}
        onToggle={toggle}
        onSeekBy={seekBy}
      />

      <Text style={styles.bufferingHint}>
        {isBuffering ? 'Buffering…' : ' '}
      </Text>

      <View style={{ height: getSafeAreaPadding(16) }} />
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
  bufferingHint: {
    textAlign: 'center',
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    marginBottom: 8,
  },
});

export default PlayerScreen;

import AsyncStorage from '@react-native-async-storage/async-storage';
import TrackPlayer, {
  AndroidAudioContentType,
  AppKilledPlaybackBehavior,
  Capability,
  IOSCategory,
  IOSCategoryMode,
  IOSCategoryOptions,
  RepeatMode,
} from 'react-native-track-player';
import Constants from 'helpers/Constants';
import { surahs } from 'assets/data/surahs';
import { localAudio } from 'assets/data/localAudio';

let setupDone = false;
let queueLoaded = false;

const PLAYBACK_STATE_KEY = 'quran.lastPlayback';

export interface LastPlayback {
  surahNumber: number;
  position: number;
}

export const setupPlayer = async (): Promise<void> => {
  if (setupDone) return;
  await TrackPlayer.setupPlayer({
    iosCategory: IOSCategory.Playback,
    iosCategoryMode: IOSCategoryMode.SpokenAudio,
    iosCategoryOptions: [IOSCategoryOptions.AllowAirPlay, IOSCategoryOptions.AllowBluetooth],
    androidAudioContentType: AndroidAudioContentType.Speech,
    autoHandleInterruptions: true,
  });
  await TrackPlayer.updateOptions({
    android: {
      appKilledPlaybackBehavior: AppKilledPlaybackBehavior.ContinuePlayback,
    },
    capabilities: [
      Capability.Play,
      Capability.Pause,
      Capability.SkipToNext,
      Capability.SkipToPrevious,
      Capability.SeekTo,
      Capability.Stop,
    ],
    compactCapabilities: [Capability.Play, Capability.Pause],
    progressUpdateEventInterval: 1,
  });
  await TrackPlayer.setRepeatMode(RepeatMode.Off);
  setupDone = true;
};

export const surahAudioUrl = (surahNumber: number): string =>
  `${Constants.AUDIO_BASE_URL}/${surahNumber}.mp3`;

export const isSurahOffline = (surahNumber: number): boolean =>
  localAudio[surahNumber] !== undefined;

const ensureQueueLoaded = async (): Promise<void> => {
  if (queueLoaded) return;
  await setupPlayer();
  await TrackPlayer.reset();
  await TrackPlayer.add(
    surahs.map(surah => ({
      id: String(surah.number),
      // AddTrack's declared type is `string`, but the native module also
      // accepts a bundled asset's numeric id — same as RN's <Image source>.
      url: (localAudio[surah.number] ?? surahAudioUrl(surah.number)) as string,
      title: surah.englishName,
      artist: surah.englishNameTranslation,
    }))
  );
  queueLoaded = true;
};

export const playSurah = async (surahNumber: number): Promise<void> => {
  await ensureQueueLoaded();
  await TrackPlayer.skip(surahNumber - 1);
  await TrackPlayer.play();
};

export const togglePlayback = async (): Promise<void> => {
  const state = await TrackPlayer.getPlaybackState();
  const playing = state.state === 'playing';
  if (playing) {
    await TrackPlayer.pause();
  } else {
    await TrackPlayer.play();
  }
};

export const skipToNext = async (): Promise<void> => {
  await ensureQueueLoaded();
  try {
    await TrackPlayer.skipToNext();
    await TrackPlayer.play();
  } catch {
    // already at the last surah
  }
};

export const skipToPrevious = async (): Promise<void> => {
  await ensureQueueLoaded();
  try {
    await TrackPlayer.skipToPrevious();
    await TrackPlayer.play();
  } catch {
    // already at the first surah
  }
};

/** Called often (progress ticks, backgrounding, pause) — keep it cheap and silent on failure. */
export const saveLastPlayback = async (playback: LastPlayback): Promise<void> => {
  try {
    await AsyncStorage.setItem(PLAYBACK_STATE_KEY, JSON.stringify(playback));
  } catch {
    // best-effort persistence, ignore write failures
  }
};

export const loadLastPlayback = async (): Promise<LastPlayback | null> => {
  try {
    const raw = await AsyncStorage.getItem(PLAYBACK_STATE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (typeof parsed?.surahNumber !== 'number') return null;
    return { surahNumber: parsed.surahNumber, position: parsed.position || 0 };
  } catch {
    return null;
  }
};

/**
 * Loads the queue and seeks to wherever the user last was, without starting
 * playback — used to restore state after the app was killed and reopened.
 */
export const restoreLastPlayback = async (): Promise<LastPlayback | null> => {
  const saved = await loadLastPlayback();
  if (!saved) return null;
  await ensureQueueLoaded();
  await TrackPlayer.skip(saved.surahNumber - 1, saved.position);
  return saved;
};

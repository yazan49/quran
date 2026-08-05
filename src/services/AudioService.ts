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
import { debugLog } from 'helpers/BasicHelper';
import { surahs } from 'assets/data/surahs';
import { localAudio } from 'assets/data/localAudio';
import { durationOverrides } from 'assets/data/durationOverrides';
import { reciterImages } from 'assets/data/reciterImages';

let setupDone = false;
let queueLoaded = false;

const PLAYBACK_STATE_KEY = 'quran.lastPlayback';
const HISTORY_KEY = 'quran.history';
const HISTORY_LIMIT = 50;

export interface LastPlayback {
  surahNumber: number;
  position: number;
}

export interface HistoryEntry {
  id: string;
  /** 'auto' = periodic playback progress (one per surah); 'saved' = explicit "Save spot" tap. */
  type: 'auto' | 'saved';
  surahNumber: number;
  position: number;
  duration: number;
  updatedAt: number;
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

/**
 * Some bundled local files carry a corrupt duration in their own container
 * atoms (see audio-index.js) — the native player reports it verbatim, so we
 * prefer our verified override over whatever the player says for those.
 */
export const getKnownDuration = (surahNumber: number, reported: number): number => {
  const known = durationOverrides[surahNumber] ?? localAudio[surahNumber]?.duration;
  if (known != null && Math.abs(known - reported) > 1) {
    debugLog('AudioService:durationOverride', { surahNumber, reported, known });
  }
  return known ?? reported;
};

const fallbackArtwork = require('../assets/images/app_icon.png');

/** Picked once per app session so a surah's lock-screen artwork stays put across seeks/replays. */
const randomReciterImage = (): string =>
  (reciterImages.length
    ? reciterImages[Math.floor(Math.random() * reciterImages.length)]
    : fallbackArtwork) as string;

const ensureQueueLoaded = async (): Promise<void> => {
  if (queueLoaded) return;
  await setupPlayer();
  await TrackPlayer.reset();
  await TrackPlayer.add(
    surahs.map(surah => {
      const local = localAudio[surah.number];
      return {
        id: String(surah.number),
        // AddTrack's declared type is `string`, but the native module also
        // accepts a bundled asset's numeric id — same as RN's <Image source>.
        // Local files must carry their real extension (see audio-index.js)
        // — the native extractor picks its demuxer from it, and a mismatch
        // (e.g. fragmented-MP4 saved as ".mp3") misparses duration/seeking.
        url: (local?.module ?? surahAudioUrl(surah.number)) as string,
        title: surah.englishName,
        artist: surah.englishNameTranslation,
        artwork: randomReciterImage(),
      };
    })
  );
  queueLoaded = true;
};

export const playSurah = async (surahNumber: number): Promise<void> => {
  await ensureQueueLoaded();
  await TrackPlayer.skip(surahNumber - 1);
  await TrackPlayer.play();
};

/** Resumes a surah from a saved position — used by the History screen. */
export const resumeSurah = async (surahNumber: number, position: number): Promise<void> => {
  await ensureQueueLoaded();
  await TrackPlayer.skip(surahNumber - 1, position);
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

/** Looks up the last saved position for a surah from history, defaulting to the start. */
const getSavedPosition = async (surahNumber: number): Promise<number> => {
  const history = await loadHistory();
  return history.find(item => item.id === `auto-${surahNumber}`)?.position ?? 0;
};

/** Resumes the newly active track from its saved position instead of 0 — used after skipping. */
const resumeActiveTrack = async (): Promise<void> => {
  const track = await TrackPlayer.getActiveTrack();
  if (track) {
    const position = await getSavedPosition(Number(track.id));
    if (position > 0) await TrackPlayer.seekTo(position);
  }
  await TrackPlayer.play();
};

export const skipToNext = async (): Promise<void> => {
  await ensureQueueLoaded();
  try {
    await TrackPlayer.skipToNext();
    await resumeActiveTrack();
  } catch {
    // already at the last surah
  }
};

export const skipToPrevious = async (): Promise<void> => {
  await ensureQueueLoaded();
  try {
    await TrackPlayer.skipToPrevious();
    await resumeActiveTrack();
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

/**
 * Serializes reads-modify-writes to the history key. Without this, two saves
 * firing close together (e.g. a "Save spot" tap landing the same instant as
 * the periodic auto-save tick) each read the same stale list and one's write
 * clobbers the other's.
 */
let historyWriteQueue: Promise<unknown> = Promise.resolve();
const withHistoryLock = (task: () => Promise<void>): Promise<void> => {
  const next = historyWriteQueue.then(task, task);
  historyWriteQueue = next.catch(() => undefined);
  return next;
};

/** Called often (progress ticks, backgrounding, pause) — keeps one auto entry per surah. */
export const saveHistoryEntry = (
  entry: Omit<HistoryEntry, 'id' | 'type' | 'updatedAt'>
): Promise<void> =>
  withHistoryLock(async () => {
    try {
      const id = `auto-${entry.surahNumber}`;
      const list = await loadHistory();
      const withoutCurrent = list.filter(item => item.id !== id);
      const next = [
        { ...entry, id, type: 'auto' as const, updatedAt: Date.now() },
        ...withoutCurrent,
      ].slice(0, HISTORY_LIMIT);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // best-effort persistence, ignore write failures
    }
  });

/** Explicit "Save spot" tap from the player — adds a standalone bookmark, doesn't replace the auto entry. */
export const saveSpot = (
  entry: Omit<HistoryEntry, 'id' | 'type' | 'updatedAt'>
): Promise<void> =>
  withHistoryLock(async () => {
    try {
      const id = `saved-${entry.surahNumber}-${Date.now()}`;
      const list = await loadHistory();
      const next = [
        { ...entry, id, type: 'saved' as const, updatedAt: Date.now() },
        ...list,
      ].slice(0, HISTORY_LIMIT);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // best-effort persistence, ignore write failures
    }
  });

/** Fills in `id`/`type` for entries saved before those fields existed. */
const normalizeHistoryEntry = (item: Partial<HistoryEntry>): HistoryEntry => ({
  id: item.id ?? `auto-${item.surahNumber}`,
  type: item.type ?? 'auto',
  surahNumber: item.surahNumber ?? 0,
  position: item.position ?? 0,
  duration: item.duration ?? 0,
  updatedAt: item.updatedAt ?? 0,
});

export const loadHistory = async (): Promise<HistoryEntry[]> => {
  try {
    const raw = await AsyncStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeHistoryEntry) : [];
  } catch {
    return [];
  }
};

export const removeHistoryEntry = (id: string): Promise<void> =>
  withHistoryLock(async () => {
    try {
      const list = await loadHistory();
      const next = list.filter(item => item.id !== id);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(next));
    } catch {
      // best-effort persistence, ignore write failures
    }
  });

export const clearHistory = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
  } catch {
    // best-effort persistence, ignore write failures
  }
};

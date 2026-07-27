import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AppState } from 'react-native';
import TrackPlayer, {
  Event,
  State,
  useTrackPlayerEvents,
} from 'react-native-track-player';
import { surahs, Surah } from 'assets/data/surahs';
import { debugLog } from 'helpers/BasicHelper';
import {
  getKnownDuration,
  playSurah,
  resumeSurah,
  restoreLastPlayback,
  saveHistoryEntry,
  saveLastPlayback,
  saveSpot as saveSpotEntry,
  setupPlayer,
  skipToNext,
  skipToPrevious,
  togglePlayback,
} from 'services/AudioService';

interface PlayerContextValue {
  activeSurah: Surah | null;
  isPlaying: boolean;
  isBuffering: boolean;
  play: (surahNumber: number) => Promise<void>;
  resume: (surahNumber: number, position: number) => Promise<void>;
  toggle: () => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
  saveSpot: () => Promise<void>;
}

const PlayerContext = createContext<PlayerContextValue | undefined>(undefined);

const EVENTS = [
  Event.PlaybackState,
  Event.PlaybackActiveTrackChanged,
  Event.PlaybackProgressUpdated,
  Event.PlaybackQueueEnded,
  Event.PlaybackError,
];

/** How often (seconds) we persist position while playing — cheap, but no need every tick. */
const SAVE_INTERVAL_SECONDS = 5;

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeSurahNumber, setActiveSurahNumber] = useState<number | null>(null);
  const [playbackState, setPlaybackState] = useState<State | null>(null);
  const lastSaveRef = useRef(0);

  const persistNow = useCallback(
    async (position: number, duration: number) => {
      if (!activeSurahNumber) return;
      lastSaveRef.current = Date.now();
      await Promise.all([
        saveLastPlayback({ surahNumber: activeSurahNumber, position }),
        saveHistoryEntry({
          surahNumber: activeSurahNumber,
          position,
          duration: getKnownDuration(activeSurahNumber, duration),
        }),
      ]);
    },
    [activeSurahNumber]
  );

  useTrackPlayerEvents(EVENTS, async event => {
    if (event.type === Event.PlaybackState) {
      setPlaybackState(event.state);
      if (event.state === State.Paused) {
        const { position, duration } = await TrackPlayer.getProgress();
        persistNow(position, duration);
      }
    }
    if (event.type === Event.PlaybackActiveTrackChanged) {
      const track = await TrackPlayer.getActiveTrack();
      debugLog('PlayerContext:ActiveTrackChanged', {
        lastIndex: event.lastIndex,
        lastPosition: event.lastPosition,
        lastTrackId: event.lastTrack?.id,
        lastTrackDuration: event.lastTrack?.duration,
        newIndex: event.index,
        newTrackId: track?.id,
      });
      // The periodic save can be up to SAVE_INTERVAL_SECONDS stale — catch the
      // outgoing surah's true final position here so switching tracks (skip,
      // auto-advance) doesn't leave its history entry behind.
      if (event.lastTrack?.id != null && event.lastPosition != null) {
        const lastSurahNumber = Number(event.lastTrack.id);
        saveHistoryEntry({
          surahNumber: lastSurahNumber,
          position: event.lastPosition,
          duration: getKnownDuration(lastSurahNumber, event.lastTrack.duration ?? event.lastPosition),
        });
      }
      setActiveSurahNumber(track ? Number(track.id) : null);
    }
    if (event.type === Event.PlaybackQueueEnded) {
      debugLog('PlayerContext:QueueEnded', { track: event.track, position: event.position });
      if (activeSurahNumber) {
        saveHistoryEntry({
          surahNumber: activeSurahNumber,
          position: event.position,
          duration: getKnownDuration(activeSurahNumber, event.position),
        });
      }
    }
    if (event.type === Event.PlaybackError) {
      debugLog('PlayerContext:PlaybackError', { code: event.code, message: event.message });
    }
    if (event.type === Event.PlaybackProgressUpdated) {
      const now = Date.now();
      if (now - lastSaveRef.current >= SAVE_INTERVAL_SECONDS * 1000) {
        lastSaveRef.current = now;
        if (activeSurahNumber) {
          saveLastPlayback({ surahNumber: activeSurahNumber, position: event.position });
          saveHistoryEntry({
            surahNumber: activeSurahNumber,
            position: event.position,
            duration: getKnownDuration(activeSurahNumber, event.duration),
          });
        }
      }
    }
  });

  useEffect(() => {
    setupPlayer().then(async () => {
      const restored = await restoreLastPlayback();
      if (restored) {
        setActiveSurahNumber(restored.surahNumber);
      }
      const state = await TrackPlayer.getPlaybackState();
      setPlaybackState(state.state);
    });
  }, []);

  useEffect(() => {
    // Save on every transition, not just going to background: locking the
    // screen suspends JS timers much harder than merely switching apps does
    // (even with background-audio mode), so the periodic in-app save can go
    // quiet while the screen's off. Catching 'active' too means unlocking
    // re-syncs the real position immediately, before the app can get killed.
    const subscription = AppState.addEventListener('change', async () => {
      try {
        const { position, duration } = await TrackPlayer.getProgress();
        persistNow(position, duration);
      } catch {
        // player may not be initialized yet — nothing to persist
      }
    });
    return () => subscription.remove();
  }, [persistNow]);

  const value = useMemo<PlayerContextValue>(
    () => ({
      activeSurah: activeSurahNumber ? surahs[activeSurahNumber - 1] ?? null : null,
      isPlaying: playbackState === State.Playing,
      isBuffering: playbackState === State.Buffering || playbackState === State.Loading,
      play: async surahNumber => {
        setActiveSurahNumber(surahNumber);
        await playSurah(surahNumber);
      },
      resume: async (surahNumber, position) => {
        setActiveSurahNumber(surahNumber);
        await resumeSurah(surahNumber, position);
      },
      toggle: togglePlayback,
      next: skipToNext,
      previous: skipToPrevious,
      saveSpot: async () => {
        if (!activeSurahNumber) return;
        const { position, duration } = await TrackPlayer.getProgress();
        await saveSpotEntry({
          surahNumber: activeSurahNumber,
          position,
          duration: getKnownDuration(activeSurahNumber, duration),
        });
      },
    }),
    [activeSurahNumber, playbackState]
  );

  return <PlayerContext.Provider value={value}>{children}</PlayerContext.Provider>;
};

export const usePlayer = (): PlayerContextValue => {
  const ctx = useContext(PlayerContext);
  if (!ctx) throw new Error('usePlayer must be used within a PlayerProvider');
  return ctx;
};

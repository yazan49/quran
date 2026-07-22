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
import {
  playSurah,
  restoreLastPlayback,
  saveLastPlayback,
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
  toggle: () => Promise<void>;
  next: () => Promise<void>;
  previous: () => Promise<void>;
}

const PlayerContext = createContext<PlayerContextValue | undefined>(undefined);

const EVENTS = [
  Event.PlaybackState,
  Event.PlaybackActiveTrackChanged,
  Event.PlaybackProgressUpdated,
];

/** How often (seconds) we persist position while playing — cheap, but no need every tick. */
const SAVE_INTERVAL_SECONDS = 5;

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeSurahNumber, setActiveSurahNumber] = useState<number | null>(null);
  const [playbackState, setPlaybackState] = useState<State | null>(null);
  const lastSaveRef = useRef(0);

  const persistNow = useCallback(
    async (position: number) => {
      if (!activeSurahNumber) return;
      lastSaveRef.current = Date.now();
      await saveLastPlayback({ surahNumber: activeSurahNumber, position });
    },
    [activeSurahNumber]
  );

  useTrackPlayerEvents(EVENTS, async event => {
    if (event.type === Event.PlaybackState) {
      setPlaybackState(event.state);
      if (event.state === State.Paused) {
        const { position } = await TrackPlayer.getProgress();
        persistNow(position);
      }
    }
    if (event.type === Event.PlaybackActiveTrackChanged) {
      const track = await TrackPlayer.getActiveTrack();
      setActiveSurahNumber(track ? Number(track.id) : null);
    }
    if (event.type === Event.PlaybackProgressUpdated) {
      const now = Date.now();
      if (now - lastSaveRef.current >= SAVE_INTERVAL_SECONDS * 1000) {
        lastSaveRef.current = now;
        if (activeSurahNumber) {
          saveLastPlayback({ surahNumber: activeSurahNumber, position: event.position });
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
    const subscription = AppState.addEventListener('change', async nextState => {
      if (nextState === 'background' || nextState === 'inactive') {
        try {
          const { position } = await TrackPlayer.getProgress();
          persistNow(position);
        } catch {
          // player may not be initialized yet — nothing to persist
        }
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
      toggle: togglePlayback,
      next: skipToNext,
      previous: skipToPrevious,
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

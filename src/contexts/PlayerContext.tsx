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
import { isSurahListenComplete, markSurahCompleted, recordListenedSeconds } from 'services/StatsService';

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
/**
 * How often (seconds) we flush accumulated listened-seconds to AsyncStorage.
 * Coarser than the position save on purpose: resume position needs to stay
 * tight (losing it mid-session is the exact bug this app used to have), but
 * the listening-time chart only needs day-level accuracy, so there's nothing
 * to buy by writing it as often — worst case on a hard kill is losing under
 * a minute of stats, and pause/background/track-change already flush it
 * immediately regardless of this timer.
 */
const STATS_FLUSH_INTERVAL_SECONDS = 60;

export const PlayerProvider = ({ children }: { children: React.ReactNode }) => {
  const [activeSurahNumber, setActiveSurahNumber] = useState<number | null>(null);
  const [playbackState, setPlaybackState] = useState<State | null>(null);
  const lastSaveRef = useRef(0);
  const lastStatsFlushRef = useRef(0);
  // Wall-clock timestamp of the last progress tick while playing — used to
  // accumulate real listened seconds. null whenever not actively playing, so
  // a pause/seek/track-change gap is never counted as listened time.
  const lastProgressAtRef = useRef<number | null>(null);
  // Seconds listened since the last flush — kept in memory and only written
  // to AsyncStorage at the same cadence as position saves. Progress ticks
  // fire ~1/sec while playing, and a full read-modify-write of the stats
  // blob on every single tick is a real bridge+disk cost over a long
  // (especially background/car) listening session — batch it instead.
  const pendingListenedSecondsRef = useRef(0);
  // True once the *current* active track has actually received a real
  // progress tick. A track can be "active" without ever having played —
  // restoreLastPlayback() seeks the queue to a saved position on cold start
  // but never presses play, so if the user switches away before pressing
  // play themselves, PlaybackActiveTrackChanged's lastPosition can report a
  // stale/zero value for a track that was cued but never actually ran. Only
  // trust that event's lastPosition once we've confirmed real playback.
  const hasProgressedRef = useRef(false);

  const flushListenedSeconds = useCallback(() => {
    lastStatsFlushRef.current = Date.now();
    const seconds = pendingListenedSecondsRef.current;
    if (seconds > 0) {
      pendingListenedSecondsRef.current = 0;
      recordListenedSeconds(seconds);
    }
  }, []);

  const persistNow = useCallback(
    async (position: number, duration: number) => {
      flushListenedSeconds();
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
    [activeSurahNumber, flushListenedSeconds]
  );

  useTrackPlayerEvents(EVENTS, async event => {
    if (event.type === Event.PlaybackState) {
      setPlaybackState(event.state);
      if (event.state !== State.Playing) {
        lastProgressAtRef.current = null;
      }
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
      // auto-advance) doesn't leave its history entry behind. Only trust
      // lastPosition if we actually saw this track play (hasProgressedRef) or
      // it's reporting something non-trivial — guards against a cued-but-
      // never-played track (see restoreLastPlayback) reporting a stale/zero
      // position here and clobbering its real saved progress.
      if (
        event.lastTrack?.id != null &&
        event.lastPosition != null &&
        (hasProgressedRef.current || event.lastPosition > 2)
      ) {
        const lastSurahNumber = Number(event.lastTrack.id);
        const lastDuration = getKnownDuration(lastSurahNumber, event.lastTrack.duration ?? event.lastPosition);
        saveHistoryEntry({
          surahNumber: lastSurahNumber,
          position: event.lastPosition,
          duration: lastDuration,
        });
        if (isSurahListenComplete(event.lastPosition, lastDuration)) {
          markSurahCompleted(lastSurahNumber);
        }
      }
      hasProgressedRef.current = false;
      flushListenedSeconds();
      setActiveSurahNumber(track ? Number(track.id) : null);
    }
    if (event.type === Event.PlaybackQueueEnded) {
      debugLog('PlayerContext:QueueEnded', { track: event.track, position: event.position });
      flushListenedSeconds();
      if (activeSurahNumber) {
        const duration = getKnownDuration(activeSurahNumber, event.position);
        saveHistoryEntry({
          surahNumber: activeSurahNumber,
          position: event.position,
          duration,
        });
        // The queue only ends after the very last surah in it finishes
        // naturally — always the true end of that surah, so no ratio check.
        markSurahCompleted(activeSurahNumber);
      }
    }
    if (event.type === Event.PlaybackError) {
      debugLog('PlayerContext:PlaybackError', { code: event.code, message: event.message });
    }
    if (event.type === Event.PlaybackProgressUpdated) {
      hasProgressedRef.current = true;
      const now = Date.now();
      if (playbackState === State.Playing && lastProgressAtRef.current != null) {
        const deltaSeconds = (now - lastProgressAtRef.current) / 1000;
        // Guard against a stale ref spanning a background gap or cold resume
        // (ticks fire ~1/sec while playing) — only count plausible small gaps.
        if (deltaSeconds > 0 && deltaSeconds < 5) {
          pendingListenedSecondsRef.current += deltaSeconds;
        }
      }
      lastProgressAtRef.current = now;
      if (now - lastStatsFlushRef.current >= STATS_FLUSH_INTERVAL_SECONDS * 1000) {
        lastStatsFlushRef.current = now;
        flushListenedSeconds();
      }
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

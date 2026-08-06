import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'helpers/Constants';
import translate from 'helpers/translate';

const LISTENING_STATS_KEY = 'quran.listeningStats';
const KHATMA_PROGRESS_KEY = 'quran.khatmaProgress';
const KHATMA_HISTORY_KEY = 'quran.khatmaHistory';
const FIRST_LISTEN_KEY = 'quran.firstListenAt';

const TOTAL_SURAHS = 114;
/** A surah counts as "listened through" once playback passes this fraction of its duration. */
const COMPLETE_THRESHOLD = 0.98;

export interface KhatmaEntry {
  id: string;
  startedAt: number;
  completedAt: number;
}

export interface KhatmaProgress {
  completedSurahs: number[];
  cycleStartedAt: number;
}

const dateKey = (at: number): string => {
  const d = new Date(at);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

/** First-ever playback timestamp — the anchor for a user's very first (in-progress) khatma cycle. */
export const ensureFirstListenAnchor = async (): Promise<number> => {
  try {
    const raw = await AsyncStorage.getItem(FIRST_LISTEN_KEY);
    if (raw) return Number(raw);
  } catch {
    // fall through to minting a fresh anchor
  }
  const now = Date.now();
  try {
    await AsyncStorage.setItem(FIRST_LISTEN_KEY, String(now));
  } catch {
    // best-effort persistence, ignore write failures
  }
  return now;
};

let listeningWriteQueue: Promise<unknown> = Promise.resolve();

/** Called on every progress tick while playing — keep it cheap, seconds are small deltas. */
export const recordListenedSeconds = (seconds: number, at: number = Date.now()): Promise<void> => {
  const task = async () => {
    try {
      const raw = await AsyncStorage.getItem(LISTENING_STATS_KEY);
      const stats: Record<string, number> = raw ? JSON.parse(raw) : {};
      const key = dateKey(at);
      stats[key] = (stats[key] ?? 0) + seconds;
      await AsyncStorage.setItem(LISTENING_STATS_KEY, JSON.stringify(stats));
    } catch {
      // best-effort persistence, ignore write failures
    }
  };
  const next = listeningWriteQueue.then(task, task);
  listeningWriteQueue = next.catch(() => undefined);
  return next;
};

/** Seconds listened per calendar day (`YYYY-MM-DD`). */
export const getListeningStats = async (): Promise<Record<string, number>> => {
  try {
    const raw = await AsyncStorage.getItem(LISTENING_STATS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

export const getKhatmaProgress = async (): Promise<KhatmaProgress> => {
  try {
    const raw = await AsyncStorage.getItem(KHATMA_PROGRESS_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // fall through to a fresh cycle
  }
  const cycleStartedAt = await ensureFirstListenAnchor();
  return { completedSurahs: [], cycleStartedAt };
};

export const getKhatmaHistory = async (): Promise<KhatmaEntry[]> => {
  try {
    const raw = await AsyncStorage.getItem(KHATMA_HISTORY_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
};

let khatmaWriteQueue: Promise<unknown> = Promise.resolve();

/** Deletes one entry from khatma history (e.g. a mistaken manual "mark complete") — doesn't touch the current in-progress cycle. */
export const removeKhatmaHistoryEntry = (id: string): Promise<void> => {
  const task = async (): Promise<void> => {
    const history = await getKhatmaHistory();
    await AsyncStorage.setItem(KHATMA_HISTORY_KEY, JSON.stringify(history.filter(entry => entry.id !== id)));
  };
  const next = khatmaWriteQueue.then(task, task);
  khatmaWriteQueue = next.catch(() => undefined);
  return next;
};

/** Writes a finished cycle to history and starts a fresh, empty one. */
const finalizeKhatma = async (cycleStartedAt: number, at: number): Promise<KhatmaEntry> => {
  const history = await getKhatmaHistory();
  const entry: KhatmaEntry = {
    id: `khatma-${at}`,
    startedAt: cycleStartedAt,
    completedAt: at,
  };
  await AsyncStorage.setItem(KHATMA_HISTORY_KEY, JSON.stringify([entry, ...history]));
  await AsyncStorage.setItem(KHATMA_PROGRESS_KEY, JSON.stringify({ completedSurahs: [], cycleStartedAt: at }));
  return entry;
};

/**
 * Marks a surah as listened-through in the current khatma cycle (any order —
 * finishing all 114 surahs since the last khatma is what counts). Once the
 * 114th distinct surah lands, finalizes the cycle into history and starts a
 * fresh one. Returns whether this call just completed a khatma.
 */
export const markSurahCompleted = (surahNumber: number, at: number = Date.now()): Promise<boolean> => {
  const task = async (): Promise<boolean> => {
    try {
      const progress = await getKhatmaProgress();
      if (progress.completedSurahs.includes(surahNumber)) return false;

      const completedSurahs = [...progress.completedSurahs, surahNumber];
      if (completedSurahs.length >= TOTAL_SURAHS) {
        await finalizeKhatma(progress.cycleStartedAt, at);
        return true;
      }

      await AsyncStorage.setItem(KHATMA_PROGRESS_KEY, JSON.stringify({ ...progress, completedSurahs }));
      return false;
    } catch {
      return false;
    }
  };
  const next = khatmaWriteQueue.then(task, task);
  khatmaWriteQueue = next.catch(() => false);
  return next;
};

/**
 * Manual override for "I finished a khatma" — covers listening/reading
 * outside the app (or correcting a miss) that the automatic per-surah
 * tracker can't see. Closes out the current cycle regardless of how many
 * surahs it has logged and starts a fresh one from now.
 */
export const completeKhatmaManually = (at: number = Date.now()): Promise<KhatmaEntry> => {
  const task = async (): Promise<KhatmaEntry> => {
    const progress = await getKhatmaProgress();
    return finalizeKhatma(progress.cycleStartedAt, at);
  };
  const next = khatmaWriteQueue.then(task, task);
  khatmaWriteQueue = next.catch(() => undefined);
  return next;
};

/** Whether reaching `position` out of `duration` counts as having listened through the surah. */
export const isSurahListenComplete = (position: number, duration: number): boolean =>
  duration > 0 && position / duration >= COMPLETE_THRESHOLD;

export type StatsRange = 'day' | 'week' | 'month';

export interface StatsBucket {
  key: string;
  label: string;
  /** A fuller version of `label` for prose (e.g. subtitle text) — axis labels stay compact. */
  fullLabel: string;
  minutes: number;
}

const DAY_MS = 24 * 60 * 60 * 1000;

const startOfDay = (at: number): Date => {
  const d = new Date(at);
  d.setHours(0, 0, 0, 0);
  return d;
};

/** Buckets raw per-day seconds into the last 7 days / 6 weeks / 6 months, oldest first. */
export const aggregateListeningStats = (
  stats: Record<string, number>,
  range: StatsRange,
  now: number = Date.now()
): StatsBucket[] => {
  const isArabic = Constants.language === 'ar';
  const locale = isArabic ? 'ar' : undefined;

  if (range === 'day') {
    const buckets: StatsBucket[] = [];
    for (let i = 6; i >= 0; i--) {
      const at = startOfDay(now).getTime() - i * DAY_MS;
      const d = new Date(at);
      buckets.push({
        key: dateKey(at),
        label: d.toLocaleDateString(locale, { weekday: 'short' }).slice(0, isArabic ? 3 : 2),
        fullLabel: i === 0 ? translate('today') : d.toLocaleDateString(locale, { weekday: 'long' }),
        minutes: (stats[dateKey(at)] ?? 0) / 60,
      });
    }
    return buckets;
  }

  if (range === 'week') {
    const buckets: StatsBucket[] = [];
    const todayStart = startOfDay(now).getTime();
    for (let w = 5; w >= 0; w--) {
      const weekStart = todayStart - w * 7 * DAY_MS - 6 * DAY_MS;
      let seconds = 0;
      for (let d = 0; d < 7; d++) {
        seconds += stats[dateKey(weekStart + d * DAY_MS)] ?? 0;
      }
      const weekLabel = new Date(weekStart).toLocaleDateString(locale, { month: 'short', day: 'numeric' });
      buckets.push({
        key: `wk-${weekStart}`,
        label: weekLabel,
        fullLabel: translate('weekOf', weekLabel),
        minutes: seconds / 60,
      });
    }
    return buckets;
  }

  const buckets: StatsBucket[] = [];
  const anchor = new Date(now);
  for (let m = 5; m >= 0; m--) {
    const monthDate = new Date(anchor.getFullYear(), anchor.getMonth() - m, 1);
    const year = monthDate.getFullYear();
    const month = monthDate.getMonth();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let seconds = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      seconds += stats[key] ?? 0;
    }
    buckets.push({
      key: `mo-${year}-${month}`,
      label: monthDate.toLocaleDateString(locale, { month: 'short' }),
      fullLabel: monthDate.toLocaleDateString(locale, { month: 'long', year: 'numeric' }),
      minutes: seconds / 60,
    });
  }
  return buckets;
};

export const debugLog = (tag: string, payload?: unknown): void => {
  if (!__DEV__) return;
  console.log(`[${tag}]`, payload ?? '');
};

/** Formats seconds as `m:ss`, or `h:mm:ss` once the hour mark is reached. */
export const formatDuration = (seconds: number): string => {
  if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
  const total = Math.floor(seconds);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }
  return `${m}:${s.toString().padStart(2, '0')}`;
};

/** Formats a timestamp as `Today` or a short date (`Jul 26, 2026`) for history entries. */
export const formatHistoryDate = (timestamp: number): string => {
  const date = new Date(timestamp);
  const isToday = date.toDateString() === new Date().toDateString();
  if (isToday) return 'Today';
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/** Arabic diacritics (harakat/tashkeel) + tatweel, stripped for forgiving search matches. */
const ARABIC_DIACRITICS = /[ؐ-ًؚ-ٟۖ-ۜ۟-۪ۨ-ۭـ]/g;

/** Normalizes Arabic text for search: strips diacritics and folds alef/yaa/taa-marbuta variants. */
export const normalizeArabic = (text: string): string =>
  text
    .replace(ARABIC_DIACRITICS, '')
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();

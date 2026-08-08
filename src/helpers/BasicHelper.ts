import Constants from 'helpers/Constants';
import translate from 'helpers/translate';

export const debugLog = (tag: string, payload?: unknown): void => {
  if (!__DEV__) return;
  console.log(`[${tag}]`, payload ?? '');
};

/**
 * Picks the padding to use for a safe-area edge: the device's actual inset
 * when it has one (ignoring `designPadding`, since the inset already clears
 * the notch/home-indicator), the design fallback when it doesn't, or the sum
 * of both when `force` is true.
 */
export const getSafeAreaPadding = (
  designPadding: number = 0,
  top: boolean = false,
  force: boolean = false
): number => {
  const safeAreaPadding = top ? Constants.safeAreaView?.top : Constants.safeAreaView?.bottom;
  if (safeAreaPadding && !force) return safeAreaPadding;
  if (!safeAreaPadding && designPadding && !force) return designPadding;
  return (safeAreaPadding ?? 0) + designPadding;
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
  if (isToday) return translate('today');
  return date.toLocaleDateString(Constants.language === 'ar' ? 'ar' : undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
};

/** Arabic diacritics (harakat/tashkeel) + tatweel, stripped for forgiving search matches. */
const ARABIC_DIACRITICS = /[ؐ-ًؚ-ٟۖ-ۜ۟-۪ۨ-ۭـ]/g;

/** Strips harakat/tashkeel for plain, unvocalized display text. */
export const stripTashkeel = (text: string): string =>
  text.replace(ARABIC_DIACRITICS, '');

/** Normalizes Arabic text for search: strips diacritics and folds alef/yaa/taa-marbuta variants. */
export const normalizeArabic = (text: string): string =>
  stripTashkeel(text)
    .replace(/[إأآا]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .trim();

/**
 * Gregorian → Hijri conversion (tabular/civil Islamic calendar, Kuwaiti
 * algorithm). Hermes' bundled ICU data doesn't include non-Gregorian
 * calendars, so `Intl.DateTimeFormat(..., { calendar: 'islamic' })` silently
 * falls back to Gregorian on-device — this computes it directly instead.
 * Accurate to within a day of the Umm al-Qura calendar most apps use.
 */
const HIJRI_MONTHS_EN = [
  'Muharram',
  'Safar',
  "Rabi' al-Awwal",
  "Rabi' al-Thani",
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  "Sha'ban",
  'Ramadan',
  'Shawwal',
  "Dhu al-Qi'dah",
  'Dhu al-Hijjah',
];

const HIJRI_MONTHS_AR = [
  'محرم',
  'صفر',
  'ربيع الأول',
  'ربيع الآخر',
  'جمادى الأولى',
  'جمادى الآخرة',
  'رجب',
  'شعبان',
  'رمضان',
  'شوال',
  'ذو القعدة',
  'ذو الحجة',
];

export interface HijriDateParts {
  day: number;
  month: number; // 1-12
  year: number;
}

/**
 * The pure tabular (civil) calendar this algorithm computes runs ~1 day
 * ahead of the Umm al-Qura / moon-sighting-based calendar most people
 * actually follow — this is the standard fixed correction apps apply to
 * line back up with it. Not exact for every month (real moon sighting can
 * still shift a day either way), but matches on the vast majority of days.
 */
const HIJRI_ADJUSTMENT_DAYS = -1;

export const getHijriParts = (date: Date): HijriDateParts => {
  const gy = date.getFullYear();
  const gm = date.getMonth() + 1;
  const gd = date.getDate();

  const jd =
    Math.floor((1461 * (gy + 4800 + Math.floor((gm - 14) / 12))) / 4) +
    Math.floor((367 * (gm - 2 - 12 * Math.floor((gm - 14) / 12))) / 12) -
    Math.floor((3 * Math.floor((gy + 4900 + Math.floor((gm - 14) / 12)) / 100)) / 4) +
    gd -
    32075 +
    HIJRI_ADJUSTMENT_DAYS;

  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;

  return { day, month, year };
};

export const formatHijriDate = (date: Date, isArabic: boolean): string => {
  const { day, month, year } = getHijriParts(date);
  const monthName = (isArabic ? HIJRI_MONTHS_AR : HIJRI_MONTHS_EN)[month - 1];
  return isArabic ? `${day} ${monthName} ${year}هـ` : `${day} ${monthName} ${year} AH`;
};

/**
 * The White Days (Ayyam al-Beed) — 13th, 14th, 15th of every Hijri month —
 * are a recommended (sunnah) fast. Returns a reminder on the 12th (fast
 * starts tomorrow) and a day-count badge during the 3 fasting days, null
 * otherwise.
 */
export const getWhiteDaysBadge = (hijriDay: number, isArabic: boolean): string | null => {
  if (hijriDay === 12) {
    return isArabic ? 'الأيام البيض تبدأ غدًا، لا تنسَ الصيام' : "White Days begin tomorrow — don't forget to fast";
  }
  if (hijriDay >= 13 && hijriDay <= 15) {
    const dayNumber = hijriDay - 12;
    return isArabic ? `الأيام البيض · اليوم ${dayNumber} من 3` : `White Days · Day ${dayNumber} of 3`;
  }
  return null;
};

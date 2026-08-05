export interface JuzStart {
  juz: number;
  surahNumber: number;
  ayah: number;
}

/** Standard (Uthmani) 30-juz division — each entry is where that juz begins. */
export const juzStarts: JuzStart[] = [
  { juz: 1, surahNumber: 1, ayah: 1 },
  { juz: 2, surahNumber: 2, ayah: 142 },
  { juz: 3, surahNumber: 2, ayah: 253 },
  { juz: 4, surahNumber: 3, ayah: 92 },
  { juz: 5, surahNumber: 4, ayah: 24 },
  { juz: 6, surahNumber: 4, ayah: 148 },
  { juz: 7, surahNumber: 5, ayah: 82 },
  { juz: 8, surahNumber: 6, ayah: 111 },
  { juz: 9, surahNumber: 7, ayah: 88 },
  { juz: 10, surahNumber: 8, ayah: 41 },
  { juz: 11, surahNumber: 9, ayah: 93 },
  { juz: 12, surahNumber: 11, ayah: 6 },
  { juz: 13, surahNumber: 12, ayah: 53 },
  { juz: 14, surahNumber: 15, ayah: 1 },
  { juz: 15, surahNumber: 17, ayah: 1 },
  { juz: 16, surahNumber: 18, ayah: 75 },
  { juz: 17, surahNumber: 21, ayah: 1 },
  { juz: 18, surahNumber: 23, ayah: 1 },
  { juz: 19, surahNumber: 25, ayah: 21 },
  { juz: 20, surahNumber: 27, ayah: 56 },
  { juz: 21, surahNumber: 29, ayah: 46 },
  { juz: 22, surahNumber: 33, ayah: 31 },
  { juz: 23, surahNumber: 36, ayah: 28 },
  { juz: 24, surahNumber: 39, ayah: 32 },
  { juz: 25, surahNumber: 41, ayah: 47 },
  { juz: 26, surahNumber: 46, ayah: 1 },
  { juz: 27, surahNumber: 51, ayah: 31 },
  { juz: 28, surahNumber: 58, ayah: 1 },
  { juz: 29, surahNumber: 67, ayah: 1 },
  { juz: 30, surahNumber: 78, ayah: 1 },
];

const SURAH_COUNT = 114;

/**
 * The juz each surah's ayah 1 falls into — e.g. Al-Baqara (2) opens in Juz 1
 * even though it runs through Juz 3, since Juz 2 and 3 both start mid-surah.
 * A surah-level list headers a juz whenever this value changes between
 * consecutive surahs; juz that never contain a surah's ayah 1 (like Juz 2)
 * simply never get a header of their own.
 */
export const startJuzBySurah: Record<number, number> = (() => {
  const result: Record<number, number> = {};
  let juzIndex = 0;
  for (let surahNumber = 1; surahNumber <= SURAH_COUNT; surahNumber++) {
    while (
      juzIndex + 1 < juzStarts.length &&
      (juzStarts[juzIndex + 1].surahNumber < surahNumber ||
        (juzStarts[juzIndex + 1].surahNumber === surahNumber && juzStarts[juzIndex + 1].ayah === 1))
    ) {
      juzIndex++;
    }
    result[surahNumber] = juzStarts[juzIndex].juz;
  }
  return result;
})();

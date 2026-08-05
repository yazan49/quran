const Constants = {
  /**
   * Base URL used to resolve a surah's audio file: `${AUDIO_BASE_URL}/{number}.mp3`.
   * Swap this for your own CDN/reciter once you have one — everything else
   * (player, queue, lock-screen controls) is already wired against it.
   */
  AUDIO_BASE_URL: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy',
  safeAreaView: undefined as { top: number; bottom: number } | undefined,
  /** Kept in sync by LanguageContext — lets `translate()` and other non-component code read the active language without a hook. */
  language: 'en' as 'en' | 'ar',
};

export default Constants;

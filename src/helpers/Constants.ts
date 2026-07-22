const Constants = {
  /**
   * Base URL used to resolve a surah's audio file: `${AUDIO_BASE_URL}/{number}.mp3`.
   * Swap this for your own CDN/reciter once you have one — everything else
   * (player, queue, lock-screen controls) is already wired against it.
   */
  AUDIO_BASE_URL: 'https://cdn.islamic.network/quran/audio-surah/128/ar.alafasy',
};

export default Constants;

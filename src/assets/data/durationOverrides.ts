/**
 * Manual duration overrides for surahs that report a wrong duration from
 * their remote stream (no bundled local file to verify with `afinfo` — see
 * src/config/audio-index.js for how bundled files get their duration
 * verified automatically).
 *
 * If a surah's displayed duration is wrong or flickers (e.g. jumping from
 * 32:01 to 31:00 mid-playback), add its real duration here in seconds.
 */
export const durationOverrides: Partial<Record<number, number>> = {};

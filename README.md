# Quran

React Native (0.84, New Architecture) Quran audio player — full mushaf list, background playback with lock-screen controls, offline audio for the first 11 surahs, listening history with resume, light/dark theming, and Arabic/English UI.

## Stack

- React Native 0.84 + TypeScript
- `react-native-track-player` for background audio + lock-screen/Control Center controls
- `react-native-extended-stylesheet` for themeable styles (`$token` values, rebuilt on light/dark toggle)
- `@react-navigation/native-stack`
- `AsyncStorage` for playback position, history, and theme/language overrides

## Project structure

```
src/
  assets/
    audio/           bundled mp3/m4a for surahs 1–11 (see "Local audio pipeline" below)
    data/             generated: surahs.ts, localAudio.ts, reciterImages.ts
    images/           app icon, reciter photos (reciterImages/)
    svg/icons/        source SVGs — run `yarn assets` after adding one
  components/         SurahRow, MiniPlayer, base/ (Text, Icon, GlassView)
  config/             generator scripts (svg-converter, audio-index, reciter-images-index)
  contexts/           PlayerContext, ThemeContext, LanguageContext
  hooks/              useNavigation (typed)
  screens/            splash, home, player, history
  services/           AudioService.ts (TrackPlayer setup/queue), PlaybackService.ts (remote events)
  types/navigation/    ScreenProps.ts — one named type per screen, RootStackParamList in types/Navigation.ts
```

## Scripts

```sh
yarn start              # Metro
yarn ios / yarn ios:debug / yarn ios:release   # force a build configuration explicitly
yarn android
yarn assets              # regenerate svgr.ts, localAudio.ts, reciterImages.ts after touching src/assets/*
yarn test
yarn reset               # start Metro with --reset-cache
```

Run `yarn assets` (or just `yarn` — it's wired into `postinstall`) any time you add/remove a file under `src/assets/audio`, `src/assets/svg/icons`, or `src/assets/images/reciterImages`. Nothing under `src/assets/data/*.ts` should be hand-edited — it's regenerated.

## Local audio pipeline — read before touching `src/assets/audio`

`src/config/audio-index.js` scans `src/assets/audio/NNN.{mp3,m4a}` and regenerates `src/assets/data/localAudio.ts`. It does two things that aren't obvious:

1. **Sniffs the real container from file bytes and renames if the extension lies.** Some sources export AAC/fragmented-MP4 audio with a `.mp3` extension. Both iOS's and Android's native extractors pick their demuxer from the file extension for local files — a mislabeled file gets misparsed (wrong duration, seeking jumps to the next track). The generator detects the true container via magic bytes and renames the file to `.m4a` when needed. (`contentType` as a `Track` field is a **dead option** in `react-native-track-player` 4.1.2 — checked both `Track.swift` (iOS, never reads it) and `Track.kt` (Android, parses it but nothing consumes it) — don't rely on it.)
2. **Bakes in a verified duration via `afinfo` (macOS only).** Some files' own container atoms (`mvhd`/`mdhd`) report a duration that's exactly ~2x the real one — a muxer bug, not something we can fix without re-encoding. `afinfo`'s packet-table estimate gets the real number; the generator stores it in `localAudio.ts` and `AudioService.getKnownDuration()` prefers it over whatever the native player reports. If you're generating on non-macOS, this override is skipped (logged), and the app falls back to trusting the native duration.

When adding a new local surah file: drop it in as `NNN.mp3` (zero-padded surah number), run `yarn assets`, and check the console output — it'll tell you if it renamed or couldn't verify anything.

## Known rough edges

- **Native playback tail**: near the true end of a track, the player keeps ticking `position` a few seconds past `duration` while draining its buffer before firing the "ended" event and advancing. Harmless, and the UI freezes the display at 100% during it — not worth forcing early given the duration-override lesson above (estimates can be wrong; cutting audio short risks truncating real content).
- **Occasional silent stall**: rarely, playback goes silent while `isPlaying` stays true. Not yet root-caused — `PlayerContext` and `PlayerScreen` have `debugLog(...)` calls wired into `PlaybackState`, `PlaybackActiveTrackChanged`, `PlaybackQueueEnded`, and `PlaybackError` events specifically to catch this next time it happens (check the Metro/Xcode console).
- Local reciter photos in `assets/images/reciterImages` have no `@2x`/`@3x` suffix, so Fabric can't infer their source scale. Always give `<Image>` **explicit numeric `width`/`height`** for these — not `StyleSheet.absoluteFill` or percentage sizing — or it renders a tiny zoomed-in crop instead of a proper fit.

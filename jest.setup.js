import 'react-native-gesture-handler/jestSetup';

jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

jest.mock('react-native-track-player', () => ({
  __esModule: true,
  default: {
    setupPlayer: jest.fn(),
    updateOptions: jest.fn(),
    setRepeatMode: jest.fn(),
    reset: jest.fn(),
    add: jest.fn(),
    play: jest.fn(),
    pause: jest.fn(),
    stop: jest.fn(),
    skip: jest.fn(),
    skipToNext: jest.fn(),
    skipToPrevious: jest.fn(),
    seekTo: jest.fn(),
    getPlaybackState: jest.fn(async () => ({ state: 'none' })),
    getActiveTrack: jest.fn(async () => null),
  },
  Event: {},
  State: {},
  RepeatMode: {},
  Capability: {},
  AppKilledPlaybackBehavior: {},
  useTrackPlayerEvents: jest.fn(),
  useProgress: jest.fn(() => ({ position: 0, duration: 0, buffered: 0 })),
}));

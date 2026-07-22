/**
 * @format
 */

import { AppRegistry, Appearance } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import TrackPlayer from 'react-native-track-player';
import App from './App';
import { name as appName } from './app.json';
import { createAppStyle } from './src/styles/AppStyle.ts';
import { PlaybackService } from './src/services/PlaybackService.ts';

EStyleSheet.build(
  createAppStyle(Appearance.getColorScheme() === 'dark' ? 'dark' : 'light')
);

AppRegistry.registerComponent(appName, () => App);
TrackPlayer.registerPlaybackService(() => PlaybackService);

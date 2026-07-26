import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../Navigation';

export type SplashScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'SplashScreen'
>;

export type HomeScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'HomeScreen'
>;

export type PlayerScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'PlayerScreen'
>;

export type HistoryScreenProps = NativeStackScreenProps<
  RootStackParamList,
  'HistoryScreen'
>;

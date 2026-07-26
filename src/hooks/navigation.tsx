import { useNavigation as nativeUseNavigation } from '@react-navigation/native';
import { RootStackParamList } from 'types/Navigation';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';

const useNavigation = (): NativeStackNavigationProp<RootStackParamList> =>
  nativeUseNavigation<NativeStackNavigationProp<RootStackParamList>>();

export type Navigation = NativeStackNavigationProp<RootStackParamList>;

export default useNavigation;

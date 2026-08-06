import React, { useCallback } from 'react';
import {
  createNativeBottomTabNavigator,
  NativeBottomTabIcon,
} from '@react-navigation/bottom-tabs/unstable';
import EStyleSheet from 'react-native-extended-stylesheet';
import HomeScreen from 'screens/home/HomeScreen';
import HistoryScreen from 'screens/history/HistoryScreen';
import ProfileScreen from 'screens/profile/ProfileScreen';
import { useLanguage } from 'contexts/LanguageContext';
import translate from 'helpers/translate';
import { RootTabParamList } from 'types/Navigation';

const NativeTab = createNativeBottomTabNavigator<RootTabParamList>();

const getTabTitles = (): Record<keyof RootTabParamList, string> => ({
  HomeTab: translate('tabHome'),
  HistoryTab: translate('historyTitle'),
  ProfileTab: translate('tabProfile'),
});

const getTabIcon = (routeName: keyof RootTabParamList, focused: boolean): NativeBottomTabIcon => {
  if (routeName === 'HistoryTab') {
    return { type: 'sfSymbol', name: focused ? 'clock.fill' : 'clock' };
  }
  if (routeName === 'ProfileTab') {
    return {
      type: 'sfSymbol',
      name: focused ? 'person.crop.circle.fill' : 'person.crop.circle',
    };
  }
  return { type: 'sfSymbol', name: focused ? 'house.fill' : 'house' };
};

/** iOS 26+ liquid-glass tab bar — gated behind isLiquidGlassSupported in Navigation.tsx. */
const NativeBottomTabNavigator = () => {
  // screenOptions identity is kept stable across unrelated re-renders to
  // avoid needlessly re-triggering the native view-controller reconciliation
  // this API does off screenOptions/tabBarIcon identity — colors don't
  // change (dark-only theme), but the label text does, so `language` is the
  // one thing allowed to invalidate it.
  const { language } = useLanguage();
  const screenOptions = useCallback(
    ({ route }: { route: { name: keyof RootTabParamList } }) => {
      const tabTitles = getTabTitles();
      return {
        headerShown: false,
        // Docs default this to false already; kept explicit as a guard against
        // that default ever changing — the underlying crash this app hit was
        // actually a react-native-screens < 4.25.0 incompatibility, not this.
        lazy: false,
        tabBarLabel: tabTitles[route.name],
        tabBarIcon: ({ focused }: { focused: boolean }) => getTabIcon(route.name, focused),
        tabBarActiveTintColor: EStyleSheet.value('$primaryColor'),
        tabBarBlurEffect: 'systemDefault' as const,
        tabBarControllerMode: 'auto' as const,
      };
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps -- language drives translate() output, not read directly
    [language]
  );

  return (
    // @ts-ignore -- the unstable native tab API's typings lag its screenOptions surface
    <NativeTab.Navigator initialRouteName="HomeTab" screenOptions={screenOptions}>
      <NativeTab.Screen name="HomeTab" component={HomeScreen} />
      <NativeTab.Screen name="HistoryTab" component={HistoryScreen} />
      <NativeTab.Screen name="ProfileTab" component={ProfileScreen} />
    </NativeTab.Navigator>
  );
};

export default NativeBottomTabNavigator;

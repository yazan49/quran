import React, { useCallback } from 'react';
import {
  createNativeBottomTabNavigator,
  NativeBottomTabIcon,
} from '@react-navigation/bottom-tabs/unstable';
import EStyleSheet from 'react-native-extended-stylesheet';
import HomeScreen from 'screens/home/HomeScreen';
import HistoryScreen from 'screens/history/HistoryScreen';
import ProfileScreen from 'screens/profile/ProfileScreen';
import { RootTabParamList } from 'types/Navigation';

const NativeTab = createNativeBottomTabNavigator<RootTabParamList>();

const TAB_TITLES: Record<keyof RootTabParamList, string> = {
  HomeTab: 'Home',
  HistoryTab: 'History',
  ProfileTab: 'Profile',
};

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
  // Keeping this identity stable across unrelated re-renders avoids
  // needlessly re-triggering the native view-controller reconciliation this
  // API does off screenOptions/tabBarIcon identity — colors are fixed
  // (dark-only theme), so this never needs to recompute.
  const screenOptions = useCallback(
    ({ route }: { route: { name: keyof RootTabParamList } }) => ({
      headerShown: false,
      // Docs default this to false already; kept explicit as a guard against
      // that default ever changing — the underlying crash this app hit was
      // actually a react-native-screens < 4.25.0 incompatibility, not this.
      lazy: false,
      tabBarLabel: TAB_TITLES[route.name],
      tabBarIcon: ({ focused }: { focused: boolean }) => getTabIcon(route.name, focused),
      tabBarActiveTintColor: EStyleSheet.value('$primaryColor'),
      tabBarBlurEffect: 'systemDefault' as const,
      tabBarControllerMode: 'auto' as const,
    }),
    []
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

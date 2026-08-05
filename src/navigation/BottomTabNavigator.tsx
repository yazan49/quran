import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import EStyleSheet from 'react-native-extended-stylesheet';
import Icon from 'components/base/Icon';
import { Attribute } from 'assets/svgr';
import HomeScreen from 'screens/home/HomeScreen';
import HistoryScreen from 'screens/history/HistoryScreen';
import ProfileScreen from 'screens/profile/ProfileScreen';
import { useTheme } from 'contexts/ThemeContext';
import { RootTabParamList } from 'types/Navigation';

const Tab = createBottomTabNavigator<RootTabParamList>();

const TAB_ICONS: Record<keyof RootTabParamList, Attribute> = {
  HomeTab: 'ic_home',
  HistoryTab: 'ic_history',
  ProfileTab: 'ic_profile',
};

const TabIcon = ({ routeName, focused }: { routeName: keyof RootTabParamList; focused: boolean }) => (
  <Icon
    source={TAB_ICONS[routeName]}
    style={styles.icon}
    tintColor={EStyleSheet.value(focused ? '$primaryColor' : '$gray3')}
  />
);

/** Fallback tab bar for Android and pre-iOS-26 devices — the native liquid-glass one lives in NativeBottomTabNavigator. */
const BottomTabNavigator = () => {
  // Subscribing to theme here forces the tab bar to re-render on light/dark
  // toggle, so its EStyleSheet colors stay in sync while it's on screen.
  useTheme();

  return (
    <Tab.Navigator
      initialRouteName="HomeTab"
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarShowLabel: false,
        tabBarStyle: {
          backgroundColor: EStyleSheet.value('$surfaceColor'),
          borderTopColor: EStyleSheet.value('$borderColor'),
        },
        tabBarIcon: ({ focused }) => <TabIcon routeName={route.name} focused={focused} />,
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} />
      <Tab.Screen name="HistoryTab" component={HistoryScreen} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} />
    </Tab.Navigator>
  );
};

const styles = EStyleSheet.create({
  icon: {
    width: 24,
    height: 24,
  },
});

export default BottomTabNavigator;

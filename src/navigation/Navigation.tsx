import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { isLiquidGlassSupported } from '@callstack/liquid-glass';
import SplashScreen from 'screens/splash/SplashScreen';
import PlayerScreen from 'screens/player/PlayerScreen';
import BottomTabNavigator from 'navigation/BottomTabNavigator';
import NativeBottomTabNavigator from 'navigation/NativeBottomTabNavigator';
import { useTheme } from 'contexts/ThemeContext';
import { createAppStyle } from 'styles/AppStyle';
import { RootStackParamList } from 'types/Navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

const RootTabs = Platform.OS === 'ios' && isLiquidGlassSupported
  ? NativeBottomTabNavigator
  : BottomTabNavigator;

const Navigation = () => {
  // Read the background straight from the current theme (not a cached
  // EStyleSheet lookup) so react-navigation's own screen background layer
  // updates immediately when the app switches between light and dark.
  const { mode } = useTheme();
  const backgroundColor = createAppStyle(mode).$backgroundColor;

  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName="SplashScreen"
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="SplashScreen" component={SplashScreen} />
        <Stack.Screen name="Root" component={RootTabs} />
        <Stack.Screen
          name="PlayerScreen"
          component={PlayerScreen}
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

export default Navigation;

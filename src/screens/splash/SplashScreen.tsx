import React, { useEffect } from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LottieAnimation from 'components/LottieAnimation';
import Constants from 'helpers/Constants';
import useNavigation from 'hooks/navigation';
import splashAnimation from 'assets/animation/splash.json';

const SplashScreen = () => {
  const navigation = useNavigation();
  const safeArea = useSafeAreaInsets();

  useEffect(() => {
    Constants.safeAreaView = safeArea;
  }, [safeArea]);

  useEffect(() => {
    const fallback = setTimeout(() => {
      navigation.replace('HomeScreen');
    }, 1000);
    return () => clearTimeout(fallback);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <LottieAnimation
        source={splashAnimation}
        loop={false}
        autoPlay
        style={styles.animation}
        speed={3}
        onFinish={() => navigation.replace('HomeScreen')}
      />
    </View>
  );
};

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '$backgroundColor',
    alignItems: 'center',
    justifyContent: 'center',
  },
  animation: {
    width: '100%',
    height: '100%',
  },
});

export default SplashScreen;

import React, { useEffect } from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import LottieAnimation from 'components/LottieAnimation';
import Text from 'components/base/Text';
import { RootStackParamList } from 'types/Navigation';
import splashAnimation from 'assets/animation/splash.json';

type Props = NativeStackScreenProps<RootStackParamList, 'SplashScreen'>;

const SplashScreen = ({ navigation }: Props) => {
  useEffect(() => {
    const fallback = setTimeout(() => {
      navigation.replace('HomeScreen');
    }, 2200);
    return () => clearTimeout(fallback);
  }, [navigation]);

  return (
    <View style={styles.container}>
      <LottieAnimation
        source={splashAnimation}
        loop={false}
        autoPlay
        style={styles.animation}
        onFinish={() => navigation.replace('HomeScreen')}
      />
      <Text style={styles.title}>Quran</Text>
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
    width: 200,
    height: 200,
  },
  title: {
    marginTop: 16,
    fontFamily: '$bold',
    fontSize: '$26',
    color: '$gray1',
    letterSpacing: 0.5,
  },
});

export default SplashScreen;

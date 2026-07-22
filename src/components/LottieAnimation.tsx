import React, { Ref } from 'react';
import LottieView, { AnimationObject } from 'lottie-react-native';
import { ViewStyle } from 'react-native';

interface Props {
  source: string | AnimationObject;
  animationRef?: Ref<LottieView>;
  resizeMode?: 'cover' | 'contain' | 'center';
  speed?: number;
  loop?: boolean;
  autoPlay?: boolean;
  style?: ViewStyle | ViewStyle[];
  onFinish?: () => void;
}

const LottieAnimation = ({
  animationRef,
  source,
  loop = false,
  autoPlay = true,
  style,
  speed = 1,
  resizeMode = 'contain',
  onFinish,
}: Props) => (
  <LottieView
    ref={animationRef || undefined}
    source={source}
    style={style}
    resizeMode={resizeMode}
    loop={loop}
    autoPlay={autoPlay}
    speed={speed}
    onAnimationFinish={onFinish}
  />
);

export default LottieAnimation;

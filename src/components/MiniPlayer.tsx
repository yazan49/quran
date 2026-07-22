import React from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import GlassView from 'components/base/GlassView';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import { usePlayer } from 'contexts/PlayerContext';

interface Props {
  onPress: () => void;
}

const MiniPlayer = ({ onPress }: Props) => {
  const { activeSurah, isPlaying, isBuffering, toggle } = usePlayer();
  const insets = useSafeAreaInsets();

  if (!activeSurah) return null;

  return (
    <GlassView
      radius={20}
      style={[styles.container, { bottom: insets.bottom + 12 }]}
    >
      <Pressable style={styles.pressable} onPress={onPress}>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{activeSurah.number}</Text>
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {activeSurah.englishName}
          </Text>
          <Text style={styles.meta} numberOfLines={1}>
            {activeSurah.englishNameTranslation}
          </Text>
        </View>
        {isBuffering ? (
          <ActivityIndicator color={EStyleSheet.value('$primaryColor')} />
        ) : (
          <Pressable hitSlop={10} onPress={toggle}>
            <Icon
              source={isPlaying ? 'ic_pause' : 'ic_play'}
              style={styles.playIcon}
              tintColor={EStyleSheet.value('$primaryColor')}
            />
          </Pressable>
        )}
      </Pressable>
    </GlassView>
  );
};

const styles = EStyleSheet.create({
  container: {
    position: 'absolute',
    left: 16,
    right: 16,
    borderRadius: 20,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 14,
  },
  badge: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '$primaryColor',
    marginRight: 12,
  },
  badgeText: {
    fontFamily: '$medium',
    fontSize: '$13',
    color: '$white',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: '$medium',
    fontSize: '$15',
    color: '$gray1',
  },
  meta: {
    marginTop: 1,
    fontFamily: '$regular',
    fontSize: '$11',
    color: '$gray3',
  },
  playIcon: {
    width: 26,
    height: 26,
    marginLeft: 10,
  },
});

export default MiniPlayer;

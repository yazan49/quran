import React, { useMemo } from 'react';
import {
  ActivityIndicator,
  I18nManager,
  Image,
  Pressable,
  View,
} from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import GlassView from 'components/base/GlassView';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import { reciterImages } from 'assets/data/reciterImages';
import { usePlayer } from 'contexts/PlayerContext';
import { useLanguage } from 'contexts/LanguageContext';
import { getSafeAreaPadding, stripTashkeel } from 'helpers/BasicHelper';
import playHapticFeedback from 'helpers/HapticFeedback';

interface Props {
  onPress: () => void;
}

const MiniPlayer = ({ onPress }: Props) => {
  const { activeSurah, isPlaying, isBuffering, toggle } = usePlayer();
  const { language } = useLanguage();
  const isArabic = language === 'ar';
  // Stable for as long as this surah stays active; re-rolls on track change.
  const reciterImage = useMemo(
    () => reciterImages[Math.floor(Math.random() * reciterImages.length)],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- re-roll trigger, not a computation input
    [activeSurah?.number],
  );

  if (!activeSurah) return null;

  return (
    <GlassView
      radius={24}
      style={[styles.container, { bottom: getSafeAreaPadding(12) + 55 }]}
    >
      <Pressable
        style={styles.pressable}
        onPress={() => {
          playHapticFeedback();
          onPress();
        }}
      >
        <View style={styles.badge}>
          {reciterImage ? (
            <Image source={reciterImage} style={styles.badgeImage} resizeMode="cover" />
          ) : (
            <Text style={styles.badgeText}>{activeSurah.number}</Text>
          )}
        </View>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>
            {isArabic ? stripTashkeel(activeSurah.name) : activeSurah.englishName}
          </Text>
          {!isArabic && (
            <Text style={styles.meta} numberOfLines={1}>
              {activeSurah.englishNameTranslation}
            </Text>
          )}
        </View>
        {isBuffering ? (
          <ActivityIndicator color={EStyleSheet.value('$primaryColor')} />
        ) : (
          <Pressable
            hitSlop={10}
            onPress={() => {
              playHapticFeedback();
              toggle();
            }}
            style={styles.playButton}
          >
            <Icon
              source={isPlaying ? 'ic_pause' : 'ic_play'}
              style={styles.playIcon}
              tintColor={EStyleSheet.value('$white')}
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
    borderRadius: 24,
  },
  pressable: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  badge: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '$primaryColor',
    marginRight: 14,
    overflow: 'hidden',
  },
  badgeImage: {
    // Explicit numeric size, not a percentage — these local images have no
    // @2x/@3x suffix, so Fabric can't infer their source scale and treats
    // the raw pixel dimensions as point size if given a relative size.
    width: 48,
    height: 48,
  },
  badgeText: {
    fontFamily: '$medium',
    fontSize: '$16',
    color: '$white',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: '$medium',
    fontSize: '$16',
    color: '$gray1',
    textAlign:'$defaultAlign'
  },
  meta: {
    marginTop: 2,
    fontFamily: '$regular',
    fontSize: '$13',
    color: '$gray3',
  },
  playButton: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: '$primaryColor',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 10,
  },
  playIcon: {
    width: 20,
    height: 20,
  },
});

export default MiniPlayer;

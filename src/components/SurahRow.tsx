import React from 'react';
import { Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import { Surah } from 'assets/data/surahs';
import { useLanguage } from 'contexts/LanguageContext';
import { stripTashkeel } from 'helpers/BasicHelper';
import translate from 'helpers/translate';
import playHapticFeedback from 'helpers/HapticFeedback';

interface Props {
  surah: Surah;
  active: boolean;
  playing: boolean;
  onPress: () => void;
}

const SurahRow = ({ surah, active, playing, onPress }: Props) => {
  const { language } = useLanguage();
  const isArabic = language === 'ar';

  return (
    <Pressable
      onPress={() => {
        playHapticFeedback();
        onPress();
      }}
      style={[styles.container, active && styles.containerActive]}
      accessibilityLabel={`surah-${surah.number}`}
    >
      <View style={[styles.badge, active && styles.badgeActive]}>
        <Text style={[styles.badgeText, active && styles.badgeTextActive]}>
          {surah.number}
        </Text>
      </View>
      <View style={styles.info}>
        {isArabic ? (
          <>
            <Text style={styles.arabicName}>{stripTashkeel(surah.name)}</Text>
            <Text style={styles.meta}>
              {translate(surah.revelationType === 'Meccan' ? 'meccan' : 'medinan')}
              {' · '}
              {translate('ayahsCount', String(surah.numberOfAyahs))}
            </Text>
          </>
        ) : (
          <>
            <Text style={styles.name}>{surah.englishName}</Text>
            <Text style={styles.meta}>
              {surah.englishNameTranslation} · {surah.numberOfAyahs} Ayahs ·{' '}
              {surah.revelationType}
            </Text>
          </>
        )}
      </View>
      {active && playing ? (
        <Icon
          source="ic_pause"
          style={styles.playIcon}
          tintColor={EStyleSheet.value('$primaryColor')}
        />
      ) : (
        <Icon
          source="ic_play"
          style={styles.playIcon}
          tintColor={
            active
              ? EStyleSheet.value('$primaryColor')
              : EStyleSheet.value('$gray3')
          }
        />
      )}
    </Pressable>
  );
};

const styles = EStyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderRadius: 16,
    marginBottom: 8,
    backgroundColor: '$surfaceColor',
    borderWidth: 1,
    borderColor: '$borderColor',
  },
  containerActive: {
    borderColor: '$primaryColor',
  },
  badge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '$gray7',
    marginRight: 12,
  },
  badgeActive: {
    backgroundColor: '$primaryColor',
  },
  badgeText: {
    fontFamily: '$medium',
    fontSize: '$13',
    color: '$gray2',
    textAlign: '$defaultAlign',
  },
  badgeTextActive: {
    color: '$white',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: '$medium',
    fontSize: '$16',
    color: '$gray1',
  },
  meta: {
    marginTop: 2,
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  playIcon: {
    width: 22,
    height: 22,
    marginHorizontal: 10,
  },
  arabicName: {
    fontFamily: '$regular',
    fontSize: '$20',
    color: '$gray1',
    textAlign: '$defaultAlign',
  },
});

export default SurahRow;

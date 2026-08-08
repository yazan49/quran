import React from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import { Surah } from 'assets/data/surahs';
import { stripTashkeel } from 'helpers/BasicHelper';
import translate from 'helpers/translate';

interface Props {
  surah: Surah;
}

const PlayerMeta = ({ surah }: Props) => (
  <View style={styles.meta}>
    <Text style={styles.name}>{surah.englishName}</Text>
    <Text style={styles.arabicName}>{stripTashkeel(surah.name)}</Text>
    <Text style={styles.translation}>
      {surah.englishNameTranslation} ·{' '}
      {translate('ayahsCount', String(surah.numberOfAyahs))}
    </Text>
  </View>
);

const styles = EStyleSheet.create({
  meta: {
    alignItems: 'center',
    marginBottom: 24,
  },
  name: {
    fontFamily: '$bold',
    fontSize: '$24',
    color: '$gray1',
  },
  arabicName: {
    marginTop: 6,
    fontFamily: '$regular',
    fontSize: '$20',
    color: '$gray2',
  },
  translation: {
    marginTop: 6,
    fontFamily: '$regular',
    fontSize: '$13',
    color: '$gray3',
  },
});

export default PlayerMeta;

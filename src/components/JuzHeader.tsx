import React from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import { useLanguage } from 'contexts/LanguageContext';

interface Props {
  juz: number;
}

const JuzHeader = ({ juz }: Props) => {
  const { language } = useLanguage();
  const isArabic = language === 'ar';

  return (
    <View style={styles.container}>
      <Text style={styles.text}>{isArabic ? `الجزء ${juz}` : `Juz ${juz}`}</Text>
    </View>
  );
};

const styles = EStyleSheet.create({
  container: {
    paddingTop: 18,
    paddingBottom: 8,
    paddingHorizontal: 4,
  },
  text: {
    fontFamily: '$medium',
    fontSize: '$13',
    color: '$gray3',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    textAlign:'$defaultAlign'
  },
});

export default JuzHeader;

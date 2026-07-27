import React, { useMemo } from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import HeaderIconButton from 'components/HeaderIconButton';
import LanguageToggle from 'components/LanguageToggle';
import WhiteDaysBadge from 'components/WhiteDaysBadge';
import SearchBar from 'components/SearchBar';
import { getSafeAreaPadding } from 'helpers/BasicHelper';
import { formatHijriDate, getHijriParts, getWhiteDaysBadge } from 'helpers/HijriDate';

interface Props {
  language: string;
  themeMode: 'light' | 'dark';
  query: string;
  onChangeQuery: (value: string) => void;
  onPressHistory: () => void;
  onToggleLanguage: () => void;
  onToggleTheme: () => void;
}

const HomeHeader = ({
  language,
  themeMode,
  query,
  onChangeQuery,
  onPressHistory,
  onToggleLanguage,
  onToggleTheme,
}: Props) => {
  const isArabic = language === 'ar';
  const today = useMemo(() => new Date(), []);
  // Hijri date always renders in Arabic, independent of the app's language toggle.
  const hijriDate = useMemo(() => formatHijriDate(today, true), [today]);
  const whiteDaysBadge = useMemo(
    () => getWhiteDaysBadge(getHijriParts(today).day, isArabic),
    [today, isArabic]
  );

  return (
    <View style={[styles.header, { paddingTop: getSafeAreaPadding(8, true) }]}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>Quran</Text>
          <Text style={styles.hijriDate}>{hijriDate}</Text>
          <WhiteDaysBadge label={whiteDaysBadge} />
        </View>
        <View style={styles.headerActions}>
          <HeaderIconButton source="ic_history" onPress={onPressHistory} />
          <LanguageToggle language={language} onPress={onToggleLanguage} />
          <HeaderIconButton
            source={themeMode === 'dark' ? 'ic_sun' : 'ic_moon'}
            onPress={onToggleTheme}
          />
        </View>
      </View>
      <SearchBar value={query} onChangeText={onChangeQuery} />
    </View>
  );
};

const styles = EStyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
  },
  title: {
    fontFamily: '$bold',
    fontSize: '$28',
    color: '$gray1',
  },
  hijriDate: {
    marginTop: 2,
    fontFamily: '$regular',
    fontSize: '$13',
    color: '$gray3',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
});

export default HomeHeader;

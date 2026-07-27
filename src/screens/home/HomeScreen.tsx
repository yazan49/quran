import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import HomeHeader from 'components/HomeHeader';
import SurahRow from 'components/SurahRow';
import MiniPlayer from 'components/MiniPlayer';
import { surahs, Surah } from 'assets/data/surahs';
import { usePlayer } from 'contexts/PlayerContext';
import { useTheme } from 'contexts/ThemeContext';
import { useLanguage } from 'contexts/LanguageContext';
import { getSafeAreaPadding, normalizeArabic } from 'helpers/BasicHelper';
import useNavigation from 'hooks/navigation';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const { activeSurah, isPlaying, play } = usePlayer();
  const { mode, toggle } = useTheme();
  const { language, toggle: toggleLanguage } = useLanguage();
  const listRef = useRef<FlatList<Surah>>(null);
  const hasScrolledToInitial = useRef(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return surahs;
    const qArabic = normalizeArabic(query.trim());
    return surahs.filter(
      s =>
        s.englishName.toLowerCase().includes(q) ||
        s.englishNameTranslation.toLowerCase().includes(q) ||
        String(s.number).includes(q) ||
        (qArabic && normalizeArabic(s.name).includes(qArabic))
    );
  }, [query]);

  // Jump to the surah that was playing when the app was last closed, once,
  // right after it's restored — not on every activeSurah change, so picking
  // a different surah later doesn't yank the list around.
  useEffect(() => {
    if (hasScrolledToInitial.current || !activeSurah || query) return;
    const index = filtered.findIndex(s => s.number === activeSurah.number);
    if (index < 0) return;
    hasScrolledToInitial.current = true;
    requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({ index, animated: false, viewPosition: 0.3 });
    });
  }, [activeSurah, filtered, query]);

  const renderItem = ({ item }: { item: Surah }) => (
    <SurahRow
      surah={item}
      active={activeSurah?.number === item.number}
      playing={isPlaying}
      onPress={() => {
        // Reopening the surah that's already loaded should resume it, not
        // restart playback from the beginning.
        if (activeSurah?.number !== item.number) {
          play(item.number);
        }
        navigation.navigate('PlayerScreen', { surahNumber: item.number });
      }}
    />
  );

  return (
    <View style={styles.container}>
      <HomeHeader
        language={language}
        themeMode={mode}
        query={query}
        onChangeQuery={setQuery}
        onPressHistory={() => navigation.navigate('HistoryScreen')}
        onToggleLanguage={toggleLanguage}
        onToggleTheme={toggle}
      />

      <FlatList
        ref={listRef}
        data={filtered}
        keyExtractor={item => String(item.number)}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: getSafeAreaPadding(activeSurah ? 112 : 20) },
        ]}
        showsVerticalScrollIndicator={false}
        onScrollToIndexFailed={info => {
          setTimeout(() => {
            listRef.current?.scrollToIndex({ index: info.index, animated: false, viewPosition: 0.3 });
          }, 100);
        }}
      />

      <MiniPlayer onPress={() => {
        if (activeSurah) {
          navigation.navigate('PlayerScreen', { surahNumber: activeSurah.number });
        }
      }} />
    </View>
  );
};

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '$backgroundColor',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
});

export default HomeScreen;

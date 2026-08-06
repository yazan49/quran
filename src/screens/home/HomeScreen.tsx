import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import HomeHeader from 'components/HomeHeader';
import SurahRow from 'components/SurahRow';
import JuzHeader from 'components/JuzHeader';
import MiniPlayer from 'components/MiniPlayer';
import { surahs, Surah } from 'assets/data/surahs';
import { startJuzBySurah } from 'assets/data/juz';
import { usePlayer } from 'contexts/PlayerContext';
import { useLanguage } from 'contexts/LanguageContext';
import { getSafeAreaPadding, normalizeArabic } from 'helpers/BasicHelper';
import useNavigation from 'hooks/navigation';

type Row =
  | { key: string; type: 'header'; juz: number }
  | { key: string; type: 'surah'; surah: Surah };

const HomeScreen = () => {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const { activeSurah, isPlaying, play } = usePlayer();
  const { language, toggle: toggleLanguage } = useLanguage();
  const listRef = useRef<FlatList<Row>>(null);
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
        (qArabic && normalizeArabic(s.name).includes(qArabic)),
    );
  }, [query]);

  // Juz headers only make sense over the full, in-order list — hide them
  // while searching so a filtered result doesn't show a stray "Juz N" above
  // a surah that doesn't actually open that juz.
  const rows = useMemo<Row[]>(() => {
    const isSearching = query.trim().length > 0;
    return filtered.flatMap(surah => {
      const juz = !isSearching ? startJuzBySurah[surah.number] : undefined;
      const prevJuz = !isSearching
        ? startJuzBySurah[surah.number - 1]
        : undefined;
      const header: Row[] =
        juz != null && juz !== prevJuz
          ? [{ key: `juz-${juz}`, type: 'header', juz }]
          : [];
      return [
        ...header,
        { key: `surah-${surah.number}`, type: 'surah', surah },
      ];
    });
  }, [filtered, query]);

  // Jump to the surah that was playing when the app was last closed, once,
  // right after it's restored — not on every activeSurah change, so picking
  // a different surah later doesn't yank the list around.
  useEffect(() => {
    if (hasScrolledToInitial.current || !activeSurah || query) return;
    const index = rows.findIndex(
      r => r.type === 'surah' && r.surah.number === activeSurah.number,
    );
    if (index < 0) return;
    hasScrolledToInitial.current = true;
    requestAnimationFrame(() => {
      listRef.current?.scrollToIndex({
        index,
        animated: false,
        viewPosition: 0.3,
      });
    });
  }, [activeSurah, rows, query]);

  const renderItem = ({ item }: { item: Row }) => {
    if (item.type === 'header') {
      return <JuzHeader juz={item.juz} />;
    }
    const surah = item.surah;
    return (
      <SurahRow
        surah={surah}
        active={activeSurah?.number === surah.number}
        playing={isPlaying}
        onPress={() => {
          // Reopening the surah that's already loaded should resume it, not
          // restart playback from the beginning.
          if (activeSurah?.number !== surah.number) {
            play(surah.number);
          }
          navigation.navigate('PlayerScreen', { surahNumber: surah.number });
        }}
      />
    );
  };

  return (
    <View style={styles.container}>
      <HomeHeader
        language={language}
        query={query}
        onChangeQuery={setQuery}
        onToggleLanguage={toggleLanguage}
      />

      <FlatList
        ref={listRef}
        data={rows}
        keyExtractor={item => item.key}
        renderItem={renderItem}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        onScrollToIndexFailed={info => {
          setTimeout(() => {
            listRef.current?.scrollToIndex({
              index: info.index,
              animated: false,
              viewPosition: 0.3,
            });
          }, 100);
        }}
      />

      <MiniPlayer
        onPress={() => {
          if (activeSurah) {
            navigation.navigate('PlayerScreen', {
              surahNumber: activeSurah.number,
            });
          }
        }}
      />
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
    paddingBottom: 160,
  },
});

export default HomeScreen;

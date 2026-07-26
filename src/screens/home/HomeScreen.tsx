import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, Pressable, TextInput, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import SurahRow from 'components/SurahRow';
import MiniPlayer from 'components/MiniPlayer';
import { surahs, Surah } from 'assets/data/surahs';
import { usePlayer } from 'contexts/PlayerContext';
import { useTheme } from 'contexts/ThemeContext';
import { useLanguage } from 'contexts/LanguageContext';
import { normalizeArabic } from 'helpers/BasicHelper';
import useNavigation from 'hooks/navigation';

const HomeScreen = () => {
  const navigation = useNavigation();
  const [query, setQuery] = useState('');
  const insets = useSafeAreaInsets();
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
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <View style={styles.headerRow}>
          <Text style={styles.title}>Quran</Text>
          <View style={styles.headerActions}>
            <Pressable hitSlop={10} onPress={() => navigation.navigate('HistoryScreen')}>
              <GlassView radius={18} style={styles.iconGlass}>
                <Icon
                  source="ic_history"
                  style={styles.themeIcon}
                  tintColor={EStyleSheet.value('$gray1')}
                />
              </GlassView>
            </Pressable>
            <Pressable hitSlop={10} onPress={toggleLanguage}>
              <GlassView radius={18} style={styles.langGlass}>
                <Icon
                  source="ic_language"
                  style={styles.themeIcon}
                  tintColor={EStyleSheet.value('$gray1')}
                />
                <Text style={styles.langLabel}>{language.toUpperCase()}</Text>
              </GlassView>
            </Pressable>
            <Pressable hitSlop={10} onPress={toggle}>
              <GlassView radius={18} style={styles.iconGlass}>
                <Icon
                  source={mode === 'dark' ? 'ic_sun' : 'ic_moon'}
                  style={styles.themeIcon}
                  tintColor={EStyleSheet.value('$gray1')}
                />
              </GlassView>
            </Pressable>
          </View>
        </View>
        <GlassView radius={14} style={styles.searchBar}>
          <Icon source="ic_search" style={styles.searchIcon} tintColor={EStyleSheet.value('$gray3')} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search surah"
            placeholderTextColor={EStyleSheet.value('$gray4')}
            style={styles.searchInput}
            autoCorrect={false}
            allowFontScaling={false}
          />
        </GlassView>
      </View>

      <FlatList
        ref={listRef}
        data={filtered}
        keyExtractor={item => String(item.number)}
        renderItem={renderItem}
        contentContainerStyle={[
          styles.listContent,
          { paddingBottom: (activeSurah ? 112 : 20) + insets.bottom },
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
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconGlass: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  langGlass: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 36,
    paddingHorizontal: 10,
  },
  langLabel: {
    marginLeft: 4,
    fontFamily: '$medium',
    fontSize: '$12',
    color: '$gray1',
  },
  themeIcon: {
    width: 20,
    height: 20,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
  },
  searchIcon: {
    width: 18,
    height: 18,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: '$regular',
    fontSize: '$14',
    color: '$gray1',
    padding: 0,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
});

export default HomeScreen;

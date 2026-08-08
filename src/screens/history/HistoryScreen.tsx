import React, { useCallback, useState } from 'react';
import { FlatList, Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import { surahs } from 'assets/data/surahs';
import {
  clearHistory,
  getKnownDuration,
  HistoryEntry,
  loadHistory,
  removeHistoryEntry,
} from 'services/AudioService';
import { usePlayer } from 'contexts/PlayerContext';
import { useLanguage } from 'contexts/LanguageContext';
import {
  formatDuration,
  formatHistoryDate,
  getSafeAreaPadding,
  stripTashkeel,
} from 'helpers/BasicHelper';
import translate from 'helpers/translate';
import playHapticFeedback from 'helpers/HapticFeedback';
import useNavigation from 'hooks/navigation';

const HistoryScreen = () => {
  const navigation = useNavigation();
  const insets = useSafeAreaInsets();
  const { resume } = usePlayer();
  const { language } = useLanguage();
  const isArabic = language === 'ar';
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [tab, setTab] = useState<'auto' | 'saved'>('auto');

  useFocusEffect(
    useCallback(() => {
      loadHistory().then(setHistory);
    }, [])
  );

  const removeItem = (id: string) => {
    playHapticFeedback();
    setHistory(prev => prev.filter(item => item.id !== id));
    removeHistoryEntry(id);
  };

  const clearAll = () => {
    playHapticFeedback();
    setHistory([]);
    clearHistory();
  };

  const visibleHistory = history.filter(item => item.type === tab);

  const renderItem = ({ item }: { item: HistoryEntry }) => {
    const surah = surahs[item.surahNumber - 1];
    if (!surah) return null;
    const duration = getKnownDuration(item.surahNumber, item.duration);
    return (
      <View style={styles.row}>
        <Pressable
          style={styles.rowPress}
          onPress={async () => {
            playHapticFeedback();
            await resume(item.surahNumber, item.position);
            navigation.navigate('PlayerScreen', { surahNumber: item.surahNumber });
          }}
        >
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{surah.number}</Text>
          </View>
          <View style={styles.info}>
            <Text style={styles.name}>
              {isArabic ? stripTashkeel(surah.name) : surah.englishName}
            </Text>
            <Text style={styles.meta}>
              {item.type === 'saved' ? `${formatHistoryDate(item.updatedAt)} · ` : ''}
              {formatDuration(item.position)} / {formatDuration(duration)}
            </Text>
          </View>
        </Pressable>
        <Pressable hitSlop={10} onPress={() => removeItem(item.id)}>
          <Icon source="ic_close" style={styles.removeIcon} tintColor={EStyleSheet.value('$gray3')} />
        </Pressable>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
        <Text style={styles.title}>{translate('historyTitle')}</Text>
        {visibleHistory.length > 0 ? (
          <Pressable hitSlop={12} onPress={clearAll}>
            <Text style={styles.clearText}>{translate('clear')}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.tabs}>
        <Pressable
          style={[styles.tab, tab === 'auto' && styles.tabActive]}
          onPress={() => {
            playHapticFeedback();
            setTab('auto');
          }}
        >
          <Text style={[styles.tabText, tab === 'auto' && styles.tabTextActive]}>{translate('tabAuto')}</Text>
        </Pressable>
        <Pressable
          style={[styles.tab, tab === 'saved' && styles.tabActive]}
          onPress={() => {
            playHapticFeedback();
            setTab('saved');
          }}
        >
          <Text style={[styles.tabText, tab === 'saved' && styles.tabTextActive]}>{translate('tabSaved')}</Text>
        </Pressable>
      </View>

      {visibleHistory.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>
            {translate(tab === 'saved' ? 'historyEmptySaved' : 'historyEmptyAuto')}
          </Text>
        </View>
      ) : (
        <FlatList
          data={visibleHistory}
          keyExtractor={item => item.id}
          renderItem={renderItem}
          contentContainerStyle={[styles.listContent, { paddingBottom: getSafeAreaPadding(20) }]}
          showsVerticalScrollIndicator={false}
        />
      )}
    </View>
  );
};

const styles = EStyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '$backgroundColor',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  title: {
    fontFamily: '$bold',
    fontSize: '$20',
    color: '$gray1',
    textAlign: '$defaultAlign',
  },
  clearText: {
    fontFamily: '$medium',
    fontSize: '$14',
    color: '$primaryColor',
    textAlign: '$defaultAlign',
  },
  tabs: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 4,
    borderRadius: 14,
    backgroundColor: '$surfaceColor',
    borderWidth: 1,
    borderColor: '$borderColor',
  },
  tab: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 10,
    alignItems: 'center',
  },
  tabActive: {
    backgroundColor: '$primaryColor',
  },
  tabText: {
    fontFamily: '$medium',
    textAlign: '$defaultAlign',
    fontSize: '$13',
    color: '$gray3',
  },
  tabTextActive: {
    color: '$white',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  row: {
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
  rowPress: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  removeIcon: {
    width: 18,
    height: 18,
    marginLeft: 10,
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
  badgeText: {
    fontFamily: '$medium',
    fontSize: '$13',
    color: '$gray2',
    textAlign: '$defaultAlign',
  },
  info: {
    flex: 1,
  },
  name: {
    fontFamily: '$medium',
    fontSize: '$16',
    color: '$gray1',
    textAlign: '$defaultAlign',
  },
  meta: {
    marginTop: 2,
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontFamily: '$regular',
    fontSize: '$14',
    color: '$gray3',
    textAlign: 'center',
  },
});

export default HistoryScreen;

import React, { useCallback, useState } from 'react';
import { ScrollView, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import Text from 'components/base/Text';
import ListeningChart from 'components/ListeningChart';
import KhatmaProgressCard from 'components/KhatmaProgressCard';
import KhatmaHistoryList from 'components/KhatmaHistoryList';
import { useLanguage } from 'contexts/LanguageContext';
import translate from 'helpers/translate';
import {
  completeKhatmaManually,
  getKhatmaHistory,
  getKhatmaProgress,
  KhatmaEntry,
  KhatmaProgress,
  removeKhatmaHistoryEntry,
} from 'services/StatsService';
import { getSafeAreaPadding } from 'helpers/BasicHelper';

const DAY_MS = 24 * 60 * 60 * 1000;

const ProfileScreen = () => {
  const insets = useSafeAreaInsets();
  // Subscribing to language here forces this screen to re-render on toggle,
  // so its translate()'d text stays in sync.
  useLanguage();

  const [progress, setProgress] = useState<KhatmaProgress | null>(null);
  const [history, setHistory] = useState<KhatmaEntry[]>([]);

  const refreshKhatma = useCallback(() => {
    getKhatmaProgress().then(setProgress);
    getKhatmaHistory().then(setHistory);
  }, []);

  useFocusEffect(refreshKhatma);

  const daysSinceCycleStart = progress
    ? Math.floor((Date.now() - progress.cycleStartedAt) / DAY_MS) + 1
    : null;

  const handleMarkComplete = async () => {
    await completeKhatmaManually();
    refreshKhatma();
  };

  const handleRemoveHistoryEntry = async (id: string) => {
    await removeKhatmaHistoryEntry(id);
    refreshKhatma();
  };

  return (
    <View style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: getSafeAreaPadding(32) }}
      >
        <View style={[styles.header, { paddingTop: insets.top + 8 }]}>
          <Text style={styles.title}>{translate('profileTitle')}</Text>
        </View>

        <ListeningChart />

        <KhatmaProgressCard
          daysSinceCycleStart={daysSinceCycleStart}
          completedCount={progress?.completedSurahs.length ?? 0}
          hasCompletedBefore={history.length > 0}
          onMarkComplete={handleMarkComplete}
        />

        <KhatmaHistoryList history={history} onRemove={handleRemoveHistoryEntry} />
      </ScrollView>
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
  title: {
    fontFamily: '$bold',
    fontSize: '$20',
    color: '$gray1',
    textAlign: '$defaultAlign',
  },
});

export default ProfileScreen;

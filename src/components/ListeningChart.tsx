import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { useFocusEffect } from '@react-navigation/native';
import Text from 'components/base/Text';
import { useLanguage } from 'contexts/LanguageContext';
import translate from 'helpers/translate';
import playHapticFeedback from 'helpers/HapticFeedback';
import { aggregateListeningStats, getListeningStats, StatsRange } from 'services/StatsService';

const RANGES: { key: StatsRange; labelKey: 'rangeDay' | 'rangeWeek' | 'rangeMonth' }[] = [
  { key: 'day', labelKey: 'rangeDay' },
  { key: 'week', labelKey: 'rangeWeek' },
  { key: 'month', labelKey: 'rangeMonth' },
];

const CHART_HEIGHT = 110;

const ListeningChart = () => {
  // Subscribing to language here forces this component to re-render when it
  // changes — translate() itself reads a plain module-level value that React
  // doesn't track, so without this the UI wouldn't update on toggle.
  useLanguage();
  const [range, setRange] = useState<StatsRange>('day');
  const [stats, setStats] = useState<Record<string, number>>({});
  const [selectedKey, setSelectedKey] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      getListeningStats().then(setStats);
    }, [])
  );

  const buckets = useMemo(() => aggregateListeningStats(stats, range), [stats, range]);
  const maxMinutes = Math.max(...buckets.map(b => b.minutes), 1);
  const totalMinutes = buckets.reduce((sum, b) => sum + b.minutes, 0);
  const hasData = totalMinutes > 0.5;

  // Default to the most recent bucket whenever the bucket set changes (range switch, reload).
  useEffect(() => {
    setSelectedKey(buckets.length ? buckets[buckets.length - 1].key : null);
  }, [buckets]);

  const selected = buckets.find(b => b.key === selectedKey) ?? null;

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <View>
          <Text style={styles.title}>{translate('listeningTime')}</Text>
          <Text style={styles.subtitle}>
            {selected
              ? `${Math.round(selected.minutes)} ${translate('minutesUnit')} · ${selected.fullLabel}`
              : ' '}
          </Text>
        </View>
        <View style={styles.rangeTabs}>
          {RANGES.map(r => (
            <Pressable
              key={r.key}
              style={[styles.rangeTab, range === r.key && styles.rangeTabActive]}
              onPress={() => {
                playHapticFeedback();
                setRange(r.key);
              }}
            >
              <Text style={[styles.rangeTabText, range === r.key && styles.rangeTabTextActive]}>
                {translate(r.labelKey)}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      <View style={styles.chartArea}>
        {buckets.map(bucket => {
          const isSelected = bucket.key === selectedKey;
          const barHeight = Math.max((bucket.minutes / maxMinutes) * CHART_HEIGHT, 2);
          return (
            <Pressable
              key={bucket.key}
              style={styles.barSlot}
              onPress={() => {
                playHapticFeedback();
                setSelectedKey(bucket.key);
              }}
              hitSlop={4}
            >
              <View style={styles.barTrack}>
                <View
                  style={[
                    styles.bar,
                    { height: barHeight },
                    isSelected && styles.barActive,
                  ]}
                />
              </View>
              <Text style={styles.barLabel} numberOfLines={1}>
                {bucket.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {!hasData ? <Text style={styles.emptyText}>{translate('listeningEmpty')}</Text> : null}
    </View>
  );
};

const styles = EStyleSheet.create({
  card: {
    padding: 16,
    borderRadius: 16,
    marginHorizontal: 20,
    marginBottom: 16,
    backgroundColor: '$surfaceColor',
    borderWidth: 1,
    borderColor: '$borderColor',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 16,
  },
  title: {
    fontFamily: '$medium',
    fontSize: '$14',
    color: '$gray1',
    textAlign: '$defaultAlign',
  },
  subtitle: {
    marginTop: 2,
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  rangeTabs: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: 10,
    backgroundColor: '$gray7',
  },
  rangeTab: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 8,
  },
  rangeTabActive: {
    backgroundColor: '$primaryColor',
  },
  rangeTabText: {
    fontFamily: '$medium',
    fontSize: '$11',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  rangeTabTextActive: {
    color: '$white',
  },
  chartArea: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    height: CHART_HEIGHT + 20,
  },
  barSlot: {
    flex: 1,
    alignItems: 'center',
  },
  barTrack: {
    width: '100%',
    height: CHART_HEIGHT,
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  bar: {
    width: '68%',
    maxWidth: 24,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    backgroundColor: '$gray5',
  },
  barActive: {
    backgroundColor: '$primaryColor',
  },
  barLabel: {
    marginTop: 6,
    fontFamily: '$regular',
    fontSize: '$10',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  emptyText: {
    marginTop: 12,
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    textAlign: 'center',
  },
});

export default ListeningChart;

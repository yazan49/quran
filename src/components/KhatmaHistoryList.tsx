import React from 'react';
import { View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import { useLanguage } from 'contexts/LanguageContext';
import translate from 'helpers/translate';
import { KhatmaEntry } from 'services/StatsService';
import { formatHistoryDate } from 'helpers/BasicHelper';

const DAY_MS = 24 * 60 * 60 * 1000;

interface Props {
  history: KhatmaEntry[];
}

/** Arabic day counts need 1/2/plural agreement — English just needs the "s", covered by the plural key. */
const formatDays = (days: number): string => {
  if (days === 1) return translate('tookDaySingular');
  if (days === 2) return translate('tookDayDual');
  return translate('tookDaysPlural', String(days));
};

const KhatmaHistoryList = ({ history }: Props) => {
  // Subscribing to language here forces this component to re-render when it
  // changes — translate() itself reads a plain module-level value that React
  // doesn't track, so without this the UI wouldn't update on toggle.
  useLanguage();

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{translate('khatmaHistory')}</Text>
      {history.length === 0 ? (
        <Text style={styles.emptyText}>{translate('khatmaHistoryEmpty')}</Text>
      ) : (
        history.map((entry, index) => {
          const number = history.length - index;
          const days = Math.max(1, Math.ceil((entry.completedAt - entry.startedAt) / DAY_MS));
          return (
            <View key={entry.id} style={styles.row}>
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{number}</Text>
              </View>
              <View style={styles.info}>
                <Text style={styles.date}>{formatHistoryDate(entry.completedAt)}</Text>
                <Text style={styles.meta}>{formatDays(days)}</Text>
              </View>
            </View>
          );
        })
      )}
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
  cardTitle: {
    fontFamily: '$medium',
    fontSize: '$14',
    color: '$gray1',
    marginBottom: 8,
    textAlign: '$defaultAlign',
  },
  emptyText: {
    fontFamily: '$regular',
    fontSize: '$14',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 10,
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
  },
  info: {
    flex: 1,
  },
  date: {
    fontFamily: '$medium',
    fontSize: '$14',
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
});

export default KhatmaHistoryList;

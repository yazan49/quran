import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import Icon from 'components/base/Icon';
import { useLanguage } from 'contexts/LanguageContext';
import translate from 'helpers/translate';
import { KhatmaEntry } from 'services/StatsService';
import { formatHistoryDate } from 'helpers/BasicHelper';
import playHapticFeedback from 'helpers/HapticFeedback';

const DAY_MS = 24 * 60 * 60 * 1000;

interface Props {
  history: KhatmaEntry[];
  onRemove: (id: string) => void;
}

/** Arabic day counts need 1/2/plural agreement — English just needs the "s", covered by the plural key. */
const formatDays = (days: number): string => {
  if (days === 1) return translate('tookDaySingular');
  if (days === 2) return translate('tookDayDual');
  return translate('tookDaysPlural', String(days));
};

const KhatmaHistoryList = ({ history, onRemove }: Props) => {
  // Subscribing to language here forces this component to re-render when it
  // changes — translate() itself reads a plain module-level value that React
  // doesn't track, so without this the UI wouldn't update on toggle.
  useLanguage();

  const confirmRemove = (id: string) => {
    playHapticFeedback();
    Alert.alert(
      translate('removeKhatmaConfirmTitle'),
      translate('removeKhatmaConfirmMessage'),
      [
        { text: translate('cancel'), style: 'cancel' },
        { text: translate('remove'), style: 'destructive', onPress: () => onRemove(id) },
      ]
    );
  };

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
              <Pressable
                style={styles.removeButton}
                onPress={() => confirmRemove(entry.id)}
                hitSlop={8}
              >
                <Icon source="ic_close" style={styles.removeIcon} tintColor={EStyleSheet.value('$gray3')} />
              </Pressable>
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
  removeButton: {
    padding: 6,
  },
  removeIcon: {
    width: 16,
    height: 16,
  },
});

export default KhatmaHistoryList;

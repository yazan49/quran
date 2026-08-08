import React from 'react';
import { Alert, Pressable, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import { useLanguage } from 'contexts/LanguageContext';
import translate from 'helpers/translate';
import playHapticFeedback from 'helpers/HapticFeedback';

const TOTAL_SURAHS = 114;

interface Props {
  daysSinceCycleStart: number | null;
  completedCount: number;
  hasCompletedBefore: boolean;
  onMarkComplete: () => Promise<void>;
}

const KhatmaProgressCard = ({
  daysSinceCycleStart,
  completedCount,
  hasCompletedBefore,
  onMarkComplete,
}: Props) => {
  // Subscribing to language here forces this component to re-render when it
  // changes — translate() itself reads a plain module-level value that React
  // doesn't track, so without this the UI wouldn't update on toggle.
  useLanguage();
  const meterRatio = Math.min(completedCount / TOTAL_SURAHS, 1);

  const confirmManualComplete = () => {
    playHapticFeedback();
    Alert.alert(
      translate('markKhatmaCompleteConfirmTitle'),
      translate('markKhatmaCompleteConfirmMessage'),
      [
        { text: translate('cancel'), style: 'cancel' },
        { text: translate('markComplete'), onPress: onMarkComplete },
      ]
    );
  };

  return (
    <View style={styles.card}>
      <Text style={styles.cardTitle}>{translate('khatmaProgress')}</Text>
      {daysSinceCycleStart != null ? (
        <>
          <Text style={styles.dayCount}>{translate('dayCount', String(daysSinceCycleStart))}</Text>
          <Text style={styles.dayCaption}>
            {translate(hasCompletedBefore ? 'sinceLastKhatma' : 'sinceStartedListening')}
          </Text>
        </>
      ) : null}

      <View style={styles.meterTrack}>
        <View style={[styles.meterFill, { width: `${meterRatio * 100}%` }]} />
      </View>
      <Text style={styles.meterLabel}>
        {translate('khatmaMeter', String(completedCount), String(TOTAL_SURAHS))}
      </Text>

      <Pressable style={styles.manualButton} onPress={confirmManualComplete} hitSlop={8}>
        <Text style={styles.manualButtonText}>{translate('markKhatmaComplete')}</Text>
      </Pressable>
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
  dayCount: {
    fontFamily: '$bold',
    fontSize: '$28',
    color: '$gray1',
    textAlign: '$defaultAlign',
  },
  dayCaption: {
    marginTop: 2,
    marginBottom: 14,
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  meterTrack: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '$gray6',
    overflow: 'hidden',
  },
  meterFill: {
    height: '100%',
    borderRadius: 4,
    backgroundColor: '$primaryColor',
  },
  meterLabel: {
    marginTop: 8,
    fontFamily: '$regular',
    fontSize: '$12',
    color: '$gray3',
    textAlign: '$defaultAlign',
  },
  manualButton: {
    marginTop: 14,
    paddingVertical: 10,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '$borderColor',
  },
  manualButtonText: {
    fontFamily: '$medium',
    fontSize: '$13',
    color: '$primaryColor',
  },
});

export default KhatmaProgressCard;

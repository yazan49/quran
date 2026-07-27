import React from 'react';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import GlassView from 'components/base/GlassView';

interface Props {
  label: string | null;
}

/** Fasting reminder pill for the White Days (Ayyam al-Beed) — hidden when there's nothing to show. */
const WhiteDaysBadge = ({ label }: Props) => {
  if (!label) return null;
  return (
    <GlassView radius={10} style={styles.glass}>
      <Text style={styles.text}>{label}</Text>
    </GlassView>
  );
};

const styles = EStyleSheet.create({
  glass: {
    alignSelf: 'flex-start',
    marginTop: 16,
    paddingVertical: 4,
    paddingHorizontal: 10,
  },
  text: {
    fontFamily: '$medium',
    fontSize: '$12',
    color: '$primaryColor',
  },
});

export default WhiteDaysBadge;

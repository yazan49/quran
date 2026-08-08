import React from 'react';
import { Image, View } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Text from 'components/base/Text';
import GlassView from 'components/base/GlassView';
import { Surah } from 'assets/data/surahs';

interface Props {
  surah: Surah;
  reciterImage: number | null;
}

const PlayerArtwork = ({ surah, reciterImage }: Props) => (
  <View style={styles.artworkArea}>
    <GlassView radius={28} style={styles.artwork}>
      {reciterImage ? (
        <Image
          source={reciterImage}
          style={styles.artworkImage}
          resizeMode="cover"
        />
      ) : (
        <Text style={styles.artworkNumber}>{surah.number}</Text>
      )}
    </GlassView>
  </View>
);

const styles = EStyleSheet.create({
  artworkArea: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artwork: {
    width: 220,
    height: 250,
    alignItems: 'center',
    justifyContent: 'center',
  },
  artworkImage: {
    width: 220,
    height: 250,
  },
  artworkNumber: {
    fontFamily: '$bold',
    fontSize: '$32',
    color: '$primaryColor',
  },
});

export default PlayerArtwork;

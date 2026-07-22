import React from 'react';
import { StyleProp, View, ViewStyle } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import { Attribute, svgList } from 'assets/svgr';

interface Props {
  style?: StyleProp<ViewStyle>;
  source: Attribute;
  tintColor?: string;
  flipX?: boolean;
  flipY?: boolean;
}

const Icon = ({ style, source, tintColor, flipX, flipY }: Props) => {
  const IconComp = svgList[source] as any;
  if (!IconComp) return null;
  const flattened = EStyleSheet.flatten(style);

  return (
    <View
      style={{
        transform: [{ scaleX: flipX ? -1 : 1 }, { scaleY: flipY ? -1 : 1 }],
      }}
    >
      <IconComp tintColor={tintColor} style={style} {...flattened} />
    </View>
  );
};

export default Icon;

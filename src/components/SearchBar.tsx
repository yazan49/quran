import React from 'react';
import { TextInput } from 'react-native';
import EStyleSheet from 'react-native-extended-stylesheet';
import Icon from 'components/base/Icon';
import GlassView from 'components/base/GlassView';
import translate from 'helpers/translate';

interface Props {
  value: string;
  onChangeText: (value: string) => void;
}

const SearchBar = ({ value, onChangeText }: Props) => (
  <GlassView radius={14} style={styles.searchBar}>
    <Icon source="ic_search" style={styles.searchIcon} tintColor={EStyleSheet.value('$gray3')} />
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={translate('searchPlaceholder')}
      placeholderTextColor={EStyleSheet.value('$gray4')}
      style={styles.searchInput}
      autoCorrect={false}
      allowFontScaling={false}
    />
  </GlassView>
);

const styles = EStyleSheet.create({
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 44,
    paddingHorizontal: 14,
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
    textAlign: '$inputAlign',
  },
});

export default SearchBar;

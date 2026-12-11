import React from 'react';
import { TouchableOpacity, Image, StyleSheet } from 'react-native';

type HeaderLeftNavigation = { goBack: () => void };

export const HeaderLeftView = (navigation: HeaderLeftNavigation, isDark: boolean) => {
  return (
    <TouchableOpacity
      onPress={() => navigation.goBack()}
      style={styles.headerContainer}>
      <Image
        source={
          isDark
            ? require('../assets/back_dark.png')
            : require('../assets/back.png')
        }
        style={styles.headerImage}
      />
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  headerContainer: {
    marginLeft: -10,
    paddingRight: 16,
    padding: 10,
  },
  headerImage: { width: 20, height: 20 },
});

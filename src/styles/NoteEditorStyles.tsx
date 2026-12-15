import { StyleSheet } from 'react-native';

import { colors, fonts } from '../config/theme';

export const noteEditorStyles = StyleSheet.create({
  safeArea: { backgroundColor: colors.primaryBlue, flex: 1 },
  toolbar: {
    alignItems: 'flex-start',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    flexDirection: 'row',
    height: 36,
    justifyContent: 'space-between',
  },
  toolbarButton: {
    alignItems: 'center',
    height: 22,
    justifyContent: 'center',
    width: 60,
  },
  content: { backgroundColor: colors.white, flex: 1, paddingHorizontal: 30, paddingTop: 30 },
  title: {
    color: colors.navy,
    fontFamily: fonts.bold,
    fontSize: 36,
    minHeight: 52,
    padding: 0,
  },
  createdAt: {
    color: colors.navy,
    fontFamily: fonts.semiBold,
    fontSize: 16,
    marginBottom: 27,
    marginTop: 12,
  },
  body: {
    color: colors.inputText,
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 24,
    padding: 0,
  },
  pressed: { opacity: 0.65 },
});

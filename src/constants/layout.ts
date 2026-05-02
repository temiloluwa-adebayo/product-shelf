// src/constants/layout.ts

import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

export const Layout = {
  screenWidth: width,
  screenHeight: height,

  // Spacing — 4px base grid
  space2:  2,
  space4:  4,
  space6:  6,
  space8:  8,
  space10: 10,
  space12: 12,
  space16: 16,
  space20: 20,
  space24: 24,
  space32: 32,
  space40: 40,
  space48: 48,
  space64: 64,

  // Border radius
  radius4:  4,
  radius8:  8,
  radius12: 12,
  radius16: 16,
  radius20: 20,
  radius24: 24,
  radiusFull: 9999,

  // Component heights
  inputHeight:   56,
  buttonHeight:  56,
  cardMinHeight: 88,
  headerHeight:  64,
} as const;

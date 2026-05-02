// src/constants/typography.ts

export const Typography = {
  // Font families — loaded from Outfit Google Font
  fontRegular:    'Outfit_400Regular',
  fontMedium:     'Outfit_500Medium',
  fontSemiBold:   'Outfit_600SemiBold',
  fontBold:       'Outfit_700Bold',

  // Size scale
  size10: 10,
  size12: 12,
  size13: 13,
  size14: 14,
  size15: 15,
  size16: 16,
  size18: 18,
  size20: 20,
  size24: 24,
  size28: 28,
  size32: 32,
  size40: 40,
} as const;

// Usage rules:
// - Screen titles: Bold 24px
// - Card titles: SemiBold 16px
// - Body text: Regular 14–15px
// - Labels / captions: Medium 12px uppercase with letter-spacing 0.8px
// - Price values: Bold 18px
// - Buttons: SemiBold 15px
// - Input labels: Medium 13px
// NEVER use system default fonts. ALWAYS specify fontFamily.

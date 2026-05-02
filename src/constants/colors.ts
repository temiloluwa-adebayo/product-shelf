// src/constants/colors.ts

export const Colors = {
  // Backgrounds
  bgBase:        '#0A0A14',   // Primary background — deep navy-black
  bgSurface:     '#10101E',   // Card backgrounds
  bgRaised:      '#181828',   // Input fields, modals
  bgOverlay:     '#1E1E32',   // Active states, overlays

  // Borders
  borderSubtle:  '#22223A',   // Resting borders
  borderActive:  '#7C3AED',   // Focus / active borders

  // Accent — Electric Violet
  accentPrimary: '#7C3AED',   // Primary CTA, active states
  accentBright:  '#9F67FF',   // Hover / highlighted states
  accentGlow:    'rgba(124, 58, 237, 0.20)',  // Glow shadows
  accentDim:     'rgba(124, 58, 237, 0.10)',  // Subtle tints

  // Gold — used ONLY for the 5th product "limit reached" state
  gold:          '#F0B429',
  goldDim:       'rgba(240, 180, 41, 0.15)',

  // Danger — used for delete actions only
  danger:        '#EF4444',
  dangerDim:     'rgba(239, 68, 68, 0.15)',

  // Success
  success:       '#22D3EE',   // Cyan, not green
  successDim:    'rgba(34, 211, 238, 0.12)',

  // Text
  textPrimary:   '#F0F0FF',   // Near-white with violet cast
  textSecondary: '#8888AA',   // Muted labels, metadata
  textDisabled:  '#44445A',   // Placeholders, disabled

  // Special
  white:         '#FFFFFF',
  transparent:   'transparent',
} as const;

// Design tokens from the Figma "Positivus Landing Page" style guide (frame "Style").
// Light theme only.

export const colors = {
  /** Positivus "Green": highlights, selected states, prices. */
  green: '#B9FF66',
  /** Positivus "Dark": text, borders, offset shadows, primary buttons. */
  dark: '#191A23',
  darkPressed: '#000000',
  /** Positivus "Grey": secondary surfaces and cards. */
  grey: '#F3F3F3',
  white: '#FFFFFF',
  /** Secondary text: Dark at reduced strength, for metadata only. */
  darkMuted: '#5E5F6A',
  /** Semantic states (not in the Positivus guide). */
  error: '#D92D20',
  errorSoft: '#FDECEA',
} as const;

export const fonts = {
  regular: 'SpaceGrotesk_400Regular',
  medium: 'SpaceGrotesk_500Medium',
  bold: 'SpaceGrotesk_700Bold',
} as const;

export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;

/**
 * Positivus: labels 7, buttons and fields 14, cards 45 on desktop.
 * Cards use a mobile-scaled 28 so they keep the same silhouette on a 390 pt screen.
 */
export const radius = { label: 7, control: 14, photo: 20, card: 28, sheet: 36, pill: 999 } as const;

/** Positivus card outline: 1 px Dark border plus a solid Dark shadow 5 px below. */
export const outline = {
  borderWidth: 1,
  borderColor: colors.dark,
} as const;

export const offsetShadow = {
  boxShadow: `0px 5px 0px 0px ${colors.dark}`,
} as const;

export const screenPadding = 20;

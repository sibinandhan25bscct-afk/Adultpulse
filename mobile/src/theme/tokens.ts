export const palette = {
  primary: '#5B21B6',
  primaryDark: '#3B0764',
  primarySoft: '#F3E8FF',
  background: '#F8FAFC',
  surface: '#FFFFFF',
  text: '#111827',
  textMuted: '#4B5563',
  border: '#CBD5E1',
  success: '#166534',
  successSoft: '#DCFCE7',
  error: '#B91C1C',
  errorSoft: '#FEE2E2',
  warning: '#92400E',
  warningSoft: '#FEF3C7',
  white: '#FFFFFF',
  transparent: 'transparent',
} as const;

export const typography = {
  title: { fontSize: 32, lineHeight: 40, fontWeight: '700' as const },
  heading: { fontSize: 24, lineHeight: 32, fontWeight: '700' as const },
  subtitle: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '500' as const },
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 8,
  md: 12,
  lg: 16,
  pill: 999,
} as const;

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
} as const;

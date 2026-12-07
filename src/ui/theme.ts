import { useColorScheme } from 'react-native';

import type { Grade } from '../engine';

/**
 * Colori dell'app per tema chiaro e scuro. Contrasto pensato per l'uso in
 * stabilimento: testo principale almeno 7:1 sullo sfondo, accento almeno 4.5:1.
 */
const light = {
  background: '#F2F4F7',
  surface: '#FFFFFF',
  surfaceAlt: '#E9EDF2',
  border: '#C9D1DB',
  text: '#101828',
  textMuted: '#475467',
  primary: '#0B5CAD',
  primaryText: '#FFFFFF',
  primarySoft: '#E1ECF8',
  danger: '#B42318',
  dangerSoft: '#FDECEA',
  warningText: '#8A1C1C',
  grade: { excellent: '#1E7A34', acceptable: '#A15C00', out: '#B42318' } as Record<Grade, string>,
  chart: { stationary: '#475467', movable: '#0B5CAD', feet: '#101828', grid: '#C9D1DB' },
};

type Palette = typeof light;

const dark: Palette = {
  background: '#0C111D',
  surface: '#161B26',
  surfaceAlt: '#1F2633',
  border: '#344054',
  text: '#F5F7FA',
  textMuted: '#A9B4C4',
  primary: '#4F9BEA',
  primaryText: '#0C111D',
  primarySoft: '#16304D',
  danger: '#F97066',
  dangerSoft: '#3B1512',
  warningText: '#FDA29B',
  grade: { excellent: '#47CD6A', acceptable: '#F5A524', out: '#F97066' },
  chart: { stationary: '#A9B4C4', movable: '#4F9BEA', feet: '#F5F7FA', grid: '#344054' },
};

export const spacing = { xs: 4, sm: 8, md: 12, lg: 16, xl: 24, xxl: 32 } as const;
export const radius = { sm: 8, md: 12, lg: 16, pill: 999 } as const;

/** Altezza minima dei controlli: abbondante per l'uso con i guanti. */
export const TOUCH = 56;

/** Larghezza massima del contenuto e soglia oltre la quale si usano due colonne (iPad). */
export const MAX_CONTENT_WIDTH = 920;
export const WIDE_BREAKPOINT = 700;

export const type = {
  title: { fontSize: 26, fontWeight: '700' as const },
  heading: { fontSize: 19, fontWeight: '600' as const },
  body: { fontSize: 17 },
  label: { fontSize: 15, fontWeight: '500' as const },
  small: { fontSize: 14 },
  value: { fontSize: 20, fontWeight: '600' as const, fontVariant: ['tabular-nums' as const] },
};

export type Theme = { dark: boolean; colors: Palette };

export const themes: Record<'light' | 'dark', Theme> = {
  light: { dark: false, colors: light },
  dark: { dark: true, colors: dark },
};

export function useTheme(): Theme {
  return useColorScheme() === 'dark' ? themes.dark : themes.light;
}

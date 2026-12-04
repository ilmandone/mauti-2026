// export type ThemeColorKey = 'mauti-red' | 'mauti-cyan' | 'mauti-gray';

export enum ThemeColorKey {
  PRIMARY = 'mauti-primary',
  SECONDARY = 'mauti-secondary',
  NEUTRAL = 'mauti-neutral',
}
export const THEME_DEFAULT_VALUES = new Map<ThemeColorKey, string>([
  [ThemeColorKey.PRIMARY, 'oklch(58.7% 0.237 23.7)'],
  [ThemeColorKey.SECONDARY, 'oklch(88.8% 0.098 193.1)'],
  [ThemeColorKey.NEUTRAL, 'oklch(87.2% 0.009 258.3)'],
]);

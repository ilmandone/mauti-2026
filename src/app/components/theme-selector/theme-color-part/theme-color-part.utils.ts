export const MIN = 0;
export const MAX = 255;

/** Limits a number to the [MIN, MAX] integer range. */
export function clamp(value: number): number {
  return Math.min(MAX, Math.max(MIN, Math.round(value)));
}

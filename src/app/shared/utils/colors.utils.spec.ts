import { complementaryOklchColor, OklchToRGB, rgbToOklch } from './colors.utils';

describe('complementaryOklchColor', () => {
  it.each([
    ['oklch(60% 0.2 30)', 'oklch(60% 0.2 210)'],
    ['oklch(60% 0.2 270deg)', 'oklch(60% 0.2 90deg)'],
    ['oklch(60% 0.2 -0.25turn)', 'oklch(60% 0.2 0.25turn)'],
  ])('rotates the hue in %s by 180 degrees', (value, expected) => {
    expect(complementaryOklchColor(value)).toBe(expected);
  });

  it('returns null for invalid Oklch values', () => {
    expect(complementaryOklchColor('not-an-oklch-color')).toBeNull();
    expect(complementaryOklchColor('oklch(60% 0.2 1e999deg)')).toBeNull();
  });
});

describe('rgbToOklch', () => {
  it('round-trips RGB colors without drift', () => {
    const drifted: string[] = [];

    for (let r = 0; r <= 255; r += 5) {
      for (let g = 0; g <= 255; g += 5) {
        for (let b = 0; b <= 255; b += 5) {
          const result = OklchToRGB(rgbToOklch({ r, g, b }));
          if (result?.r !== r || result.g !== g || result.b !== b) drifted.push(`${r},${g},${b}`);
        }
      }
    }

    expect(drifted).toEqual([]);
  });
});

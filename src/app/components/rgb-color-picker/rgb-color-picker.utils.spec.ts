import { parseHex, parseOklch, relativeLuminance, rgbToHex } from './rgb-color-picker.utils';

describe('rgb-color-picker.utils', () => {
  it('parses six-digit HEX colors with or without a hash', () => {
    expect(parseHex('#123456')).toEqual({ r: 18, g: 52, b: 86 });
    expect(parseHex('123456')).toEqual({ r: 18, g: 52, b: 86 });
    expect(parseHex('#123')).toBeNull();
  });

  it('converts the reported OKLCH color to sRGB', () => {
    expect(parseOklch('oklch(58.7% 0.237 23.7)')).toEqual({ r: 232, g: 1, b: 45 });
  });

  it('handles large finite hue values without producing invalid channels', () => {
    expect(parseOklch('oklch(50% 0.1 1e308turn)')).toEqual(parseOklch('oklch(50% 0.1 0turn)'));
  });

  it('formats RGB values as clamped six-digit HEX', () => {
    expect(rgbToHex({ r: 300, g: 15.6, b: -2 })).toBe('#ff1000');
  });

  it('returns the expected relative luminance for black and white', () => {
    expect(relativeLuminance({ r: 0, g: 0, b: 0 })).toBe(0);
    expect(relativeLuminance({ r: 255, g: 255, b: 255 })).toBeCloseTo(1);
  });
});

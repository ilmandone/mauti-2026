export interface RGB {
  r: number;
  g: number;
  b: number;
}

interface HSL {
  h: number;
  s: number;
  l: number;
}

export interface ColorSelection {
  hex: string;
  oklch: string;
  complementHex: string;
  complementOklch: string;
}

const OKLCH_NUMBER = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?';
const OKLCH_PATTERN = new RegExp(
  `^oklch\\(\\s*(${OKLCH_NUMBER}%?)\\s+(${OKLCH_NUMBER}%?)\\s+(${OKLCH_NUMBER})(deg|grad|rad|turn)?\\s*\\)$`,
  'i',
);

export function parseHex(hex: string): RGB | null {
  const match = /^#?([\da-f]{6})$/i.exec(hex.trim());
  if (!match) return null;

  const value = Number.parseInt(match[1], 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function parseOklch(value: string): RGB | null {
  const match = OKLCH_PATTERN.exec(value.trim());
  if (!match) return null;

  const lightnessValue = Number.parseFloat(match[1]);
  const lightness = match[1].endsWith('%') ? lightnessValue / 100 : lightnessValue;
  const chromaValue = Number.parseFloat(match[2]);
  const chroma = match[2].endsWith('%') ? chromaValue * 0.004 : chromaValue;
  const hue = Number.parseFloat(match[3]);
  const hueUnit = match[4]?.toLowerCase();

  if (!Number.isFinite(lightness) || !Number.isFinite(chroma) || !Number.isFinite(hue)) {
    return null;
  }

  const clampedLightness = Math.max(0, Math.min(1, lightness));
  const clampedChroma = Math.max(0, chroma);
  const radians = hueToRadians(hue, hueUnit);
  const a = clampedChroma * Math.cos(radians);
  const b = clampedChroma * Math.sin(radians);

  const lmsL = (clampedLightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const lmsM = (clampedLightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const lmsS = (clampedLightness - 0.0894841775 * a - 1.291485548 * b) ** 3;

  return {
    r: toSrgbChannel(4.0767416621 * lmsL - 3.3077115913 * lmsM + 0.2309699292 * lmsS),
    g: toSrgbChannel(-1.2684380046 * lmsL + 2.6097574011 * lmsM - 0.3413193965 * lmsS),
    b: toSrgbChannel(-0.0041960863 * lmsL - 0.7034186147 * lmsM + 1.707614701 * lmsS),
  };
}

function hueToRadians(hue: number, unit: string | undefined): number {
  if (unit === 'grad') return ((hue % 400) * Math.PI) / 200;
  if (unit === 'rad') return hue % (2 * Math.PI);
  if (unit === 'turn') return (hue % 1) * 2 * Math.PI;
  return ((hue % 360) * Math.PI) / 180;
}

function toSrgbChannel(linear: number): number {
  const channel = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(Math.max(0, Math.min(1, channel)) * 255);
}

export function rgbToHex({ r, g, b }: RGB): string {
  return `#${toHexChannel(r)}${toHexChannel(g)}${toHexChannel(b)}`;
}

function toHexChannel(channel: number): string {
  return Math.round(Math.max(0, Math.min(255, channel)))
    .toString(16)
    .padStart(2, '0');
}

export function rgbToHsl({ r, g, b }: RGB): HSL {
  const red = r / 255;
  const green = g / 255;
  const blue = b / 255;
  const max = Math.max(red, green, blue);
  const min = Math.min(red, green, blue);
  const difference = max - min;
  const lightness = (max + min) / 2;

  if (difference === 0) return { h: 0, s: 0, l: lightness };

  const saturation = difference / (1 - Math.abs(2 * lightness - 1));
  let hue: number;
  if (max === red) hue = ((green - blue) / difference) % 6;
  else if (max === green) hue = (blue - red) / difference + 2;
  else hue = (red - green) / difference + 4;

  return { h: (hue * 60 + 360) % 360, s: saturation, l: lightness };
}

function _hslToRgb({ h, s, l }: HSL): RGB {
  const hue = ((h % 360) + 360) % 360;
  const chroma = (1 - Math.abs(2 * l - 1)) * s;
  const x = chroma * (1 - Math.abs(((hue / 60) % 2) - 1));
  const offset = l - chroma / 2;
  let channels: [number, number, number];

  if (hue < 60) channels = [chroma, x, 0];
  else if (hue < 120) channels = [x, chroma, 0];
  else if (hue < 180) channels = [0, chroma, x];
  else if (hue < 240) channels = [0, x, chroma];
  else if (hue < 300) channels = [x, 0, chroma];
  else channels = [chroma, 0, x];

  return {
    r: Math.round((channels[0] + offset) * 255),
    g: Math.round((channels[1] + offset) * 255),
    b: Math.round((channels[2] + offset) * 255),
  };
}

export function complementaryHslColor(rgb: RGB): RGB {
  const hsl = rgbToHsl(rgb);
  return _hslToRgb({ ...hsl, h: (hsl.h + 180) % 360 });
}

function _linearize(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

export function rgbToOklch({ r, g, b }: RGB): string {
  const red = _linearize(r);
  const green = _linearize(g);
  const blue = _linearize(b);

  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);

  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bAxis);
  const hue = chroma < 0.000001 ? 0 : ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360;

  return `oklch(${(lightness * 100).toFixed(1)}% ${chroma.toFixed(3)} ${hue.toFixed(1)})`;
}

export function relativeLuminance({ r, g, b }: RGB): number {
  return 0.2126 * _linearize(r) + 0.7152 * _linearize(g) + 0.0722 * _linearize(b);
}

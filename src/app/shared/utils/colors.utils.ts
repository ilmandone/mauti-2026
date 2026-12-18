export interface RGB {
  r: number;
  g: number;
  b: number;
}

const OKLCH_NUMBER = '[+-]?(?:\\d+(?:\\.\\d*)?|\\.\\d+)(?:e[+-]?\\d+)?';
const OKLCH_PATTERN = new RegExp(
  `^oklch\\(\\s*(${OKLCH_NUMBER}%?)\\s+(${OKLCH_NUMBER}%?)\\s+(${OKLCH_NUMBER})(deg|grad|rad|turn)?\\s*\\)$`,
  'i',
);
const HEX_PATTERN = /^#?([\da-f]{6})$/i;
const TWO_PI = 2 * Math.PI;

/** Fattore di conversione hue -> radianti, per unità. */
const HUE_TO_RADIANS: Record<string, { period: number; factor: number }> = {
  deg: { period: 360, factor: Math.PI / 180 },
  grad: { period: 400, factor: Math.PI / 200 },
  rad: { period: TWO_PI, factor: 1 },
  turn: { period: 1, factor: TWO_PI },
};

/** Tabella precalcolata sRGB (0-255) -> lineare, evita Math.pow ad ogni chiamata. */
const SRGB_TO_LINEAR = Float64Array.from({ length: 256 }, (_, i) => computeLinear(i));

//#region Privates

function computeLinear(channel: number): number {
  const value = channel / 255;
  return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
}

function linearize(channel: number): number {
  // Fast path per canali interi validi; fallback per input non standard.
  return Number.isInteger(channel) && channel >= 0 && channel <= 255
    ? SRGB_TO_LINEAR[channel]
    : computeLinear(channel);
}

function clamp(value: number, min: number, max: number): number {
  return value < min ? min : value > max ? max : value;
}

function cube(x: number): number {
  return x * x * x;
}

function hueToRadians(hue: number, unit: string | undefined): number {
  const { period, factor } = HUE_TO_RADIANS[unit ?? 'deg'];
  return (hue % period) * factor;
}

function toSrgbChannel(linear: number): number {
  const channel = linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(clamp(channel, 0, 1) * 255);
}

function toHexChannel(channel: number): string {
  return Math.round(clamp(channel, 0, 255))
    .toString(16)
    .padStart(2, '0');
}

//#endregion

//#region Conversion

/**
 * Convert hex string to RGB values
 * @param hex
 */
export function hexToRGB(hex: string): RGB | null {
  const match = HEX_PATTERN.exec(hex.trim());
  if (!match) return null;

  const value = Number.parseInt(match[1], 16);
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

export function OklchToRGB(value: string): RGB | null {
  const match = OKLCH_PATTERN.exec(value.trim());
  if (!match) return null;

  const [, lightnessRaw, chromaRaw, hueRaw, unitRaw] = match;

  const lightnessValue = Number.parseFloat(lightnessRaw);
  const lightness = lightnessRaw.endsWith('%') ? lightnessValue / 100 : lightnessValue;
  const chromaValue = Number.parseFloat(chromaRaw);
  const chroma = chromaRaw.endsWith('%') ? chromaValue * 0.004 : chromaValue;
  const hue = Number.parseFloat(hueRaw);

  if (!Number.isFinite(lightness) || !Number.isFinite(chroma) || !Number.isFinite(hue)) {
    return null;
  }

  const L = clamp(lightness, 0, 1);
  const C = Math.max(0, chroma);
  const radians = hueToRadians(hue, unitRaw?.toLowerCase());
  const a = C * Math.cos(radians);
  const b = C * Math.sin(radians);

  const lmsL = cube(L + 0.3963377774 * a + 0.2158037573 * b);
  const lmsM = cube(L - 0.1055613458 * a - 0.0638541728 * b);
  const lmsS = cube(L - 0.0894841775 * a - 1.291485548 * b);

  return {
    r: toSrgbChannel(4.0767416621 * lmsL - 3.3077115913 * lmsM + 0.2309699292 * lmsS),
    g: toSrgbChannel(-1.2684380046 * lmsL + 2.6097574011 * lmsM - 0.3413193965 * lmsS),
    b: toSrgbChannel(-0.0041960863 * lmsL - 0.7034186147 * lmsM + 1.707614701 * lmsS),
  };
}

export function complementaryOklchColor(value: string): string | null {
  const match = OKLCH_PATTERN.exec(value.trim());
  if (!match) return null;

  const [, lightnessRaw, chromaRaw, hueRaw, unitRaw] = match;
  const lightness = Number.parseFloat(lightnessRaw);
  const chroma = Number.parseFloat(chromaRaw);
  const hue = Number.parseFloat(hueRaw);

  if (![lightness, chroma, hue].every(Number.isFinite)) return null;

  const unit = unitRaw?.toLowerCase() ?? 'deg';
  const { period } = HUE_TO_RADIANS[unit];
  const normalizedHue = ((hue % period) + period) % period;
  const complementaryHue = Number(((normalizedHue + period / 2) % period).toFixed(5));

  return `oklch(${lightnessRaw} ${chromaRaw} ${complementaryHue}${unitRaw ?? ''})`;
}

/**
 * Convert RGB value to HEX string
 * @param param0
 * @param param0.r
 * @param param0.g
 * @param param0.b
 */
export function rgbToHex({ r, g, b }: RGB): string {
  return `#${toHexChannel(r)}${toHexChannel(g)}${toHexChannel(b)}`;
}

/**
 * Complementare HSL (hue + 180°, stessi S e L).
 *
 * Ruotare l'hue di 180° mantenendo S e L equivale a riflettere ogni canale
 * rispetto al punto medio: c' = max + min - c. Niente conversioni
 * RGB -> HSL -> RGB, niente oggetti intermedi, nessun errore di arrotondamento.
 */
export function complementaryHslColor({ r, g, b }: RGB): RGB {
  const sum = Math.max(r, g, b) + Math.min(r, g, b);
  return { r: sum - r, g: sum - g, b: sum - b };
}

/**
 * Convert RGB values to an Oklch string.
 * The precision is high enough for every 8-bit RGB color to survive a round trip through OklchToRGB.
 */
export function rgbToOklch({ r, g, b }: RGB): string {
  const red = linearize(r);
  const green = linearize(g);
  const blue = linearize(b);

  const l = Math.cbrt(0.4122214708 * red + 0.5363325363 * green + 0.0514459929 * blue);
  const m = Math.cbrt(0.2119034982 * red + 0.6806995451 * green + 0.1073969566 * blue);
  const s = Math.cbrt(0.0883024619 * red + 0.2817188376 * green + 0.6299787005 * blue);

  const lightness = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const a = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const bAxis = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(a, bAxis);
  const hue = chroma < 0.000001 ? 0 : ((Math.atan2(bAxis, a) * 180) / Math.PI + 360) % 360;

  return `oklch(${(lightness * 100).toFixed(3)}% ${chroma.toFixed(5)} ${hue.toFixed(3)})`;
}

//#endregion

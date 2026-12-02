/** Contrasto minimo (WCAG AA, testo normale) del colore speculare su sfondo bianco. */
const MIN_CONTRAST = 2.5;

export interface HSV {
  h: number;
  s: number;
  v: number
} // h: 0-360, s/v: 0-1

export const contrastOnWhite = (rgb: number[]) => 1.05 / (luminance(rgb) + 0.05);

export const toHex = (rgb: number[]) =>
  '#' + rgb.map(c => Math.round(c).toString(16).padStart(2, '0')).join('');

export function hsvToRgb({h, s, v}: HSV): [number, number, number] {
  const f = (n: number) => {
    const k = (n + h / 60) % 6;
    return v - v * s * Math.max(0, Math.min(k, 4 - k, 1));
  };
  return [f(5) * 255, f(3) * 255, f(1) * 255];
}

export function rgbToHsv(r: number, g: number, b: number): HSV {
  r /= 255;
  g /= 255;
  b /= 255;
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return {h: (h * 60 + 360) % 360, s: max ? d / max : 0, v: max};
}

export function parseHex(hex: string): [number, number, number] | null {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

export function luminance([r, g, b]: number[]): number {
  const [R, G, B] = [r, g, b].map(c => {
    c /= 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * R + 0.7152 * G + 0.0722 * B;
}



/**
 * Colore speculare: tonalità opposta sulla ruota (+180°), stessa saturazione.
 * La luminosità viene abbassata finché il colore non è leggibile su fondo chiaro.
 */
/**
 * Specular color: opposite tone on the wheel, same saturation
 * Brightness lowered to keep the color readable on white background
 * @param base
 */
export function mirrorColor(base: HSV): HSV {
  const mirror: HSV = {h: (base.h + 180) % 360, s: base.s, v: base.v};
  while (contrastOnWhite(hsvToRgb(mirror)) < MIN_CONTRAST && mirror.v > 0.1) {
    mirror.v = Math.max(0.1, mirror.v - 0.02);
  }
  return mirror;
}

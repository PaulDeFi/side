/** Vert sapin (CTA, cadre, bandeau, progression). Rouge et or en accents. */
export const PINE = "#1b4d36";
export const HOLLY = "#c8102e";
export const GOLD = "#c9a227";
/** Or assombri pour le texte sur blanc (AA). */
export const GOLD_INK = "#8a6c12";
export const MUTED_FG = "#5f686f";
export const MUTED_BG = "#f2f8f3";
export const WHITE = "#ffffff";

function srgbChannel(byte: number): number {
  const c = byte / 255;
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)];
}

export function relativeLuminance(hex: string): number {
  const [r, g, b] = hexToRgb(hex);
  return 0.2126 * srgbChannel(r) + 0.7152 * srgbChannel(g) + 0.0722 * srgbChannel(b);
}

/** Contraste WCAG 2.x : (L1 + 0.05) / (L2 + 0.05). */
export function contrastRatio(foreground: string, background: string): number {
  const a = relativeLuminance(foreground);
  const b = relativeLuminance(background);
  const [hi, lo] = a > b ? [a, b] : [b, a];
  return (hi + 0.05) / (lo + 0.05);
}

export function meetsAaNormalText(foreground: string, background: string): boolean {
  return contrastRatio(foreground, background) >= 4.5;
}

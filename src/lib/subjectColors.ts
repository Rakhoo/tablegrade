import type { SchoolClass } from "../db";
import { MIXED } from "./settings";

/**
 * Hues of the class colors, evenly spread around the color wheel with equal lightness and
 * chroma (OKLCH 0.6 / 0.12): blue, ochre, orange, teal, olive, violet, green, red. The order
 * matches the subject hash below.
 */
const HUES = [
  "#4c82c6",
  "#a57710",
  "#b86838",
  "#009696",
  "#7e8826",
  "#8c6ebd",
  "#439458",
  "#bd605f",
];

/**
 * Start value of the subject hash, chosen so that common German subjects spread evenly over
 * the hues and usual subject pairs (Mathematik/Physik, Deutsch/Englisch, Biologie/Chemie, …)
 * get different ones.
 */
const HASH_SEED = 4880;

/** Share of the theme's ink color in each hue, so the classes fit the selected theme. */
const THEME_SHARE = 18;

/** Position of mixed offers on a scale of nine levels: between 7 and 8. */
const MIXED_LEVEL = 2.5 / 8;

/** Share of the hue in the tile fill, from the lowest to the highest level. */
const FILL_SHARE = [16, 50];
/** Share of the hue in the text, the rest is the theme's ink; checked for 4.5:1. */
const TEXT_SHARE = [45, 30];
/** Share of the theme's ink in the border of the highest level, so it stays visible. */
const MAX_BORDER_INK = 35;

/** Index of the hue of a subject: an FNV-1a hash with a final mix of the low bits. */
function hueIndex(subject: string) {
  let hash = HASH_SEED;
  for (const char of subject.trim().toLowerCase()) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  return (hash >>> 0) % HUES.length;
}

/** CSS mix of two colors in sRGB; `share` is the percentage of `color`. */
const mix = (color: string, share: number, base: string) =>
  `color-mix(in srgb, ${color} ${share.toFixed(1)}%, ${base})`;

/**
 * Stable color of a class as CSS colors: the subject's name picks the hue, so it never
 * changes between sessions, and the level sets the shade, from light (5) to dark (Q2). The
 * colors mix with the theme's tokens, so they follow the theme and its dark mode.
 */
export function getClassColor(
  { subject, number }: Pick<SchoolClass, "subject" | "number">,
  levels: string[],
) {
  const shaded = levels.filter((level) => level != MIXED);
  const shade =
    number == MIXED
      ? MIXED_LEVEL
      : Math.max(shaded.indexOf(number), 0) / Math.max(shaded.length - 1, 1);
  const between = ([low, high]: number[]) => low + (high - low) * shade;
  const hue = mix(
    HUES[hueIndex(subject)],
    100 - THEME_SHARE,
    "var(--color-brand-500)",
  );
  return {
    background: mix(hue, between(FILL_SHARE), "var(--color-surface)"),
    accent: mix(hue, 100 - shade * MAX_BORDER_INK, "var(--color-ink)"),
    text: mix(hue, between(TEXT_SHARE), "var(--color-ink)"),
  };
}

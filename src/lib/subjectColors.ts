import type { SchoolClass } from "../db";
import { MIXED } from "./settings";
import { CLASS_HUE_COUNT } from "./themes";

/**
 * Start value of the subject hash, chosen so that common German subjects spread evenly over
 * the theme's class hues and usual subject pairs (Mathematik/Deutsch, Mathematik/Physik,
 * Deutsch/Englisch, …) mostly get hues at least two steps apart.
 */
const HASH_SEED = 104717;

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
  return (hash >>> 0) % CLASS_HUE_COUNT;
}

/** CSS mix of two colors in sRGB; `share` is the percentage of `color`. */
const mix = (color: string, share: number, base: string) =>
  `color-mix(in srgb, ${color} ${share.toFixed(1)}%, ${base})`;

/**
 * Color of a class as CSS colors: the subject's name picks one of the theme's class hues, so
 * it stays the same within a theme and changes with it, and the level sets the shade, from
 * light (5) to dark (Q2). The colors mix with the theme's tokens and follow its dark mode.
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
  const hue = `var(--color-class-${hueIndex(subject)})`;
  return {
    background: mix(hue, between(FILL_SHARE), "var(--color-surface)"),
    accent: mix(hue, 100 - shade * MAX_BORDER_INK, "var(--color-ink)"),
    text: mix(hue, between(TEXT_SHARE), "var(--color-ink)"),
  };
}

import type { SchoolClass } from "../db";
import { MIXED } from "./settings";
import { CLASS_HUE_COUNT } from "./themes";

/**
 * Start value of the subject hash, chosen so that common German subjects and their usual
 * short forms (MA, MU, KU, KULT, …) spread evenly and usual pairs mostly get distant hues.
 */
const HASH_SEED = 4917595;

/** Position of mixed offers on a scale of nine levels: between 7 and 8. */
const MIXED_LEVEL = 2.5 / 8;

/** Share of the hue in the tile fill, from the lowest to the highest level. */
const FILL_SHARE = [16, 50];
/** Share of the hue in the text, the rest is the theme's ink; checked for 4.5:1. */
const TEXT_SHARE = [45, 30];
/** Share of the theme's ink in the border of the highest level, so it stays visible. */
const MAX_BORDER_INK = 35;

/** Subject as compared for colors: "Ma " and "MA" are the same subject. */
const toKey = (subject: string) => subject.trim().toLowerCase();

/** Preferred hue of a subject: an FNV-1a hash with a final mix of the low bits. */
function preferredHue(key: string) {
  let hash = HASH_SEED;
  for (const char of key) {
    hash = Math.imul(hash ^ char.charCodeAt(0), 16777619);
  }
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x85ebca6b);
  hash ^= hash >>> 13;
  return (hash >>> 0) % CLASS_HUE_COUNT;
}

/** Distance of a hue to the nearest hue in `taken`; the hues lie on an arc, not a circle. */
const distanceToTaken = (hue: number, taken: number[]) =>
  Math.min(...taken.map((other) => Math.abs(hue - other)), CLASS_HUE_COUNT);

/**
 * Hue index per subject key, so that the teacher's subjects get different hues as long as
 * there are enough: each subject takes its preferred hue if it is free, otherwise the free hue
 * farthest from the taken ones. Alphabetical order keeps the result stable between devices.
 */
export function assignClassHues(subjects: string[]) {
  const keys = [...new Set(subjects.map(toKey))].sort();
  const uses = Array<number>(CLASS_HUE_COUNT).fill(0);
  const hues = new Map<string, number>();
  for (const key of keys) {
    const preferred = preferredHue(key);
    const fewest = Math.min(...uses);
    const taken = uses.flatMap((count, hue) => (count > fewest ? [hue] : []));
    const free = uses.flatMap((count, hue) => (count == fewest ? [hue] : []));
    const hue = free.includes(preferred)
      ? preferred
      : free.reduce((best, candidate) =>
          distanceToTaken(candidate, taken) > distanceToTaken(best, taken)
            ? candidate
            : best,
        );
    uses[hue]++;
    hues.set(key, hue);
  }
  return hues;
}

/** CSS mix of two colors in sRGB; `share` is the percentage of `color`. */
const mix = (color: string, share: number, base: string) =>
  `color-mix(in srgb, ${color} ${share.toFixed(1)}%, ${base})`;

/**
 * Color of a class as CSS colors: `hues` (from `assignClassHues`) picks one of the theme's
 * class hues for the subject, and the level sets the shade, from light (5) to dark (Q2). The
 * colors mix with the theme's tokens and follow its dark mode.
 */
export function getClassColor(
  { subject, number }: Pick<SchoolClass, "subject" | "number">,
  levels: string[],
  hues: Map<string, number>,
) {
  const shaded = levels.filter((level) => level != MIXED);
  const shade =
    number == MIXED
      ? MIXED_LEVEL
      : Math.max(shaded.indexOf(number), 0) / Math.max(shaded.length - 1, 1);
  const between = ([low, high]: number[]) => low + (high - low) * shade;
  const key = toKey(subject);
  const hue = `var(--color-class-${hues.get(key) ?? preferredHue(key)})`;
  return {
    background: mix(hue, between(FILL_SHARE), "var(--color-surface)"),
    accent: mix(hue, 100 - shade * MAX_BORDER_INK, "var(--color-ink)"),
    text: mix(hue, between(TEXT_SHARE), "var(--color-ink)"),
  };
}

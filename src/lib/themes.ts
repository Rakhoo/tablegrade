import { mixColors, oklchToHex } from "./colors";

export type ColorMode = "light" | "dark" | "system";

type ThemePalette = {
  label: string;
  /** Main color from lightest to darkest (50, 100, 200, 300, 400, 500, 600, 700). */
  brand: string[];
  /** Accent color (50, 100, 400). */
  accent: string[];
  /**
   * Arc of the class hues in OKLCH degrees around the main color, and their chroma, so the
   * timetable stays in the theme's spectrum.
   */
  classes: { from: number; to: number; chroma: number };
};

/**
 * Selectable color themes: each one an ink on its paper, as in DESIGN.md. The ink is the
 * action color, the paper tints the canvas and the classroom floor, the accent is a counter
 * color for hints. Each theme derives its own dark mode.
 */
export const THEMES = {
  royal: {
    label: "Königsblau",
    brand: [
      "#eef3fc",
      "#dde7f8",
      "#bccff1",
      "#8fb0e6",
      "#5d89d6",
      "#3a68c2",
      "#2350a8",
      "#1b3d82",
    ],
    accent: ["#fdf7ec", "#faecd2", "#d39a3a"],
    classes: { from: 185, to: 335, chroma: 0.12 },
  },
  petrol: {
    label: "Petrol",
    brand: [
      "#edf6f7",
      "#d8edef",
      "#b2dadf",
      "#7fbfc7",
      "#4a9da8",
      "#2d7f8b",
      "#1f6772",
      "#18525b",
    ],
    accent: ["#fdf4f1", "#fae4dc", "#d8775a"],
    classes: { from: 135, to: 285, chroma: 0.1 },
  },
  green: {
    label: "Tannengrün",
    brand: [
      "#eef6f2",
      "#dcece4",
      "#b9d9c9",
      "#8bbfa6",
      "#5a9e7f",
      "#3a8062",
      "#2a684f",
      "#20523e",
    ],
    accent: ["#fbf8ee", "#f3ecd2", "#b9973e"],
    classes: { from: 85, to: 235, chroma: 0.1 },
  },
  violet: {
    label: "Violett",
    brand: [
      "#f5f1fb",
      "#ebe3f7",
      "#d6c6ef",
      "#b89de3",
      "#9471d1",
      "#7550ba",
      "#5f3aa0",
      "#4a2d7e",
    ],
    accent: ["#fdf3f6", "#f9e3ea", "#cf6f8f"],
    classes: { from: 235, to: 385, chroma: 0.12 },
  },
  sepia: {
    label: "Sepia",
    brand: [
      "#f8f3ee",
      "#f0e6dc",
      "#e0ccb8",
      "#c9a98a",
      "#a9825f",
      "#8a6444",
      "#714f35",
      "#5a3e2a",
    ],
    accent: ["#f2f6f8", "#e2ebf0", "#5f8aa3"],
    classes: { from: 10, to: 120, chroma: 0.09 },
  },
  graphite: {
    label: "Graphit",
    brand: [
      "#f3f4f6",
      "#e6e8ec",
      "#cdd1d9",
      "#a9afbb",
      "#7f8796",
      "#5f6777",
      "#4a5161",
      "#383e4b",
    ],
    accent: ["#f2f6fb", "#e3ecf6", "#4f7cc0"],
    classes: { from: 0, to: 300, chroma: 0.06 },
  },
} satisfies Record<string, ThemePalette>;

export type ThemeId = keyof typeof THEMES;

/** The theme of new installations. */
export const DEFAULT_THEME: ThemeId = "royal";

/** Ids of earlier themes, mapped to the nearest current one, e.g. from old backups. */
const FORMER_THEMES: Record<string, ThemeId> = {
  stamp: "royal",
  ocean: "royal",
  lavender: "violet",
  sage: "green",
  coral: "sepia",
  slate: "graphite",
};

/** A stored theme id as a current one; unknown ids get the default theme. */
export const toThemeId = (id: string): ThemeId =>
  Object.hasOwn(THEMES, id)
    ? (id as ThemeId)
    : Object.hasOwn(FORMER_THEMES, id)
      ? FORMER_THEMES[id]
      : DEFAULT_THEME;

const BRAND_STEPS = [50, 100, 200, 300, 400, 500, 600, 700];

/** Number of class hues per theme; the subject hash in `subjectColors.ts` picks one. */
export const CLASS_HUE_COUNT = 6;

/** OKLCH lightness of the class hues; the text shares in `subjectColors.ts` keep 4.5:1. */
const CLASS_LIGHTNESS = 0.6;

/** The class hues of a theme, evenly spread over its arc, as `#rrggbb`. */
function getClassHues({ from, to, chroma }: ThemePalette["classes"]) {
  return Array.from({ length: CLASS_HUE_COUNT }, (_, index) =>
    oklchToHex(
      CLASS_LIGHTNESS,
      chroma,
      from + ((to - from) * index) / (CLASS_HUE_COUNT - 1),
    ),
  );
}

/** Colors of a theme as CSS variable values; the names match the tokens in `index.css`. */
export function getThemeTokens(id: ThemeId, dark: boolean) {
  const { brand, accent, classes } = THEMES[id];
  const main = brand[5];
  const canvas = dark
    ? mixColors(brand[7], "#0e0e14", 0.82)
    : mixColors(brand[1], "#ffffff", 0.45);
  const surface = dark ? mixColors(brand[7], "#14141c", 0.68) : "#ffffff";

  // In dark mode the light steps become tinted dark surfaces, the main color stays for
  // actions (white text on it keeps 4.5:1) and 700 turns light for text on tints
  const brandScale = dark
    ? [
        ...[0.9, 0.84, 0.7, 0.5, 0.28, 0, 0].map((amount) =>
          mixColors(main, surface, amount),
        ),
        mixColors(main, "#ffffff", 0.45),
      ]
    : brand;
  const accentScale = dark
    ? [mixColors(accent[2], surface, 0.86), mixColors(accent[2], surface, 0.74)]
    : accent;

  return {
    canvas,
    surface,
    ink: dark
      ? mixColors("#ffffff", main, 0.08)
      : mixColors(brand[7], "#14121f", 0.75),
    muted: dark
      ? mixColors("#b9b7c6", main, 0.15)
      : mixColors(brand[7], "#5e5e6a", 0.6),
    line: dark
      ? mixColors(surface, "#ffffff", 0.1)
      : mixColors(brand[1], "#ffffff", 0.35),
    ...Object.fromEntries(
      BRAND_STEPS.map((step, index) => [`brand-${step}`, brandScale[index]]),
    ),
    "accent-50": accentScale[0],
    "accent-100": accentScale[1],
    "accent-400": accent[2],
    // Class hues, mixed with surface and ink per level in `subjectColors.ts`
    ...Object.fromEntries(
      getClassHues(classes).map((hue, index) => [`class-${index}`, hue]),
    ),
    "warning-1": dark ? mixColors("#e3a400", surface, 0.72) : "#fff3c4",
    "warning-2": dark ? mixColors("#d6455d", surface, 0.68) : "#ffdde3",
    // State colors, the same hues in every theme: fills carry white text, `danger-text` is
    // for text on surfaces
    success: dark ? "#4fae7c" : "#1f6e43",
    caution: dark ? "#e0a33c" : "#b86e00",
    danger: "#b42d1c",
    "danger-text": dark ? "#f28b7f" : "#b42d1c",
    "danger-tint": dark ? mixColors("#b42d1c", surface, 0.75) : "#fbe7e4",
    // Yellow of the class comments, unlike the lesson comments in the theme's colors
    "note-100": dark ? mixColors("#f2c200", surface, 0.78) : "#fff7c2",
    "note-600": dark ? "#f2c94c" : "#a37800",
  } as Record<string, string> & {
    canvas: string;
    surface: string;
    ink: string;
    muted: string;
    line: string;
    danger: string;
  };
}

import { mixColors } from "./colors";

export type ColorMode = "light" | "dark" | "system";

type ThemePalette = {
  label: string;
  /** Main color from lightest to darkest (50, 100, 200, 300, 400, 500, 600, 700). */
  brand: string[];
  /** Accent color (50, 100, 400). */
  accent: string[];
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

/** Colors of a theme as CSS variable values; the names match the tokens in `index.css`. */
export function getThemeTokens(id: ThemeId, dark: boolean) {
  const { brand, accent } = THEMES[id];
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

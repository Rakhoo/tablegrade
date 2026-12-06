/** Mixes two `#rrggbb` colors; `amount` 0 returns `from`, 1 returns `to`. */
export function mixColors(from: string, to: string, amount: number) {
  const channel = (color: string, index: number) =>
    parseInt(color.slice(1 + index * 2, 3 + index * 2), 16);
  const mixed = [0, 1, 2].map((index) =>
    Math.round(
      channel(from, index) +
        (channel(to, index) - channel(from, index)) * amount,
    )
      .toString(16)
      .padStart(2, "0"),
  );
  return `#${mixed.join("")}`;
}

/**
 * A palette of choices with `current` in front when it is not part of it, e.g. a color from
 * an earlier palette, so the stored choice stays visible and selected.
 */
export const withCurrent = (palette: readonly string[], current: string) =>
  palette.includes(current) ? palette : [current, ...palette];

/** A linear sRGB channel (0–1) as a gamma-encoded, clipped two-digit hex value. */
function toHexChannel(linear: number) {
  const encoded =
    linear <= 0.0031308 ? 12.92 * linear : 1.055 * linear ** (1 / 2.4) - 0.055;
  return Math.round(Math.min(Math.max(encoded, 0), 1) * 255)
    .toString(16)
    .padStart(2, "0");
}

/**
 * An OKLCH color as `#rrggbb`: equal `lightness` and `chroma` give equally bright and
 * colorful results at every `hue` (degrees). Colors outside sRGB are clipped per channel.
 */
export function oklchToHex(lightness: number, chroma: number, hue: number) {
  const angle = (hue * Math.PI) / 180;
  const a = chroma * Math.cos(angle);
  const b = chroma * Math.sin(angle);
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return `#${[
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ]
    .map(toHexChannel)
    .join("")}`;
}

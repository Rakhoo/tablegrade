/** Shades of the feather between the ink and the surface, so it follows theme and dark mode. */
const VANE_LIGHT =
  "color-mix(in srgb, var(--color-ink) 78%, var(--color-surface))";
const SHAFT = "color-mix(in srgb, var(--color-ink) 45%, var(--color-surface))";

/**
 * The motif of the app icon without its tile: a quill in a tilted stamp frame, drawn in the
 * current theme's colors (frame and nib in the action color, the feather in ink). The paths
 * match `public/favicon.svg`; the view box is cut to the motif.
 */
export function AppMark({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="44 55 360 413" className={className} aria-hidden="true">
      <rect
        x="79"
        y="147"
        width="286"
        height="286"
        fill="var(--color-surface)"
        stroke="var(--color-brand-600)"
        strokeWidth="26"
        transform="rotate(-6 222 290)"
      />
      <g transform="translate(262 236) rotate(38) scale(0.8) translate(0 37)">
        <path
          d="M0 22L-18 2L-44 -48L-60 -100L-36 -106L-68 -140L-76 -192L-52 -198L-74 -226L-56 -264L-22 -294L0 -304Z"
          fill="var(--color-ink)"
        />
        <path
          d="M0 22L0 -304L16 -288L34 -252L22 -240L44 -212L50 -162L44 -112L28 -106L38 -72L24 -32L10 4Z"
          fill={VANE_LIGHT}
        />
        <path d="M0 -292V30" stroke={SHAFT} strokeWidth="6" />
        <path d="M-40 26H40V46H-40Z" fill="var(--color-brand-600)" />
        <path d="M-52 58H52V118L0 230L-52 118Z" fill="var(--color-brand-600)" />
        <g fill="none" stroke="var(--color-surface)" strokeLinejoin="miter">
          <path
            d="M-20 128L-4 144L32 106"
            strokeWidth="14"
            strokeLinecap="square"
          />
          <path d="M-4 142L0 240" strokeWidth="6" />
        </g>
      </g>
    </svg>
  );
}

import { StampEdge } from "../../components/StampEdge";
import type { Trait } from "../../db";
import { rowTilt, textSeed } from "../../lib/stampShape";

type TraitRowProps = {
  traits: Trait[];
  /** The traits of this student. */
  traitIds: string[];
};

/**
 * Small tilted stamps in the seat's bottom padding with the first two letters of each trait,
 * one fixed slot per trait, so a trait is also recognizable by its position and its tilt: from
 * -5° in the first slot to +5° in the last, like the grades. Every seat has
 * this padding, so photo and name do not move.
 */
export function TraitRow({ traits, traitIds }: TraitRowProps) {
  if (!traits.some((trait) => traitIds.includes(trait.id))) return null;
  return (
    // 9px squares in the 10px bottom padding; they shrink when many traits share a narrow seat
    <span className="pointer-events-none absolute inset-x-2 bottom-px flex justify-center gap-px">
      {traits.map((trait, index) => (
        <span
          key={trait.id}
          title={trait.name}
          className={
            "stamp-tilt relative isolate flex aspect-square max-w-[9px] min-w-0 flex-1 " +
            (traitIds.includes(trait.id) ? "" : "invisible")
          }
          style={{ rotate: `${rowTilt(index, traits.length)}deg` }}
        >
          {/* Drawn in the letters' 18 units, as the square scales with the seat */}
          <StampEdge
            color={trait.color}
            seed={textSeed(trait.id)}
            radius={2}
            size={{ width: 18, height: 18 }}
          />
          <TraitLetters text={firstLetters(trait.name)} />
        </span>
      ))}
    </span>
  );
}

/** Width of the label text in SVG units (the square is 18); wider text is squeezed to it. */
const LETTERS_WIDTH = 14;

const graphemes = new Intl.Segmenter("de", { granularity: "grapheme" });

/** First two characters of a trait name, keeping umlauts with accents and emoji whole. */
const firstLetters = (name: string) =>
  Array.from(graphemes.segment(name.trim()), ({ segment }) => segment)
    .slice(0, 2)
    .join("");

/** Squeezes the text only when it is wider than the square allows, e.g. "WM" or emoji. */
const fitLetters = (node: SVGTextElement | null) => {
  if (node && node.getComputedTextLength() > LETTERS_WIDTH) {
    node.setAttribute("textLength", String(LETTERS_WIDTH));
  }
};

type TraitLettersProps = {
  /** The first two characters of the trait. */
  text: string;
};

/**
 * The letters of a trait label as SVG text, scaled with the square, so they fit it the same
 * way on every device, whatever font size or minimum the browser applies. A dark
 * halo keeps the white letters readable on light trait colors without changing them.
 */
function TraitLetters({ text }: TraitLettersProps) {
  return (
    <svg viewBox="0 0 18 18" className="size-full" aria-hidden>
      {/* The key measures a renamed trait anew */}
      <text
        key={text}
        x="9"
        y="9.5"
        textAnchor="middle"
        dominantBaseline="central"
        ref={fitLetters}
        lengthAdjust="spacingAndGlyphs"
        fontSize="11"
        fontWeight="700"
        fill="white"
        stroke="rgb(0 0 0 / 0.5)"
        strokeWidth="1.5"
        paintOrder="stroke"
      >
        {text}
      </text>
    </svg>
  );
}

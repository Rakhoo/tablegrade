import { useGradeColor, useGradeFormat } from "../hooks/useGradeFormat";
import { NOT_GRADED } from "../lib/grades";
import { GradeIcon } from "./GradeIcon";

/** White inner frame that makes a colored badge look stamped. */
export const STAMP_FRAME = "inset 0 0 0 1.5px rgb(255 255 255 / 0.85)";

type MarkBadgeProps = {
  mark: number;
  /** Side length in pixels; the text scales along. */
  size?: number;
  className?: string;
};

/**
 * Small square stamp with a mark like "2+", or its points in classes using points: slightly
 * tilted, with a white inner frame. Always a square, also with a tendency: two characters at
 * half the side length fit without padding. "nb" shows its symbol from the settings.
 */
export function MarkBadge({ mark, size = 24, className = "" }: MarkBadgeProps) {
  const formatGrade = useGradeFormat();
  const getGradeColor = useGradeColor();
  if (mark == NOT_GRADED) {
    return (
      <span className={`inline-flex shrink-0 rounded-sm ${className}`}>
        <GradeIcon grade={mark} size={size} />
      </span>
    );
  }
  return (
    <span
      className={`inline-flex shrink-0 -rotate-4 items-center justify-center rounded-sm font-bold tracking-tighter whitespace-nowrap text-white ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size / 2,
        background: getGradeColor(mark),
        boxShadow: STAMP_FRAME,
        borderColor: "var(--color-surface)",
      }}
    >
      {formatGrade(mark).replace("-", "−")}
    </span>
  );
}

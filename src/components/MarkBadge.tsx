import { useGradeColor, useGradeFormat } from "../hooks/useGradeFormat";
import { NOT_GRADED } from "../lib/grades";
import { GradeIcon } from "./GradeIcon";

type MarkBadgeProps = {
  mark: number;
  /** Side length in pixels; the text scales along. */
  size?: number;
  className?: string;
};

/**
 * Small square stamp with a mark like "2+", or its points in classes using points: slightly
 * tilted. Always a square, also with a tendency: two characters at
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
      }}
    >
      {formatGrade(mark).replace("-", "−")}
    </span>
  );
}

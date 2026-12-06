import { useGradeColor, useGradeFormat } from "../hooks/useGradeFormat";
import { NOT_GRADED } from "../lib/grades";
import { stampSeed, stampTilt } from "../lib/stampShape";
import { StampEdge } from "./StampEdge";
import { GradeIcon } from "./GradeIcon";

type MarkBadgeProps = {
  mark: number;
  /** Side length in pixels; the text scales along. */
  size?: number;
  className?: string;
};

/**
 * Small square stamp with a mark like "2+", or its points in classes using points: tilted by
 * its value, with a slightly worn edge. Always a square, also with a tendency: two characters at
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
      className={`stamp-tilt relative isolate inline-flex shrink-0 items-center justify-center font-bold tracking-tighter whitespace-nowrap text-white ${className}`}
      style={{
        width: size,
        height: size,
        fontSize: size / 2,
        transform: `rotate(${stampTilt(mark)}deg)`,
      }}
    >
      <StampEdge
        color={getGradeColor(mark)}
        seed={stampSeed(mark)}
        radius={size / 8}
        size={{ width: size, height: size }}
      />
      {formatGrade(mark).replace("-", "−")}
    </span>
  );
}

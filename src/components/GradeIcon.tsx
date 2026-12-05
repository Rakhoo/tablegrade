import { useGradeColor, useGradeFormat } from "../hooks/useGradeFormat";
import { useSettings } from "../hooks/useSettings";
import { ABSENT_COLOR, NOT_GRADED, NOT_GRADED_COLOR } from "../lib/grades";
import { AbsentBadge, GradeBadge, NotGradedBadge } from "./GradeBadge";

type GradeIconProps = {
  /** The grade; without one the "excused" symbol is shown. */
  grade?: number;
  size?: number;
  /** Grades get a white inner frame, see `GradeBadge`. */
  framed?: boolean;
};

/** Symbol of a grade, of "excused" or of "nb", as selected in the settings. */
export function GradeIcon({
  grade,
  size = 32,
  framed = false,
}: GradeIconProps) {
  const { gradeSymbols, absentSymbol, notGradedSymbol } = useSettings();
  const formatGrade = useGradeFormat();
  const getGradeColor = useGradeColor();
  if (grade == null) {
    return (
      <AbsentBadge symbol={absentSymbol} color={ABSENT_COLOR} size={size} />
    );
  }
  if (grade == NOT_GRADED) {
    return (
      <NotGradedBadge
        symbol={notGradedSymbol}
        color={NOT_GRADED_COLOR}
        size={size}
      />
    );
  }
  return (
    <GradeBadge
      symbol={gradeSymbols[grade]?.symbol ?? "value"}
      value={grade}
      label={formatGrade(grade)}
      color={getGradeColor(grade)}
      size={size}
      framed={framed}
    />
  );
}

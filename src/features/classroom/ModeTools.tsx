import type { ReactNode } from "react";
import { GradeToolButton } from "../../components/GradePicker";
import { GradeToolBar, LessonTypeButton } from "../../components/GradeToolBar";
import { CompleteStamp } from "../../components/CompleteStamp";
import type { SchoolClass } from "../../db";
import { formatClassName } from "../../lib/formatters";
import type { GradeTarget } from "../../lib/gradeTools";
import type { GradeTool, LessonType } from "../../lib/grades";
import type { ClassroomMode } from "../../lib/settings";
import { WarningLevels } from "./WarningLevels";

type ModeToolsProps = {
  mode: ClassroomMode;
  /** "rail": for the narrow side bar in landscape. */
  layout: "bar" | "rail";
  /** Grading with one tool button instead of all tools. */
  oneButton: boolean;
  tool: GradeTool;
  /** The field marks set when the lesson has a retake and a project. */
  markTarget: GradeTarget;
  onToolChange: (tool: GradeTool, target?: GradeTarget) => void;
  lessonTypes: LessonType[];
  availableTypes: LessonType[];
  onToggleType: (type: LessonType) => void;
  /** Hint of the comment and arrange modes. */
  hint?: ReactNode;
};

/** What the seating plan's mode shows: tools while grading, the levels while warning, else a hint. */
export function ModeTools({
  mode,
  layout,
  oneButton,
  tool,
  markTarget,
  onToolChange,
  lessonTypes,
  availableTypes,
  onToggleType,
  hint,
}: ModeToolsProps) {
  if (mode == "warn") return <WarningLevels stacked={layout == "rail"} />;
  if (mode != "grade") return hint;
  if (!oneButton) {
    return (
      <GradeToolBar
        layout={layout}
        tool={tool}
        onChange={onToolChange}
        lessonTypes={lessonTypes}
        availableTypes={availableTypes}
        onToggleType={onToggleType}
        markTarget={markTarget}
      />
    );
  }
  // The lesson type next to the button, below it in the side bar
  return (
    <div
      className={
        // In the side bar a column of its own height, centered there instead of stretched
        "flex min-w-0 items-stretch gap-1.5 " +
        (layout == "rail" ? "flex-col" : "flex-1")
      }
    >
      <GradeToolButton
        tool={tool}
        markTarget={markTarget}
        onChange={onToolChange}
        lessonTypes={lessonTypes}
        className="h-12 flex-1"
      />
      <LessonTypeButton
        wide={layout == "rail"}
        lessonTypes={lessonTypes}
        availableTypes={availableTypes}
        onToggleType={onToggleType}
      />
    </div>
  );
}

type LessonTitleProps = {
  schoolClass: SchoolClass;
  /** Color of the class, as in the timetable. */
  accent: string;
  /** Badges of the lesson's types. */
  badges: ReactNode;
  /** Whether every student is graded, marked with a check. */
  complete: boolean;
};

/** Title of the seating plan: class and subject with the lesson's types and completion. */
export function LessonTitle({
  schoolClass,
  accent,
  badges,
  complete,
}: LessonTitleProps) {
  return (
    <>
      {/* Small screens wrap the title instead of cutting it, but keep the color with the class */}
      <span className="truncate compact:whitespace-normal">
        <span className="whitespace-nowrap">
          <span
            className="mr-2 inline-block h-3 w-3 rounded-sm align-baseline compact:mr-1.5"
            style={{ background: accent }}
          />
          {formatClassName(schoolClass)}
        </span>{" "}
        · {schoolClass.subject}
      </span>
      {badges}
      {complete && <CompleteStamp size={24} />}
    </>
  );
}

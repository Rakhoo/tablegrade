import { addDays, format, isToday } from "date-fns";
import { de } from "date-fns/locale/de";
import type { ReactNode } from "react";
import { Link } from "react-router";
import { rememberCurrentPageFor } from "../../lib/returnPage";
import { CompleteStamp } from "../../components/CompleteStamp";
import { LessonTypeBadge } from "../../components/LessonTypeBadge";
import type { SchoolClass } from "../../db";
import { toIsoDate } from "../../lib/dates";
import { formatClassName } from "../../lib/formatters";
import { MARK_KIND, type LessonType } from "../../lib/grades";
import {
  getLessonTime,
  LESSON_TYPE_LABELS,
  lessonKey,
  shortenTypeLabel,
} from "../../lib/lessons";
import {
  getClassOccurrences,
  getHoliday,
  isSchoolClassActive,
  type SchoolCalendar,
  WEEKDAY_NAMES,
} from "../../lib/schoolYear";
import { getClassColor } from "../../lib/subjectColors";
import { useLongPress } from "../../hooks/useLongPress";
import { useSettings } from "../../hooks/useSettings";
import "./TimetableGrid.css";
import { paths } from "../../lib/paths";

type TimetableGridProps = {
  /** Monday of the displayed week. */
  monday: Date;
  schoolClasses: SchoolClass[];
  calendar: SchoolCalendar;
  /** Days marked as "Ausfall", as `YYYY-MM-DD`. */
  cancelledDays: string[];
  /** Keys (see `lessonKey`) of single lessons marked as "Ausfall". */
  cancelledLessons: string[];
  /** Keys (see `lessonKey`) of lessons where every student has a symbol. */
  completedLessons: string[];
  /** Types of the special lessons (exam, project), by lesson key. */
  lessonTypes: Record<string, LessonType[]>;
  /** Long press on the header of a non-holiday day, to toggle "Ausfall". */
  onDayLongPress: (date: Date) => void;
  /** Long press on a lesson, to toggle "Ausfall" for it. */
  onLessonLongPress: (date: Date, schoolClass: SchoolClass) => void;
  /** Shows only this weekday (1 = Monday), without the day headers, e.g. on phones. */
  day?: number;
};

type Slot = { day: number; weekday: string; date: Date };

/** Link props for creating a new class preset to a weekday and lesson. */
const newClassLink = ({ day, weekday, date }: Slot, hour: number) => ({
  to: paths.newClass({ day, hour, date: toIsoDate(date) }),
  "aria-label": `Neue Klasse am ${weekday}, ${hour}. Stunde`,
  onClick: () => rememberCurrentPageFor(paths.newClass()),
});

/**
 * Lesson-free block spanning `span` lessons from `hour` ("FREI", "FERIEN" or "FEIERTAG"; empty
 * before the first and after the last lesson),
 * starting in grid row `row`. With a `slot`, dashed lesson cells on top still allow creating
 * classes.
 */
function freeBlock(
  key: string,
  column: number,
  row: number,
  hour: number,
  span: number,
  label: string,
  slot?: Slot,
) {
  const nodes = [
    <div
      key={key}
      className="free-block flex items-center justify-center"
      style={{ gridColumn: column, gridRow: `${row} / span ${span}` }}
    >
      <span className="text-xs font-semibold tracking-[0.35em] text-muted">
        {label}
      </span>
    </div>,
  ];
  if (slot) {
    for (let h = hour; h < hour + span; h++) {
      nodes.push(
        <Link
          key={`${key}-${h}`}
          {...newClassLink(slot, h)}
          className="m-0.5 rounded-md border border-dashed border-brand-300 transition-colors active:bg-brand-100/70 short:m-px"
          style={{ gridColumn: column, gridRow: row + h - hour }}
        />,
      );
    }
  }
  return nodes;
}

type LessonTileProps = {
  schoolClass: SchoolClass;
  date: Date;
  isComplete: boolean;
  /** Labels of the lesson's types, e.g. with the part of a project. */
  typeLabels: { type: LessonType; label: string }[];
  isCancelled: boolean;
  onLongPress: () => void;
};

/**
 * Timetable entry of a lesson, opening its classroom. Complete lessons show a check mark,
 * cancelled ones are grayed out and can only be restored by another long press.
 */
function LessonTile({
  schoolClass,
  date,
  isComplete,
  typeLabels,
  isCancelled,
  onLongPress,
}: LessonTileProps) {
  const { levels } = useSettings();
  const pressHandlers = useLongPress(onLongPress);
  const className =
    "relative flex min-h-0 flex-1 flex-col justify-center overflow-hidden rounded-md border-l-2 px-3 py-1 select-none short:px-2 short:py-0 ";
  const texts = (
    <>
      <span className="truncate text-base leading-tight font-bold short:text-sm">
        {formatClassName(schoolClass)}
      </span>
      <span className="truncate text-sm leading-tight opacity-80 short:hidden">
        {schoolClass.subject}
      </span>
    </>
  );

  if (isCancelled) {
    return (
      <div
        className={`${className} border-line bg-line text-muted line-through`}
        style={{ WebkitTouchCallout: "none" }}
        {...pressHandlers}
      >
        {texts}
        <span className="absolute right-2 bottom-1 text-xs font-semibold tracking-wider no-underline">
          AUSFALL
        </span>
      </div>
    );
  }
  const color = getClassColor(schoolClass, levels);
  return (
    <Link
      to={paths.seating(schoolClass.id, toIsoDate(date))}
      draggable={false}
      className={`${className} transition-transform active:scale-[0.97]`}
      style={{
        background: color.background,
        borderColor: color.accent,
        color: color.text,
        WebkitTouchCallout: "none",
      }}
      {...pressHandlers}
    >
      {texts}
      <span className="absolute right-1 bottom-1 flex gap-0.5">
        {typeLabels.map(({ type, label }) => (
          <LessonTypeBadge key={type} type={type} label={label} />
        ))}
      </span>
      {isComplete && (
        <CompleteStamp size={20} className="absolute top-1 right-1" />
      )}
    </Link>
  );
}

type DayHeaderProps = {
  weekday: string;
  date: Date;
  column: number;
  /** No lessons that day (holiday or "Ausfall"): the date is struck through. */
  isDayOff: boolean;
  onLongPress?: () => void;
};

/** Column header with weekday and date; a long press toggles "Ausfall" for the day. */
function DayHeader({
  weekday,
  date,
  column,
  isDayOff,
  onLongPress,
}: DayHeaderProps) {
  const pressHandlers = useLongPress(() => onLongPress?.());
  return (
    <div
      className={
        "flex flex-col items-center gap-0.5 bg-surface px-1 py-2 short:flex-row short:justify-center short:gap-1.5 short:py-0.5 " +
        (onLongPress ? "transition-colors active:bg-brand-50" : "")
      }
      style={{ gridColumn: column, gridRow: 1, WebkitTouchCallout: "none" }}
      {...(onLongPress ? pressHandlers : {})}
    >
      <span className="text-xs font-semibold tracking-wider text-muted uppercase">
        {weekday.slice(0, 2)}
      </span>
      <span
        className={
          "flex h-8 min-w-8 items-center justify-center rounded-sm px-2 text-base font-semibold short:h-6 short:text-sm " +
          (isToday(date) ? "bg-brand-600 text-white " : "") +
          (isDayOff ? "line-through decoration-2 opacity-60" : "")
        }
      >
        {format(date, "d. MMM", { locale: de })}
      </span>
    </div>
  );
}

/**
 * Weekly timetable with one column per school day and one row per lesson.
 * Cells are placed explicitly so double lessons can span two rows.
 */
export function TimetableGrid({
  monday,
  schoolClasses,
  calendar,
  cancelledDays,
  cancelledLessons,
  completedLessons,
  lessonTypes,
  onDayLongPress,
  onLessonLongPress,
  day: onlyDay,
}: TimetableGridProps) {
  const settings = useSettings();
  const { lessonsPerDay, compactTimetable } = settings;
  // A single day has its own day choice, so it needs no header row
  const headless = onlyDay != undefined;
  const cells: ReactNode[] = headless
    ? []
    : [<div key="corner" className="bg-surface" />];

  // The classes taking place on each weekday of this week, double lessons as two hours
  const week = WEEKDAY_NAMES.map((weekday, index) => {
    const date = addDays(monday, index);
    const classes = schoolClasses
      .flatMap(getClassOccurrences)
      .filter(
        (cls) =>
          cls.day == index + 1 && isSchoolClassActive(cls, date, calendar),
      );
    return { weekday, day: index + 1, date, classes };
  });
  const taughtHours = week.flatMap(({ classes }) =>
    classes.flatMap((cls) =>
      cls.double ? [cls.hour, cls.hour + 1] : [cls.hour],
    ),
  );
  // Compact: only days with classes and the lessons from the first to the last one; a week
  // without any classes stays complete, so new classes can still be placed
  const compact = compactTimetable && taughtHours.length > 0;
  const shownDays = headless
    ? week.filter(({ day }) => day == onlyDay)
    : compact
      ? week.filter(({ classes }) => classes.length > 0)
      : week;
  const lastHour = compact
    ? Math.min(Math.max(...taughtHours), lessonsPerDay)
    : lessonsPerDay;
  const firstHour = compact ? Math.min(Math.min(...taughtHours), lastHour) : 1;
  const rowOf = (hour: number) => hour - firstHour + (headless ? 1 : 2);
  /** Start and end of a lesson, while the times are switched on in the settings. */
  const timeOf = (hour: number) =>
    settings.showLessonTimes ? getLessonTime(settings, hour) : null;
  const hasTimes = Array.from(
    { length: lastHour - firstHour + 1 },
    (_, index) => timeOf(firstHour + index),
  ).some(Boolean);
  /**
   * Short labels of a lesson's types to fit the cell: a project or extension reads "Proj.", a
   * retake "N.Kl.", or only "…" after a project on the same date.
   */
  const typeLabelsOf = (classId: string, date: string) => {
    const types = lessonTypes[lessonKey(classId, date)] ?? [];
    const withProject = types.some((type) => MARK_KIND[type] == "project");
    return [
      ...types.filter((type) => type != "retake"),
      ...types.filter((type) => type == "retake"),
    ].map((type) => ({
      type,
      label:
        type == "retake"
          ? withProject
            ? "…"
            : shortenTypeLabel(LESSON_TYPE_LABELS.retake)
          : MARK_KIND[type] == "project"
            ? "Proj."
            : LESSON_TYPE_LABELS[type],
    }));
  };

  for (let hour = firstHour; hour <= lastHour; hour++) {
    const time = timeOf(hour);
    cells.push(
      <div
        key={`hour-${hour}`}
        className="flex flex-col items-center justify-center bg-surface text-sm font-semibold text-muted"
        style={{ gridColumn: 1, gridRow: rowOf(hour) }}
      >
        {hour}
        {time && (
          <span className="text-xs leading-tight font-medium short:hidden">
            {time.start}
            <br />
            {time.end}
          </span>
        )}
      </div>,
    );
  }

  shownDays.forEach(({ weekday, day, date, classes: dayClasses }, index) => {
    const column = index + 2;
    const holiday = getHoliday(date, calendar);
    const isCancelled = cancelledDays.includes(toIsoDate(date));
    if (!headless) {
      cells.push(
        <DayHeader
          key={`head-${day}`}
          weekday={weekday}
          date={date}
          column={column}
          isDayOff={isCancelled || !!holiday}
          // Holidays are fixed; only regular and cancelled days can be toggled
          onLongPress={holiday ? undefined : () => onDayLongPress(date)}
        />,
      );
    }

    if (holiday) {
      const label = holiday.publicHoliday ? "FEIERTAG" : "FERIEN";
      cells.push(
        ...freeBlock(
          `holiday-${day}`,
          column,
          rowOf(firstHour),
          firstHour,
          lastHour - firstHour + 1,
          label,
        ),
      );
      return;
    }
    if (isCancelled) {
      cells.push(
        ...freeBlock(
          `cancelled-${day}`,
          column,
          rowOf(firstHour),
          firstHour,
          lastHour - firstHour + 1,
          "AUSFALL",
        ),
      );
      return;
    }

    // Lesson blocks by start hour; a double lesson also covers the following hour
    const blocks = new Map<
      number,
      { span: number; schoolClasses: SchoolClass[] }
    >();
    for (let hour = firstHour; hour <= lastHour; hour++) {
      const starting = dayClasses.filter((cls) => cls.hour == hour);
      if (starting.length == 0) continue;
      const span = Math.min(
        starting.some((cls) => cls.double) ? 2 : 1,
        lastHour - hour + 1,
      );
      // Classes colliding with the second hour of a double lesson share its cell
      if (span == 2)
        starting.push(...dayClasses.filter((cls) => cls.hour == hour + 1));
      blocks.set(hour, { span, schoolClasses: starting });
      hour += span - 1;
    }
    const slot = { day, weekday, date };
    const lessonStarts = [...blocks.keys()];

    for (let hour = firstHour; hour <= lastHour; hour++) {
      const block = blocks.get(hour);
      if (block) {
        cells.push(
          <div
            key={`${day}-${hour}`}
            className="flex flex-col gap-px"
            style={{
              gridColumn: column,
              gridRow: `${rowOf(hour)} / span ${block.span}`,
            }}
          >
            {block.schoolClasses.map((cls) => {
              const key = lessonKey(cls.id, toIsoDate(date));
              return (
                <LessonTile
                  key={cls.id}
                  schoolClass={cls}
                  date={date}
                  isComplete={completedLessons.includes(key)}
                  typeLabels={typeLabelsOf(cls.id, toIsoDate(date))}
                  isCancelled={cancelledLessons.includes(key)}
                  onLongPress={() => onLessonLongPress(date, cls)}
                />
              );
            })}
          </div>,
        );
        hour += block.span - 1;
        continue;
      }

      let end = hour;
      while (end < lastHour && !blocks.has(end + 1)) end++;
      // "FREI" only marks a gap between two lessons, not the time before or after them
      const isGap =
        lessonStarts.some((start) => start < hour) &&
        lessonStarts.some((start) => start > end);
      cells.push(
        ...freeBlock(
          `free-${day}-${hour}`,
          column,
          rowOf(hour),
          hour,
          end - hour + 1,
          isGap ? "FREI" : "",
          slot,
        ),
      );
      hour = end;
    }
  });

  return (
    <div
      // Rows get lower on short screens, so a whole day still fits
      className="grid h-full gap-px overflow-hidden rounded-md border border-line bg-line [--row-min:2.5rem] short:[--row-min:1.5rem]"
      style={{
        gridTemplateColumns: `${hasTimes ? "3.25rem" : "2.75rem"} repeat(${shownDays.length}, minmax(0, 1fr))`,
        gridTemplateRows: `${headless ? "" : "auto "}repeat(${lastHour - firstHour + 1}, minmax(var(--row-min), 1fr))`,
      }}
    >
      {cells}
    </div>
  );
}

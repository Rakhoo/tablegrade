import { addDays, parseISO } from "date-fns";
import type { GradeEntry, SchoolClass } from "../db";
import { toIsoDate } from "./dates";
import type { LessonType } from "./grades";
import {
  getClassOccurrences,
  getSchoolYearRange,
  isHoliday,
  isSchoolClassActive,
  type SchoolCalendar,
} from "./schoolYear";

/** A single lesson: a class on a specific date (`YYYY-MM-DD`). */
export type Lesson = { id: string; date: string };

/** Display names of the lesson types. */
export const LESSON_TYPE_LABELS: Record<LessonType, string> = {
  exam: "Klausur",
  retake: "Nachklausur",
  project: "Projekt",
  extension: "Projektverlängerung",
};

/** Short forms of type labels longer than a date, so a badge stays as long as a date. */
const SHORT_TYPE_LABELS: Record<string, string> = {
  Nachklausur: "N.Kl.",
  Projektverlängerung: "Proj.V.",
};

/** A type label at most as long as a date ("dd.MM.yy"), e.g. "Proj.2/3" for "Projekt 2/3". */
export const shortenTypeLabel = (label: string) =>
  label.length <= 8
    ? label
    : (SHORT_TYPE_LABELS[label] ?? label.replace("Projekt ", "Proj."));

/** The lesson types in the order they are offered: each follow-up after what it continues. */
export const LESSON_TYPE_ORDER: LessonType[] = [
  "exam",
  "retake",
  "project",
  "extension",
];

/**
 * The types of a lesson after toggling one: a second tap removes it. An exam replaces all
 * others, as it has no oral grades; any other replaces an exam, and project and extension
 * replace each other.
 */
export function toggleLessonType(types: LessonType[], type: LessonType) {
  if (types.includes(type)) return types.filter((other) => other != type);
  const kept =
    type == "exam"
      ? []
      : types.filter(
          (other) =>
            other != "exam" &&
            !(type == "project" && other == "extension") &&
            !(type == "extension" && other == "project"),
        );
  return LESSON_TYPE_ORDER.filter(
    (other) => other == type || kept.includes(other),
  );
}

/** Everything marked as "Ausfall": dates of whole days and keys of single lessons. */
export type CancelledDates = { days: string[]; lessons: string[] };

/** Key identifying a lesson in lists of cancelled or complete lessons. */
export const lessonKey = (classId: string, date: string) =>
  `${classId}|${date}`;

/** The date (`YYYY-MM-DD`) of a lesson key. */
export const lessonDateOf = (key: string) => key.split("|")[1];

/** Number of days searched for the previous or next lesson before giving up. */
const LESSON_SEARCH_DAYS = 366;

/**
 * Classes taking place on `date`, ordered by lesson; empty on weekends, holidays and
 * cancelled days, and without cancelled lessons.
 */
export function getLessonsOn(
  date: Date,
  classList: SchoolClass[],
  calendar: SchoolCalendar,
  cancelled: CancelledDates,
) {
  const day = date.getDay();
  const iso = toIsoDate(date);
  if (
    day == 0 ||
    day == 6 ||
    isHoliday(date, calendar) ||
    cancelled.days.includes(iso)
  )
    return [];
  return classList
    .flatMap(getClassOccurrences)
    .filter(
      (cls) =>
        cls.day == day &&
        isSchoolClassActive(cls, date, calendar) &&
        !cancelled.lessons.includes(lessonKey(cls.id, iso)),
    )
    .sort((a, b) => a.hour - b.hour || a.id.localeCompare(b.id));
}

/**
 * Finds the lesson before (`-1`) or after (`1`) a class on a date: the neighboring class of
 * the same day, otherwise the last/first class of the nearest earlier/later day with lessons.
 */
export function getAdjacentLesson(
  cls: SchoolClass,
  date: Date,
  classList: SchoolClass[],
  calendar: SchoolCalendar,
  cancelled: CancelledDates,
  direction: 1 | -1,
): Lesson | null {
  const current =
    getClassOccurrences(cls).find((lesson) => lesson.day == date.getDay()) ??
    cls;
  const compare = (other: SchoolClass) =>
    (other.hour - current.hour || other.id.localeCompare(current.id)) *
    direction;
  const sameDay = getLessonsOn(date, classList, calendar, cancelled).filter(
    (other) => compare(other) > 0,
  );
  if (sameDay.length > 0) {
    const neighbor = direction == 1 ? sameDay[0] : sameDay[sameDay.length - 1];
    return { id: neighbor.id, date: toIsoDate(date) };
  }
  for (let offset = 1; offset <= LESSON_SEARCH_DAYS; offset++) {
    const day = addDays(date, offset * direction);
    const lessons = getLessonsOn(day, classList, calendar, cancelled);
    if (lessons.length > 0) {
      const lesson = direction == 1 ? lessons[0] : lessons[lessons.length - 1];
      return { id: lesson.id, date: toIsoDate(day) };
    }
  }
  return null;
}

/**
 * Dates (`YYYY-MM-DD`) of all lessons of a class in its school year part up to `until`,
 * without holidays and cancelled days or lessons, oldest first.
 */
export function getLessonDates(
  cls: SchoolClass,
  calendar: SchoolCalendar,
  cancelled: CancelledDates,
  until = new Date(),
) {
  const { start, end } = getSchoolYearRange(cls.year, cls.part, calendar);
  const dates: string[] = [];
  for (let day = start; day < end && day <= until; day = addDays(day, 1)) {
    if (getLessonsOn(day, [cls], calendar, cancelled).length > 0) {
      dates.push(toIsoDate(day));
    }
  }
  return dates;
}

/**
 * Date (`YYYY-MM-DD`) of the class's lesson on `from` or the next one after it within its
 * school year part, `null` if no lesson is left.
 */
export function getUpcomingLessonDate(
  cls: SchoolClass,
  calendar: SchoolCalendar,
  cancelled: CancelledDates,
  from = new Date(),
) {
  const { end } = getSchoolYearRange(cls.year, cls.part, calendar);
  for (let day = from; day < end; day = addDays(day, 1)) {
    if (getLessonsOn(day, [cls], calendar, cancelled).length > 0) {
      return toIsoDate(day);
    }
  }
  return null;
}

/**
 * Entries that lose their lesson under a calendar: outside the class's school year part or on
 * a holiday, e.g. after moving the start of the second half.
 */
export function getOrphanedEntries(
  entries: GradeEntry[],
  classes: SchoolClass[],
  calendar: SchoolCalendar,
) {
  return entries.filter((entry) => {
    const cls = classes.find((other) => other.id == entry.classId);
    const date = parseISO(entry.date);
    return (
      !cls ||
      !isSchoolClassActive(cls, date, calendar) ||
      isHoliday(date, calendar)
    );
  });
}

/** A time of day "HH:MM" moved by `minutes`, wrapping around midnight. */
function addMinutes(time: string, minutes: number) {
  const [hours, mins] = time.split(":").map(Number);
  const total = (((hours * 60 + mins + minutes) % 1440) + 1440) % 1440;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}

/**
 * Start and end time of a lesson, e.g. "8:00" and "8:45", from the start times and the length
 * of a lesson in the settings; `null` without a start time.
 * @param hour Lesson number, starting at 1.
 */
export function getLessonTime(
  {
    lessonStarts,
    lessonMinutes,
  }: { lessonStarts: string[]; lessonMinutes: number },
  hour: number,
) {
  const start = lessonStarts[hour - 1];
  if (!start || !/^\d{1,2}:\d{2}$/.test(start)) return null;
  return { start: addMinutes(start, 0), end: addMinutes(start, lessonMinutes) };
}

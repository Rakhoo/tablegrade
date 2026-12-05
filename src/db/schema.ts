import { relations } from "drizzle-orm";
import {
  int,
  primaryKey,
  real,
  sqliteTable,
  text,
  uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** School holidays, cached from the mehr-schulferien.de API. Dates are `YYYY-MM-DD`, `end` is inclusive. */
export const holidays = sqliteTable("Holidays", {
  id: int("id").primaryKey(),
  start: text("start").notNull(),
  end: text("end").notNull(),
  summer: int("summer", { mode: "boolean" }),
  /** `true` for public holidays (Feiertage), `false` for school vacations (Ferien). */
  publicHoliday: int("publicHoliday", { mode: "boolean" }),
});

/** A recurring weekly lesson of one subject in one class for a school year (or half of it). */
export const schoolClasses = sqliteTable("Classes", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  subject: text("subject").notNull(),
  /** Grade level: "5"…"10" or "EF" | "Q1" | "Q2". */
  number: text("number").notNull(),
  /** Class letter, only used for levels 5–10. */
  letter: text("letter"),
  /** TimetablePage year in which the school year starts (2026 = "2026/27"). */
  year: int("year").notNull(),
  /** "1" = first half, "2" = second half of the school year. */
  part: text("part").$type<"1" | "2">().notNull(),
  /** Weekday, 1 = Monday … 5 = Friday. */
  day: int("day").notNull(),
  /** Lesson number of the day, starting at 1. */
  hour: int("hour").notNull(),
  double: int("double", { mode: "boolean" }).notNull(),
  /** Optional second weekly lesson; always on another weekday than `day`. */
  day2: int("day2"),
  hour2: int("hour2"),
  double2: int("double2", { mode: "boolean" }).notNull().default(false),
});

export const schoolClassesRelations = relations(schoolClasses, ({ many }) => ({
  memberships: many(classStudents),
}));

export const students = sqliteTable("Students", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  firstName: text("firstName").notNull(),
  lastName: text("lastName").notNull(),
  /** Name to show instead of the first name. */
  nickname: text("nickname"),
  /** Photo as base64 data URL. */
  image: text("image"),
});

export const studentsRelations = relations(students, ({ many }) => ({
  memberships: many(classStudents),
}));

/** Class membership of a student, including the seat in the classroom grid. */
export const classStudents = sqliteTable(
  "Classes2Students",
  {
    classId: text("classId")
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    studentId: text("studentId")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    /** Column of the seat's top left cell in half seats, `null` if the student has no seat. */
    x: int("x"),
    /** Row of the seat's top left cell in half seats, `null` if the student has no seat. */
    y: int("y"),
    /** Hidden students stay in the class with their grades, but only show up in its editor. */
    hidden: int("hidden", { mode: "boolean" }).notNull().default(false),
    /** The duty the student has in this class, if any. */
    dutyId: text("dutyId").references(() => duties.id, {
      onDelete: "set null",
    }),
    /** Comment on the student in this class, shown in every lesson besides the lesson's own. */
    comment: text("comment"),
  },
  (table) => [primaryKey({ columns: [table.classId, table.studentId] })],
);

export const classStudentsRelations = relations(classStudents, ({ one }) => ({
  class: one(schoolClasses, {
    fields: [classStudents.classId],
    references: [schoolClasses.id],
  }),
  student: one(students, {
    fields: [classStudents.studentId],
    references: [students.id],
  }),
}));

/** Symbol grade, comment and warnings of one student for one lesson date of a class. */
export const grades = sqliteTable(
  "Grades",
  {
    id: text("id")
      .primaryKey()
      .$defaultFn(() => crypto.randomUUID()),
    /** Oral grade, see `GRADE_VALUES` in `src/lib/grades.ts`. */
    grade: real("grade"),
    comment: text("comment"),
    /** Mark of an exam or retake, on the same scale as `grade`. */
    mark: real("mark"),
    /** Mark of a project or its extension, on the same scale as `grade`. */
    projectMark: real("projectMark"),
    /** Excused: the lesson does not count for this student. */
    absent: int("absent", { mode: "boolean" }).notNull().default(false),
    /** Number of warnings in this lesson: 0 = none, 1 = first, 2 = second warning. */
    warnings: int("warnings").notNull().default(0),
    /** Lesson date as `YYYY-MM-DD`. */
    date: text("date").notNull(),
    classId: text("classId")
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    studentId: text("studentId")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
  },
  (table) => [
    uniqueIndex("GradesUnique").on(table.classId, table.studentId, table.date),
  ],
);

export const gradesRelations = relations(grades, ({ one }) => ({
  class: one(schoolClasses, {
    fields: [grades.classId],
    references: [schoolClasses.id],
  }),
  student: one(students, {
    fields: [grades.studentId],
    references: [students.id],
  }),
}));

/** Student properties, edited in the settings. */
export const traits = sqliteTable("Traits", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  /** Unique color of the dot on the seating plan. */
  color: text("color").notNull(),
});

/** Class duties ("Dienste"), edited in the settings and given to students per class. */
export const duties = sqliteTable("Duties", {
  id: text("id")
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text("name").notNull(),
  /** Key of its symbol, see `DUTY_SYMBOLS` in `src/components/dutySymbols.tsx`. */
  symbol: text("symbol").notNull(),
  /** Background color of the symbol on the seating plan. */
  color: text("color").notNull(),
});

/** Assignment of traits to students. */
export const studentTraits = sqliteTable(
  "Students2Traits",
  {
    studentId: text("studentId")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    traitId: text("traitId")
      .notNull()
      .references(() => traits.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.studentId, table.traitId] })],
);

/** Days marked as "Ausfall" by the teacher: no lessons take place and nothing is graded. */
export const cancelledDays = sqliteTable("CancelledDays", {
  /** Date as `YYYY-MM-DD`. */
  date: text("date").primaryKey(),
});

/** Types of special lessons, one row each; a regular lesson has none. See `LessonType`. */
export const lessonTypes = sqliteTable(
  "LessonTypes",
  {
    classId: text("classId")
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    /** Date as `YYYY-MM-DD`. */
    date: text("date").notNull(),
    type: text("type")
      .$type<"exam" | "project" | "retake" | "extension">()
      .notNull(),
  },
  (table) => [primaryKey({ columns: [table.classId, table.date, table.type] })],
);

/** Partial and half year grades on a lesson date; their grades are calculated. */
export const reports = sqliteTable(
  "Reports",
  {
    classId: text("classId")
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    /** Date as `YYYY-MM-DD`. */
    date: text("date").notNull(),
    kind: text("kind").$type<"partial" | "half">().notNull(),
  },
  (table) => [primaryKey({ columns: [table.classId, table.date, table.kind] })],
);

/** Grades set by hand in a report, replacing the calculated ones. */
export const reportGrades = sqliteTable(
  "ReportGrades",
  {
    classId: text("classId").notNull(),
    /** Date as `YYYY-MM-DD`. */
    date: text("date").notNull(),
    kind: text("kind").$type<"partial" | "half">().notNull(),
    studentId: text("studentId")
      .notNull()
      .references(() => students.id, { onDelete: "cascade" }),
    /** See `GRADE_VALUES` in `src/lib/grades.ts`. */
    grade: real("grade").notNull(),
  },
  (table) => [
    primaryKey({
      columns: [table.classId, table.date, table.kind, table.studentId],
    }),
  ],
);

/** Single lessons marked as "Ausfall": nothing is graded for that class on that date. */
export const cancelledLessons = sqliteTable(
  "CancelledLessons",
  {
    classId: text("classId")
      .notNull()
      .references(() => schoolClasses.id, { onDelete: "cascade" }),
    /** Date as `YYYY-MM-DD`. */
    date: text("date").notNull(),
  },
  (table) => [primaryKey({ columns: [table.classId, table.date] })],
);

/** School years in use, with the date their second half starts on. */
export const schoolYears = sqliteTable("SchoolYears", {
  /** Calendar year in which the school year starts. */
  year: int("year").primaryKey(),
  /** First day of the second half as `YYYY-MM-DD`. */
  secondHalfStart: text("secondHalfStart").notNull(),
});

/** App settings as JSON per key, see `src/lib/settings.ts`. */
export const settings = sqliteTable("Settings", {
  key: text("key").primaryKey(),
  value: text("value").notNull(),
});

export type Holiday = typeof holidays.$inferSelect;
export type SchoolClass = typeof schoolClasses.$inferSelect;
export type SchoolYearPart = SchoolClass["part"];
export type Student = typeof students.$inferSelect;
export type GradeEntry = typeof grades.$inferSelect;
export type Trait = typeof traits.$inferSelect;
export type Duty = typeof duties.$inferSelect;

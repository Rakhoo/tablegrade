import type { SchoolClass, SchoolYearPart } from "../db";
import { toIsoDate } from "./dates";
import { SUGGESTED_DUTIES } from "./duties";
import {
  getNearestGrade,
  GRADE_VALUES,
  WHOLE_GRADES,
  type LessonType,
} from "./grades";
import { getLessonDates } from "./lessons";
import type { Report } from "./reports";
import { FIRST_NAMES, LAST_NAMES } from "./mockNames";
import type { SchoolCalendar } from "./schoolYear";

/** A made up student of a mock class. */
export type MockStudent = {
  firstName: string;
  lastName: string;
  /** Avatar as SVG data URL. */
  image: string;
  traitNames: string[];
  dutyName: string | null;
};

/** A made up entry; `student` is the index in the class's students. */
export type MockEntry = {
  student: number;
  date: string;
  grade: number | null;
  mark: number | null;
  projectMark: number | null;
  absent: boolean;
  warnings: number;
  comment: string | null;
};

/** A mock class with everything that belongs to it. */
export type MockClass = {
  cls: Omit<SchoolClass, "id">;
  students: MockStudent[];
  entries: MockEntry[];
  lessonTypes: { date: string; type: LessonType }[];
  reports: Report[];
};

/** All mock data: traits and duties first, as the classes refer to them by name. */
export type MockData = {
  traits: { name: string; color: string }[];
  duties: { name: string; symbol: string; color: string }[];
  classes: MockClass[];
};

/** Small seeded random generator (mulberry32), so the mock data is the same every time. */
function createRandom(seed: number) {
  let state = seed;
  const next = () => {
    state = (state + 0x6d2b79f5) | 0;
    let value = Math.imul(state ^ (state >>> 15), 1 | state);
    value = (value + Math.imul(value ^ (value >>> 7), 61 | value)) ^ value;
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
  return {
    next,
    chance: (probability: number) => next() < probability,
    pick: <T>(items: readonly T[]) => items[Math.floor(next() * items.length)],
    between: (min: number, max: number) =>
      min + Math.floor(next() * (max - min + 1)),
  };
}

type Random = ReturnType<typeof createRandom>;

const SKIN_TONES = [
  "#f9d7c0",
  "#f1c27d",
  "#e0ac69",
  "#c68642",
  "#a0662f",
  "#8d5524",
  "#5c3a1e",
];
const HAIR_COLORS = [
  "#1f1a17",
  "#3b2a20",
  "#6a4e35",
  "#a5713d",
  "#d9b26f",
  "#8c2f1b",
];
/** Muted clothes, as only a hint of them shows below the face. */
const SHIRT_COLORS = [
  "#5b6472",
  "#7a6a58",
  "#4f5d73",
  "#6b7a6a",
  "#8a7f74",
  "#3f4652",
  "#9a8f86",
  "#6d5f6b",
];
/** Wall colors of the blurred room behind a portrait, like a school photo. */
const WALLS = [
  "#d9d4c7",
  "#c9d3dc",
  "#d5dccb",
  "#e2d6c6",
  "#cfcbd8",
  "#d8d2d0",
];

/** Things on the wall behind a portrait: window, board, shelf and poster, at random places. */
function roomShapes(random: Random) {
  const windowX = random.between(-10, 60);
  const boardX = random.between(-20, 50);
  return (
    `<rect x="${windowX}" y="-5" width="38" height="52" rx="2" fill="#f4f7fb" opacity=".9"/>` +
    `<rect x="${windowX + 18}" y="-5" width="2" height="52" fill="#b9c2cc"/>` +
    `<rect x="${boardX}" y="${random.between(8, 20)}" width="${random.between(40, 70)}" height="34" rx="2" fill="#3f5a4c" opacity=".55"/>` +
    `<rect x="${random.between(55, 85)}" y="${random.between(30, 50)}" width="24" height="40" fill="#8a6a4a" opacity=".5"/>` +
    `<rect x="${random.between(5, 70)}" y="${random.between(5, 30)}" width="14" height="18" fill="${random.pick(WALLS)}" opacity=".8"/>`
  );
}

/**
 * A portrait like a school photo: the face close up with shading in front of a blurred
 * classroom, with random skin tone, hair, eyes and clothes. Drawn, so it never shows a real
 * person. Width and height are set, so browsers know its size when drawing it (PDF export).
 */
function createAvatar(random: Random) {
  const skin = random.pick(SKIN_TONES);
  const hair = random.pick(HAIR_COLORS);
  const shirt = random.pick(SHIRT_COLORS);
  const style = random.between(0, 3);
  // Hair behind the head for long hair, drawn before the face
  const backHair =
    style == 1
      ? `<path d="M29 44c0-14 9-24 21-24s21 10 21 24v28c-6 4-36 4-42 0z" fill="url(#h)"/>`
      : "";
  const frontHair = [
    `<path d="M33 42c0-12 7-19 17-19s17 7 17 19c-3-6-9-9-17-9s-14 3-17 9z" fill="url(#h)"/>`,
    `<path d="M31 46c0-14 8-23 19-23s19 9 19 23c-2-7-6-10-10-11-4 3-10 4-17 4-5 0-9 2-11 7z" fill="url(#h)"/>`,
    `<g fill="url(#h)"><circle cx="38" cy="31" r="8"/><circle cx="50" cy="27" r="9"/><circle cx="62" cy="31" r="8"/><circle cx="34" cy="39" r="6"/><circle cx="66" cy="39" r="6"/></g>`,
    `<path d="M34 39c0-9 7-14 16-14s16 5 16 14c-5-3-10-4-16-4s-11 1-16 4z" fill="url(#h)" opacity=".9"/>`,
  ][style];
  const eyes = random.pick(["#3b2a20", "#2f4858", "#4a5d3a", "#1f1a17"]);
  const smile = random.between(1, 3);
  const svg =
    `<svg xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="0 0 100 100">` +
    `<defs>` +
    `<filter id="b"><feGaussianBlur stdDeviation="3"/></filter>` +
    `<radialGradient id="s" cx=".38" cy=".35" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".6" stop-color="${skin}" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></radialGradient>` +
    `<linearGradient id="h" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${hair}" stop-opacity=".85"/><stop offset="1" stop-color="${hair}"/></linearGradient>` +
    `<linearGradient id="c" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".25"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></linearGradient>` +
    `<radialGradient id="v" cx=".5" cy=".45" r=".7"><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".25"/></radialGradient>` +
    `</defs>` +
    `<rect width="100" height="100" fill="${random.pick(WALLS)}"/>` +
    `<g filter="url(#b)">${roomShapes(random)}</g>` +
    // Close to the face like a real school photo: neck and hair show, the clothes only at the
    // bottom edge
    `<g transform="translate(50 50) scale(1.6) translate(-50 -45)">` +
    backHair +
    `<path d="M16 100c0-19 15-30 34-30s34 11 34 30z" fill="${shirt}"/>` +
    `<path d="M16 100c0-19 15-30 34-30s34 11 34 30z" fill="url(#c)"/>` +
    `<path d="M42 71l8 8 8-8" fill="none" stroke="#000" stroke-opacity=".18" stroke-width="1.5"/>` +
    `<rect x="44" y="55" width="12" height="17" rx="5" fill="${skin}"/>` +
    `<rect x="44" y="55" width="12" height="17" rx="5" fill="#000" opacity=".12"/>` +
    `<ellipse cx="33.5" cy="46" rx="3" ry="4.5" fill="${skin}"/>` +
    `<ellipse cx="66.5" cy="46" rx="3" ry="4.5" fill="${skin}"/>` +
    `<ellipse cx="50" cy="44" rx="16" ry="19" fill="${skin}"/>` +
    `<ellipse cx="50" cy="44" rx="16" ry="19" fill="url(#s)"/>` +
    `<g fill="${eyes}"><ellipse cx="43.5" cy="45" rx="1.9" ry="2.2"/><ellipse cx="56.5" cy="45" rx="1.9" ry="2.2"/></g>` +
    `<g fill="#fff" opacity=".8"><circle cx="44.1" cy="44.3" r=".6"/><circle cx="57.1" cy="44.3" r=".6"/></g>` +
    `<g stroke="${hair}" stroke-width="1.4" stroke-linecap="round" fill="none"><path d="M40 40.5q3.5-1.6 7 0"/><path d="M53 40.5q3.5-1.6 7 0"/></g>` +
    `<path d="M50 46.5q-1.5 5-2.5 6.5q2.5 1 4.5 0" fill="none" stroke="#000" stroke-opacity=".2" stroke-width="1"/>` +
    `<path d="M45 ${55.5 - smile / 2}q5 ${smile * 1.5} 10 0" fill="none" stroke="#8a3b3b" stroke-opacity=".7" stroke-width="1.2" stroke-linecap="round"/>` +
    `<g fill="#e88" opacity=".18"><circle cx="40" cy="51" r="3"/><circle cx="60" cy="51" r="3"/></g>` +
    frontHair +
    `</g>` +
    `<rect width="100" height="100" fill="url(#v)"/>` +
    `</svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

/** One weekly lesson: weekday (1 = Monday), first lesson and whether it is a double lesson. */
type Slot = [day: number, hour: number, double: boolean];

/**
 * The mock timetable: two subjects in several classes, nearly every lesson of the week filled,
 * each class at most twice a week on different days.
 */
const TIMETABLE: {
  subject: string;
  number: string;
  letter: string | null;
  slots: Slot[];
}[] = [
  {
    subject: "Mathematik",
    number: "5",
    letter: "a",
    slots: [
      [1, 1, true],
      [4, 3, false],
    ],
  },
  {
    subject: "Mathematik",
    number: "6",
    letter: "b",
    slots: [
      [1, 3, false],
      [3, 1, true],
    ],
  },
  {
    subject: "Mathematik",
    number: "7",
    letter: "c",
    slots: [
      [2, 1, true],
      [5, 5, false],
    ],
  },
  {
    subject: "Mathematik",
    number: "8",
    letter: "a",
    slots: [
      [1, 5, false],
      [4, 1, true],
    ],
  },
  {
    subject: "Mathematik",
    number: "9",
    letter: "b",
    slots: [
      [2, 5, true],
      [5, 1, false],
    ],
  },
  {
    subject: "Mathematik",
    number: "10",
    letter: "a",
    slots: [
      [3, 3, false],
      [5, 3, true],
    ],
  },
  {
    subject: "Mathematik",
    number: "Q1",
    letter: null,
    slots: [
      [1, 7, true],
      [4, 5, false],
    ],
  },
  {
    subject: "Biologie",
    number: "5",
    letter: "b",
    slots: [
      [2, 3, false],
      [5, 2, false],
    ],
  },
  {
    subject: "Biologie",
    number: "6",
    letter: "a",
    slots: [
      [3, 5, false],
      [4, 6, false],
    ],
  },
  {
    subject: "Biologie",
    number: "7",
    letter: "a",
    slots: [
      [2, 4, false],
      [3, 6, false],
    ],
  },
  {
    subject: "Biologie",
    number: "8",
    letter: "c",
    slots: [
      [1, 6, false],
      [4, 7, false],
    ],
  },
  {
    subject: "Biologie",
    number: "EF",
    letter: null,
    slots: [
      [3, 7, true],
      [5, 6, false],
    ],
  },
  { subject: "Biologie", number: "Q2", letter: null, slots: [[2, 7, true]] },
];

const TRAITS = [
  { name: "Brille", color: "#4f46e5" },
  { name: "LRS", color: "#0d9488" },
  { name: "Förderbedarf", color: "#db2777" },
  { name: "Sitzt vorne", color: "#4d7c0f" },
];

const COMMENTS = [
  "Hausaufgaben vergessen",
  "Sehr gute Mitarbeit heute",
  "Material fehlt",
  "Hat ein Referat angeboten",
  "Zu spät gekommen",
  "Hilft anderen gern",
  "Unruhig, mehrfach angesprochen",
];

/** Made up students with different last names within the class, some sharing a first name. */
function createStudents(random: Random, count: number): MockStudent[] {
  const lastNames = [...LAST_NAMES];
  const students: MockStudent[] = [];
  while (students.length < count) {
    const [lastName] = lastNames.splice(
      Math.floor(random.next() * lastNames.length),
      1,
    );
    students.push({
      firstName: random.pick(FIRST_NAMES),
      lastName,
      image: createAvatar(random),
      traitNames: TRAITS.filter(() => random.chance(0.12)).map(
        ({ name }) => name,
      ),
      dutyName: null,
    });
  }
  // A handful of duties per class, each once
  for (const duty of SUGGESTED_DUTIES.slice(0, random.between(3, 6))) {
    const free = students.filter((student) => !student.dutyName);
    random.pick(free).dutyName = duty.name;
  }
  return students;
}

/** A random grade around a student's level: oral grades whole, marks with tendencies. */
const gradeAround = (random: Random, level: number, grades: number[]) =>
  getNearestGrade(
    Math.min(6, Math.max(0.7, level + (random.next() - 0.5) * 1.6)),
    grades,
  );

/**
 * Lessons so far with entries: oral grades for nearly everyone, now and then absences,
 * warnings and comments; roughly every eighth lesson an exam (absent students write a retake
 * a few lessons later), one project, and in longer halves a partial grade.
 */
function createLessons(
  random: Random,
  students: MockStudent[],
  dates: string[],
): Pick<MockClass, "entries" | "lessonTypes" | "reports"> {
  const levels = students.map(() =>
    Math.min(5, Math.max(1, 2.8 + (random.next() - 0.5) * 2.6)),
  );
  const entries: MockEntry[] = [];
  const lessonTypes: MockClass["lessonTypes"] = [];
  const retakes = new Map<string, number[]>();
  const projectIndex = dates.length > 12 ? 11 : -1;

  dates.forEach((date, index) => {
    const isExam = index % 8 == 6;
    const isProject = index == projectIndex && !isExam;
    const retakers = retakes.get(date) ?? [];
    if (isExam) lessonTypes.push({ date, type: "exam" });
    if (isProject) lessonTypes.push({ date, type: "project" });
    if (retakers.length > 0) lessonTypes.push({ date, type: "retake" });
    const missed: number[] = [];

    students.forEach((_, student) => {
      const entry: MockEntry = {
        student,
        date,
        grade: null,
        mark: null,
        projectMark: null,
        absent: false,
        warnings: 0,
        comment: null,
      };
      if (retakers.includes(student)) {
        entry.mark = gradeAround(random, levels[student], GRADE_VALUES);
      } else if (random.chance(0.05)) {
        entry.absent = true;
        if (isExam) missed.push(student);
      } else if (isExam) {
        entry.mark = gradeAround(random, levels[student], GRADE_VALUES);
      } else {
        entry.grade = gradeAround(random, levels[student], WHOLE_GRADES);
        if (isProject)
          entry.projectMark = gradeAround(
            random,
            levels[student],
            GRADE_VALUES,
          );
        if (random.chance(0.04)) entry.warnings = random.chance(0.2) ? 2 : 1;
        if (random.chance(0.025)) entry.comment = random.pick(COMMENTS);
      }
      entries.push(entry);
    });

    // The retake is a few lessons later, if that lesson took place already
    const retakeDate = dates[index + 3];
    if (missed.length > 0 && retakeDate) retakes.set(retakeDate, missed);
  });

  const reports: Report[] =
    dates.length > 22
      ? [{ date: dates[Math.floor(dates.length * 0.6)], kind: "partial" }]
      : [];
  return { entries, lessonTypes, reports };
}

/**
 * Builds the mock data for a school year half: the classes of `TIMETABLE` with made up
 * students and their entries in all lessons before `today`.
 */
export function createMockData(
  year: number,
  part: SchoolYearPart,
  calendar: SchoolCalendar,
  today = new Date(),
): MockData {
  const random = createRandom(20261115);
  const todayIso = toIsoDate(today);
  const classes = TIMETABLE.map(({ subject, number, letter, slots }) => {
    const [first, second] = slots;
    const cls: Omit<SchoolClass, "id"> = {
      subject,
      number,
      letter,
      year,
      part,
      day: first[0],
      hour: first[1],
      double: first[2],
      day2: second?.[0] ?? null,
      hour2: second?.[1] ?? null,
      double2: second?.[2] ?? false,
    };
    const upper = !/^\d/.test(number);
    const students = createStudents(
      random,
      upper ? random.between(14, 22) : random.between(22, 28),
    );
    const dates = getLessonDates(
      { ...cls, id: "" },
      calendar,
      { days: [], lessons: [] },
      today,
    ).filter((date) => date < todayIso);
    return { cls, students, ...createLessons(random, students, dates) };
  });
  return {
    traits: TRAITS,
    duties: SUGGESTED_DUTIES,
    classes,
  };
}

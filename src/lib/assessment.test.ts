import { describe, expect, it } from "vitest";
import type { GradeEntry } from "../db";
import { getStudentResult, suggestGrade } from "./assessment";
import { NOT_GRADED } from "./grades";

const RULES = {
  examShare: 0.5,
  projectShare: 0.4,
  recency: 1,
  minAssessments: 2,
};

/** An entry of one student on a date with the given values. */
const entry = (date: string, values: Partial<GradeEntry>): GradeEntry => ({
  id: date,
  grade: null,
  comment: null,
  mark: null,
  projectMark: null,
  absent: false,
  warnings: 0,
  date,
  classId: "c",
  studentId: "s",
  ...values,
});

describe("nb", () => {
  it("counts like excused in the result", () => {
    const entries = [
      entry("2026-09-01", { grade: 2 }),
      entry("2026-09-02", { grade: NOT_GRADED }),
      entry("2026-09-03", { mark: NOT_GRADED, projectMark: NOT_GRADED }),
    ];
    expect(getStudentResult(entries, "2026-12-31", RULES)).toEqual({
      oral: 2,
      project: null,
      exam: null,
      total: null,
    });
    entries.push(entry("2026-09-04", { grade: 4 }));
    expect(getStudentResult(entries, "2026-12-31", RULES).total).toBe(3);
  });

  it("leaves the suggestion alone", () => {
    const entries = [
      entry("2026-09-01", { grade: 1 }),
      entry("2026-09-02", { grade: NOT_GRADED }),
    ];
    expect(suggestGrade(entries, "2026-09-03", [1, 2, 3, 4, 5, 6])).toBe(1);
  });
});

import type { DatabaseSync } from "node:sqlite";
import { describe, expect, it } from "vitest";
import { BASELINE_VERSION, SCHEMA_VERSION } from "./migrations";
import { migrateTo, openTestDb, userVersion } from "../test/sqliteDb";

/** All rows of a query as plain objects. */
const all = (db: DatabaseSync, sql: string) =>
  db.prepare(sql).all() as Record<string, unknown>[];

/** A baseline database with a class, two students, a grade, a duty and a trait. */
function seeded() {
  const db = openTestDb();
  db.exec(`
    INSERT INTO Classes (id, subject, number, year, part, day, hour, double)
      VALUES ('c', 'Mathe', '7', 2026, '1', 1, 2, 0);
    INSERT INTO Students (id, firstName, lastName) VALUES ('a', 'Anna', 'Arm'), ('b', 'Ben', 'Bach');
    INSERT INTO Duties (id, name, symbol, color) VALUES ('d', 'Tafel', 'T', '#fff');
    INSERT INTO Traits (id, name) VALUES ('t', 'Brille');
    INSERT INTO Classes2Students (classId, studentId, dutyId) VALUES ('c', 'a', 'd'), ('c', 'b', NULL);
    INSERT INTO Students2Traits (studentId, traitId) VALUES ('a', 't');
    INSERT INTO Grades (id, date, classId, studentId, grade) VALUES ('g', '2026-09-01', 'c', 'a', 2);
    INSERT INTO Reports (classId, date, kind) VALUES ('c', '2026-12-01', 'part');
    INSERT INTO ReportGrades (classId, date, kind, studentId, grade) VALUES ('c', '2026-12-01', 'part', 'a', 2);
  `);
  return db;
}

describe("baseline", () => {
  it("creates the baseline schema in one step", () => {
    const db = openTestDb(BASELINE_VERSION);
    expect(userVersion(db)).toBe(BASELINE_VERSION);
    expect(all(db, "PRAGMA foreign_key_check")).toEqual([]);
  });

  it("keeps the cascades and the unique grade index", () => {
    const db = seeded();
    expect(() =>
      db.exec(
        "INSERT INTO Grades (id, date, classId, studentId) VALUES ('x', '2026-09-01', 'c', 'a')",
      ),
    ).toThrow(/UNIQUE/);
    db.exec("DELETE FROM Duties");
    expect(
      all(
        db,
        "SELECT count(*) AS n FROM Classes2Students WHERE dutyId IS NOT NULL",
      ),
    ).toEqual([{ n: 0 }]);
    db.exec("DELETE FROM Classes WHERE id = 'c'");
    for (const table of [
      "Classes2Students",
      "Grades",
      "Reports",
      "ReportGrades",
    ])
      expect(all(db, `SELECT count(*) AS n FROM ${table}`)).toEqual([{ n: 0 }]);
    db.exec("DELETE FROM Traits");
    expect(all(db, "SELECT count(*) AS n FROM Students2Traits")).toEqual([
      { n: 0 },
    ]);
  });

  it("records changes in the outbox only while sync is on, never device settings", () => {
    const db = seeded();
    expect(all(db, "SELECT count(*) AS n FROM _outbox")).toEqual([{ n: 0 }]);
    db.exec("INSERT INTO _sync_state (key, value) VALUES ('enabled', '1')");
    db.exec("UPDATE Students SET nickname = 'Anni' WHERE id = 'a'");
    db.exec(
      `INSERT INTO Settings (key, value) VALUES ('theme', '"mint"'), ('colorMode', '"dark"')`,
    );
    expect(all(db, "SELECT tbl, pk FROM _outbox ORDER BY seq")).toEqual([
      { tbl: "Students", pk: '["a"]' },
      { tbl: "Settings", pk: '["theme"]' },
    ]);
  });
});

describe("migrations", () => {
  it("reach the current schema", () => {
    expect(userVersion(openTestDb())).toBe(SCHEMA_VERSION);
  });

  it("25 adds the class comment and records its changes", () => {
    const db = openTestDb(BASELINE_VERSION);
    db.exec(
      `INSERT INTO Classes (id, subject, number, year, part, day, hour, double)
        VALUES ('c', 'Mathe', '7', 2026, '1', 1, 2, 0);
      INSERT INTO Students (id, firstName, lastName) VALUES ('a', 'Anna', 'Arm');
      INSERT INTO Classes2Students (classId, studentId) VALUES ('c', 'a');`,
    );
    migrateTo(db, 25);
    db.exec("INSERT INTO _sync_state (key, value) VALUES ('enabled', '1')");
    db.exec(
      "UPDATE Classes2Students SET comment = 'Brille' WHERE studentId = 'a'",
    );
    expect(all(db, "SELECT comment FROM Classes2Students")).toEqual([
      { comment: "Brille" },
    ]);
    expect(all(db, "SELECT tbl, pk FROM _outbox")).toEqual([
      { tbl: "Classes2Students", pk: '["c","a"]' },
    ]);
  });
});

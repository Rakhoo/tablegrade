/**
 * Schema version of the baseline: every device and backup in use already has it, so older
 * databases are not supported and need no migration.
 */
export const BASELINE_VERSION = 24;

/**
 * Primary key columns of every synced table. Frozen with the baseline; a new synced table gets
 * its triggers in a later migration.
 */
const SYNCED_TABLES: Record<string, string[]> = {
  Classes: ["id"],
  Students: ["id"],
  Classes2Students: ["classId", "studentId"],
  Grades: ["id"],
  CancelledDays: ["date"],
  CancelledLessons: ["classId", "date"],
  LessonTypes: ["classId", "date", "type"],
  Traits: ["id"],
  Students2Traits: ["studentId", "traitId"],
  Settings: ["key"],
  SchoolYears: ["year"],
  Reports: ["classId", "date", "kind"],
  ReportGrades: ["classId", "date", "kind", "studentId"],
  Duties: ["id"],
};

/** Device settings left out of sync, see `DEVICE_SETTING_KEYS`; frozen with the baseline. */
const DEVICE_SETTINGS =
  "'holidayCache', 'lastBackup', 'pinHash', 'colorMode', 'compactTable', 'compactTimetable'";

/** Milliseconds since 1970 in SQL, without `unixepoch('subsec')` (SQLite 3.42+). */
const NOW_MS = "CAST((julianday('now') - 2440587.5) * 86400000 AS INTEGER)";

/** Condition under which a change is recorded: sync on, and not written by the sync engine. */
const RECORDING = `(SELECT value FROM _sync_state WHERE key = 'enabled') = '1'
  AND IFNULL((SELECT value FROM _sync_state WHERE key = 'applying'), '') != '1'`;

/**
 * Outbox triggers of one table: every insert, update and delete records the primary key.
 * An update that changes the key records the old key as well, so it is synced as deleted.
 */
function outboxTriggers(table: string, pk: string[]) {
  const key = (row: string) =>
    `json_array(${pk.map((column) => `${row}.${column}`).join(", ")})`;
  const record = (row: string) =>
    `INSERT INTO _outbox (tbl, pk, changedAt) VALUES ('${table}', ${key(row)}, ${NOW_MS});`;
  const device = (row: string) =>
    table == "Settings" ? ` AND ${row}.key NOT IN (${DEVICE_SETTINGS})` : "";
  return [
    `CREATE TRIGGER _outbox_${table}_insert AFTER INSERT ON ${table}
      WHEN ${RECORDING}${device("NEW")}
      BEGIN ${record("NEW")} END`,
    `CREATE TRIGGER _outbox_${table}_update AFTER UPDATE ON ${table}
      WHEN ${RECORDING}${device("NEW")}
      BEGIN
        ${record("NEW")}
        INSERT INTO _outbox (tbl, pk, changedAt)
          SELECT '${table}', ${key("OLD")}, ${NOW_MS} WHERE ${key("OLD")} != ${key("NEW")};
      END`,
    `CREATE TRIGGER _outbox_${table}_delete AFTER DELETE ON ${table}
      WHEN ${RECORDING}${device("OLD")}
      BEGIN ${record("OLD")} END`,
  ];
}

/**
 * Creates the schema of the baseline in an empty database: the app tables, the sync tables and
 * the change capture triggers. Never change it once released; append a migration instead.
 */
export const BASELINE: string[] = [
  `CREATE TABLE Holidays (
    id INTEGER PRIMARY KEY,
    start TEXT NOT NULL,
    end TEXT NOT NULL,
    summer INTEGER,
    publicHoliday INTEGER
  )`,
  "CREATE TABLE CancelledDays (date TEXT PRIMARY KEY)",
  "CREATE TABLE Settings (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  `CREATE TABLE SchoolYears (
    year INTEGER PRIMARY KEY,
    secondHalfStart TEXT NOT NULL
  )`,
  `CREATE TABLE Classes (
    id TEXT PRIMARY KEY NOT NULL,
    subject TEXT NOT NULL,
    number TEXT NOT NULL,
    letter TEXT,
    year INTEGER NOT NULL,
    part TEXT NOT NULL,
    day INTEGER NOT NULL,
    hour INTEGER NOT NULL,
    double INTEGER NOT NULL,
    day2 INTEGER,
    hour2 INTEGER,
    double2 INTEGER NOT NULL DEFAULT 0
  )`,
  `CREATE TABLE Students (
    id TEXT PRIMARY KEY NOT NULL,
    nickname TEXT,
    image TEXT,
    firstName TEXT NOT NULL DEFAULT '',
    lastName TEXT NOT NULL DEFAULT ''
  )`,
  `CREATE TABLE Traits (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    color TEXT NOT NULL DEFAULT '#9ca3af'
  )`,
  `CREATE TABLE Duties (
    id TEXT PRIMARY KEY NOT NULL,
    name TEXT NOT NULL,
    symbol TEXT NOT NULL,
    color TEXT NOT NULL
  )`,
  `CREATE TABLE Classes2Students (
    classId TEXT NOT NULL REFERENCES Classes(id) ON DELETE CASCADE,
    studentId TEXT NOT NULL REFERENCES Students(id) ON DELETE CASCADE,
    x INTEGER,
    y INTEGER,
    hidden INTEGER NOT NULL DEFAULT 0,
    dutyId TEXT REFERENCES Duties(id) ON DELETE SET NULL,
    PRIMARY KEY (classId, studentId)
  )`,
  `CREATE TABLE Grades (
    id TEXT PRIMARY KEY NOT NULL,
    comment TEXT,
    date TEXT NOT NULL,
    classId TEXT NOT NULL REFERENCES Classes(id) ON DELETE CASCADE,
    studentId TEXT NOT NULL REFERENCES Students(id) ON DELETE CASCADE,
    warnings INTEGER NOT NULL DEFAULT 0,
    grade REAL,
    mark REAL,
    absent INTEGER NOT NULL DEFAULT 0,
    projectMark REAL
  )`,
  `CREATE TABLE CancelledLessons (
    classId TEXT NOT NULL REFERENCES Classes(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    PRIMARY KEY (classId, date)
  )`,
  `CREATE TABLE LessonTypes (
    classId TEXT NOT NULL REFERENCES Classes(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    type TEXT NOT NULL,
    PRIMARY KEY (classId, date, type)
  )`,
  `CREATE TABLE Students2Traits (
    studentId TEXT NOT NULL REFERENCES Students(id) ON DELETE CASCADE,
    traitId TEXT NOT NULL REFERENCES Traits(id) ON DELETE CASCADE,
    PRIMARY KEY (studentId, traitId)
  )`,
  `CREATE TABLE Reports (
    classId TEXT NOT NULL REFERENCES Classes(id) ON DELETE CASCADE,
    date TEXT NOT NULL,
    kind TEXT NOT NULL,
    PRIMARY KEY (classId, date, kind)
  )`,
  `CREATE TABLE ReportGrades (
    classId TEXT NOT NULL,
    date TEXT NOT NULL,
    kind TEXT NOT NULL,
    studentId TEXT NOT NULL REFERENCES Students(id) ON DELETE CASCADE,
    grade REAL NOT NULL,
    PRIMARY KEY (classId, date, kind, studentId),
    FOREIGN KEY (classId, date, kind)
    REFERENCES Reports(classId, date, kind) ON DELETE CASCADE
  )`,
  "CREATE TABLE _sync_state (key TEXT PRIMARY KEY, value TEXT)",
  `CREATE TABLE _outbox (
    seq INTEGER PRIMARY KEY AUTOINCREMENT,
    tbl TEXT NOT NULL,
    pk TEXT NOT NULL,
    changedAt INTEGER NOT NULL
  )`,
  `CREATE TABLE _sync_pending (
    id TEXT PRIMARY KEY,
    seq INTEGER NOT NULL,
    schema INTEGER NOT NULL,
    record TEXT NOT NULL
  )`,
  "CREATE TABLE _sync_blobs (id TEXT PRIMARY KEY)",
  "CREATE UNIQUE INDEX GradesUnique ON Grades (classId, studentId, date)",
  ...Object.entries(SYNCED_TABLES).flatMap(([table, pk]) =>
    outboxTriggers(table, pk),
  ),
];

/**
 * Migrations after the baseline, applied in order: entry `i` brings the database to version
 * `BASELINE_VERSION + i + 1`. Never change an existing entry, always append a new one.
 */
export const MIGRATIONS: string[][] = [
  // 25: comment of a student in a class, shown in every lesson of it
  ["ALTER TABLE Classes2Students ADD COLUMN comment TEXT"],
];

/** Schema version of a fully migrated database; sent as `schema` with every sync record. */
export const SCHEMA_VERSION = BASELINE_VERSION + MIGRATIONS.length;

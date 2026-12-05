import { eq } from "drizzle-orm";
import { DEFAULT_SETTINGS, type AppSettings } from "../../lib/settings";
import { toThemeId } from "../../lib/themes";
import { db } from "../client";
import {
  classStudents,
  duties,
  schoolYears,
  settings,
  traits,
  studentTraits,
  type Duty,
  type Trait,
} from "../schema";

/**
 * Returns all settings, unset ones with their default value. The former letter E for absent
 * students ("entschuldigt", also in old backups) becomes the letter A, a former theme the
 * nearest current one.
 */
export async function getSettings(): Promise<AppSettings> {
  const rows = await db.select().from(settings);
  const stored: Partial<AppSettings> = Object.fromEntries(
    rows.map(({ key, value }) => [key, JSON.parse(value)]),
  );
  if ((stored.absentSymbol as string) == "letterE")
    stored.absentSymbol = "letterA";
  if (stored.theme) stored.theme = toThemeId(stored.theme);
  return {
    ...DEFAULT_SETTINGS,
    ...stored,
    // Grades added later (like "1+") get their default symbol
    gradeSymbols: { ...DEFAULT_SETTINGS.gradeSymbols, ...stored.gradeSymbols },
  };
}

/** Saves the given settings. */
export async function saveSettings(changes: Partial<AppSettings>) {
  for (const [key, value] of Object.entries(changes)) {
    const json = JSON.stringify(value);
    await db
      .insert(settings)
      .values({ key, value: json })
      .onConflictDoUpdate({ target: settings.key, set: { value: json } });
  }
}

/** Returns the school years in use, oldest first. */
export const getSchoolYears = () =>
  db.select().from(schoolYears).orderBy(schoolYears.year);

/** Adds a school year or changes the start of its second half. */
export async function saveSchoolYear(year: number, secondHalfStart: string) {
  await db
    .insert(schoolYears)
    .values({ year, secondHalfStart })
    .onConflictDoUpdate({
      target: schoolYears.year,
      set: { secondHalfStart },
    });
}

/** Removes a school year. */
export const deleteSchoolYear = (year: number) =>
  db.delete(schoolYears).where(eq(schoolYears.year, year));

/** Adds a trait or changes its name and color. */
export async function saveTrait({
  id,
  ...values
}: Omit<Trait, "id"> & { id?: string }) {
  if (id) await db.update(traits).set(values).where(eq(traits.id, id));
  else await db.insert(traits).values(values);
}

/** Deletes a trait; students lose it through the cascade. */
export const deleteTrait = (id: string) =>
  db.delete(traits).where(eq(traits.id, id));

/** Counts how many students have a trait. */
export async function countTraitUses(id: string) {
  const rows = await db
    .select()
    .from(studentTraits)
    .where(eq(studentTraits.traitId, id));
  return rows.length;
}

/** Adds a duty or changes its name, symbol and color. */
export async function saveDuty({
  id,
  ...values
}: Omit<Duty, "id"> & { id?: string }) {
  if (id) await db.update(duties).set(values).where(eq(duties.id, id));
  else await db.insert(duties).values(values);
}

/** Deletes a duty; students lose it through the foreign key. */
export const deleteDuty = (id: string) =>
  db.delete(duties).where(eq(duties.id, id));

/** Counts how many students have a duty, over all classes. */
export async function countDutyUses(id: string) {
  const rows = await db
    .select()
    .from(classStudents)
    .where(eq(classStudents.dutyId, id));
  return rows.length;
}

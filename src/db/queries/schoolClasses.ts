import { and, asc, eq, inArray } from "drizzle-orm";
import { lessonDateOf } from "../../lib/lessons";
import { freeSeats, seatsOverlap, type Seat } from "../../lib/seating";
import { client, db } from "../client";
import {
  classStudents,
  grades,
  schoolClasses,
  students,
  studentTraits,
  type SchoolClass,
} from "../schema";
import { getCompletedLessons } from "./grades";
import { getSettings } from "./settings";
import { deleteOrphanStudents, getClassStudents } from "./students";

export type SchoolClassInput = Omit<SchoolClass, "id"> & { id?: string };
/** A roster entry from the edit dialog; entries without `id` are new students. */
export type RosterEntry = {
  id?: string;
  firstName: string;
  lastName: string;
  nickname: string | null;
  image: string | null;
  traitIds: string[];
  /** Hidden from the seating plan and overview, while the grades stay. */
  hidden: boolean;
  /** The student's duty in this class. */
  dutyId: string | null;
  /** Preferred seat for a new member, taken over from the class it was copied from. */
  seat?: { x: number; y: number };
};

/** Returns all classes, ordered by weekday and lesson. */
export const getSchoolClasses = () =>
  db
    .select()
    .from(schoolClasses)
    .orderBy(asc(schoolClasses.day), asc(schoolClasses.hour));

/** Whether any class exists, e.g. once data came from the account or a backup. */
export async function hasSchoolClasses() {
  const rows = await db
    .select({ id: schoolClasses.id })
    .from(schoolClasses)
    .limit(1);
  return rows.length > 0;
}

/** Returns a single class or `undefined`. */
export async function getSchoolClass(id: string) {
  const [cls] = await db
    .select()
    .from(schoolClasses)
    .where(eq(schoolClasses.id, id));
  return cls as SchoolClass | undefined;
}

/** Returns all distinct subject names, for autocompletion. */
export async function getSubjects() {
  const rows = await db
    .selectDistinct({ subject: schoolClasses.subject })
    .from(schoolClasses)
    .orderBy(asc(schoolClasses.subject));
  return rows.map((row) => row.subject);
}

/**
 * Creates or updates a class and synchronizes its roster in one transaction.
 * New members are placed on the first free seats and marked as excused in complete lessons;
 * grades of removed members are deleted.
 * @returns The id of the saved class.
 */
export async function saveSchoolClass(
  data: SchoolClassInput,
  roster: RosterEntry[],
) {
  const { id, ...values } = data;
  const existing = id ? await getClassStudents(id) : [];
  const keptIds = new Set(
    roster.flatMap((entry) => (entry.id ? [entry.id] : [])),
  );
  const removedIds = existing
    .map((s) => s.id)
    .filter((sid) => !keptIds.has(sid));

  // Complete lessons stay complete: new members are marked as excused there
  const completedDates = id
    ? (await getCompletedLessons(id)).map(lessonDateOf)
    : [];

  const hiddenIds = new Set(
    roster.flatMap((entry) => (entry.hidden && entry.id ? [entry.id] : [])),
  );
  const occupied: Seat[] = existing.filter(
    (s) => keptIds.has(s.id) && !s.hidden && !hiddenIds.has(s.id),
  );
  const { seatLayout } = await getSettings();
  const seats = freeSeats(occupied, seatLayout);

  const classId = await client.transaction(async (tx) => {
    let savedId = id;
    if (savedId) {
      await tx.query(
        db
          .update(schoolClasses)
          .set(values)
          .where(eq(schoolClasses.id, savedId)),
      );
    } else {
      const [row] = await tx.query(
        db
          .insert(schoolClasses)
          .values(values)
          .returning({ id: schoolClasses.id }),
      );
      savedId = row.id as string;
    }

    if (removedIds.length > 0) {
      const removed = and(
        eq(classStudents.classId, savedId),
        inArray(classStudents.studentId, removedIds),
      );
      await tx.query(db.delete(classStudents).where(removed));
      await tx.query(
        db
          .delete(grades)
          .where(
            and(
              eq(grades.classId, savedId),
              inArray(grades.studentId, removedIds),
            ),
          ),
      );
    }

    const members = new Map(existing.map((s) => [s.id, s]));
    // A copied seating plan is only used for classes without one. Copied seats come first,
    // so the free seats given to the other new members cannot block them.
    const keepsCopiedSeats = occupied.every((seat) => seat.x == null);
    const ordered = [...roster].sort(
      (a, b) => Number(!!b.seat) - Number(!!a.seat),
    );
    for (const entry of ordered) {
      const {
        id: entryId,
        traitIds,
        hidden,
        dutyId,
        seat: copiedSeat,
        ...fields
      } = entry;
      let studentId = entryId;
      if (studentId) {
        await tx.query(
          db.update(students).set(fields).where(eq(students.id, studentId)),
        );
        await tx.query(
          db
            .delete(studentTraits)
            .where(eq(studentTraits.studentId, studentId)),
        );
      } else {
        const [row] = await tx.query(
          db.insert(students).values(fields).returning({ id: students.id }),
        );
        studentId = row.id as string;
      }
      for (const traitId of traitIds) {
        await tx.query(db.insert(studentTraits).values({ studentId, traitId }));
      }
      const member = members.get(studentId);
      const membership = and(
        eq(classStudents.classId, savedId),
        eq(classStudents.studentId, studentId),
      );
      if (hidden) {
        const seatless = { hidden, dutyId, x: null, y: null };
        await tx.query(
          member
            ? db.update(classStudents).set(seatless).where(membership)
            : db
                .insert(classStudents)
                .values({ classId: savedId, studentId, ...seatless }),
        );
      } else if (!member || member.hidden) {
        // New in the seating plan, also when shown again: a seat and the complete lessons
        const useCopiedSeat =
          keepsCopiedSeats &&
          copiedSeat &&
          !occupied.some((seat) => seatsOverlap(seat, copiedSeat));
        if (useCopiedSeat) occupied.push(copiedSeat);
        const seat = {
          dutyId,
          ...(useCopiedSeat
            ? copiedSeat
            : (seats.next().value ?? { x: null, y: null })),
        };
        await tx.query(
          member
            ? db
                .update(classStudents)
                .set({ hidden: false, ...seat })
                .where(membership)
            : db
                .insert(classStudents)
                .values({ classId: savedId, studentId, ...seat }),
        );
        if (completedDates.length > 0) {
          await tx.query(
            db
              .insert(grades)
              .values(
                completedDates.map((date) => ({
                  classId: savedId,
                  studentId,
                  date,
                  absent: true,
                })),
              )
              .onConflictDoNothing(),
          );
        }
      } else {
        await tx.query(
          db.update(classStudents).set({ dutyId }).where(membership),
        );
      }
    }
    return savedId;
  });

  if (removedIds.length > 0) await deleteOrphanStudents();
  return classId;
}

/** Deletes a class including its memberships and grades. */
export async function deleteSchoolClass(id: string) {
  await db.delete(schoolClasses).where(eq(schoolClasses.id, id));
  await deleteOrphanStudents();
}

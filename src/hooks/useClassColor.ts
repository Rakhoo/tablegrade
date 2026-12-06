import { useMemo } from "react";
import { useRouteLoaderData } from "react-router";
import type { SchoolClass } from "../db";
import { assignClassHues, getClassColor } from "../lib/subjectColors";
import type { RootLoaderData } from "../rootLoader";

/**
 * Returns a function for the color of a class, with the hues spread over all subjects of the
 * device and the shades over the levels in the settings.
 */
export function useClassColor() {
  const { settings, subjects } = useRouteLoaderData("root") as RootLoaderData;
  const hues = useMemo(() => assignClassHues(subjects), [subjects]);
  return (schoolClass: Pick<SchoolClass, "subject" | "number">) =>
    getClassColor(schoolClass, settings.levels, hues);
}

import type { ReactNode } from "react";
import type { LessonType } from "../lib/grades";
import { LESSON_TYPE_LABELS } from "../lib/lessons";
import { textSeed } from "../lib/stampShape";
import { StampEdge } from "./StampEdge";

/** Small angular label with a worn stamp edge, by default on the primary color. */
export function Pill({
  children,
  color = "var(--color-brand-600)",
}: {
  children: ReactNode;
  color?: string;
}) {
  return (
    <span className="relative isolate px-1 py-0.5 text-xs leading-none font-bold tracking-wide text-white uppercase">
      <StampEdge color={color} seed={textSeed(String(children))} />
      {children}
    </span>
  );
}

/**
 * Small label marking a lesson as exam, project or follow-up.
 * `label` replaces the type's name, e.g. with the part of a project (see `getLessonTypeLabel`).
 */
export function LessonTypeBadge({
  type,
  label,
}: {
  type: LessonType;
  label?: string;
}) {
  return <Pill>{label ?? LESSON_TYPE_LABELS[type]}</Pill>;
}

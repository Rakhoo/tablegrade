import type { ReactNode } from "react";
import type { SchoolClass } from "../db";
import { formatClassName } from "../lib/formatters";
import { PageHeader } from "./PageHeader";
import { paths } from "../lib/paths";
import { ReturnButton } from "./ReturnButton";
import { SpeedDialLayout } from "./SpeedDial";

type ClassSubPageLayoutProps = {
  /** The class, `undefined` while a new one is created. */
  cls?: SchoolClass;
  /** The lesson (`?date=`) the class was opened with, for the way back without history. */
  date: string | null;
  page: "edit" | "names";
  /** Asks before leaving the page by its back button or the speed dial, e.g. about unsaved input. */
  onLeave?: (leave: () => void) => void;
  children: ReactNode;
};

/**
 * Frame of the editor and the name cards of a class: the page header with a real way back;
 * the speed dial only holds the help and the settings.
 */
export function ClassSubPageLayout({
  cls,
  date,
  page,
  onLeave,
  children,
}: ClassSubPageLayoutProps) {
  return (
    <SpeedDialLayout entries={[]} guard={onLeave}>
      <PageHeader
        back={
          <ReturnButton
            fallback={cls ? paths.seating(cls.id, date) : paths.timetable(date)}
            onBack={onLeave}
          />
        }
        title={cls ? `${formatClassName(cls)} · ${cls.subject}` : "Neue Klasse"}
        subtitle={
          page == "names"
            ? "Namen lernen"
            : cls
              ? "Klasse bearbeiten"
              : "Angaben und Schülerliste"
        }
      />
      {children}
    </SpeedDialLayout>
  );
}

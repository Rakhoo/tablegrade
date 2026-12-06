import type { SchoolClass, Duty, Trait } from "../../db";
import { AppearanceSettings } from "./AppearanceSettings";
import { BackupSettings } from "./BackupSettings";
import { ControlSettings } from "./ControlSettings";
import { DataSettings } from "./DataSettings";
import { DevSettings } from "./DevSettings";
import { DutySettings } from "./DutySettings";
import { GradeCalculationSettings } from "./GradeCalculationSettings";
import { GradeColorSettings } from "./GradeColorSettings";
import { GradeSymbolSettings } from "./GradeSymbolSettings";
import { LessonSettings } from "./LessonSettings";
import { LessonTimeSettings } from "./LessonTimeSettings";
import { LocationSettings } from "./LocationSettings";
import { OverviewTableSettings } from "./OverviewTableSettings";
import { StampSettings } from "./StampSettings";
import { PointSettings } from "./PointSettings";
import { ReloadSettings } from "./ReloadSettings";
import { SchoolSettings } from "./SchoolSettings";
import { SeatLayoutSettings } from "./SeatLayoutSettings";
import { SyncSettings } from "./SyncSettings";
import { TimetableSettings } from "./TimetableSettings";
import { TraitSettings } from "./TraitSettings";
import type { TabKey } from "./settingsTabs";

type SettingsCardsProps = {
  tab: TabKey;
  /** The existing data the cards need, see `settingsLoader`. */
  schoolClasses: SchoolClass[];
  traits: Trait[];
  duties: Duty[];
  /** Shows the developer options in the data tab. */
  devUnlocked?: boolean;
};

/** The cards of one settings tab; shared by the settings page and the first setup. */
export function SettingsCards({
  tab,
  schoolClasses,
  traits,
  duties,
  devUnlocked = false,
}: SettingsCardsProps) {
  switch (tab) {
    case "school":
      return (
        <>
          <LocationSettings schoolClasses={schoolClasses} />
          <SchoolSettings schoolClasses={schoolClasses} />
          <LessonTimeSettings />
        </>
      );
    case "lessons":
      return (
        <>
          <LessonSettings />
          <ControlSettings />
          <SeatLayoutSettings />
        </>
      );
    case "grading":
      return (
        <>
          <GradeSymbolSettings />
          <PointSettings />
          <GradeCalculationSettings />
        </>
      );
    case "students":
      return (
        <>
          <TraitSettings traits={traits} />
          <DutySettings duties={duties} />
        </>
      );
    case "display":
      return (
        <>
          <AppearanceSettings />
          <GradeColorSettings />
          <StampSettings />
          <TimetableSettings />
          <OverviewTableSettings />
        </>
      );
    case "data":
      return (
        <>
          <BackupSettings />
          <DataSettings />
          <ReloadSettings />
          {devUnlocked && <DevSettings />}
        </>
      );
    case "sync":
      return <SyncSettings />;
  }
}

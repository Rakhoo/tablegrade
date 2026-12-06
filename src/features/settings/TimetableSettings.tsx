import { FormControlLabel, Switch } from "@mui/material";
import { useSettings } from "../../hooks/useSettings";
import { SettingsSection } from "./SettingsSection";
import { useSaveSettings } from "./useSaveSettings";

/** How much of the week the timetable shows and whether it shows the lesson times. */
export function TimetableSettings() {
  const { compactTimetable, showLessonTimes } = useSettings();
  const save = useSaveSettings();

  return (
    <SettingsSection
      help="Wie viel der Woche der Stundenplan zeigt und ob er die Uhrzeiten der Stunden zeigt."
      title="Stundenplan"
      hint="Freistunden zwischen zwei Stunden bleiben sichtbar. Neue Klassen in ausgeblendeten Stunden legst du über „Neue Klasse“ an. Das Ausblenden gilt nur für dieses Gerät."
    >
      <FormControlLabel
        label="Uhrzeiten der Stunden anzeigen"
        control={
          <Switch
            checked={showLessonTimes}
            onChange={(event) =>
              save({ showLessonTimes: event.target.checked })
            }
          />
        }
      />
      <FormControlLabel
        label="Nur Tage und Stunden mit Unterricht anzeigen"
        control={
          <Switch
            checked={compactTimetable}
            onChange={(event) =>
              save({ compactTimetable: event.target.checked })
            }
          />
        }
      />
    </SettingsSection>
  );
}

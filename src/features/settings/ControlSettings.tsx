import { FormControlLabel, Switch } from "@mui/material";
import { useDisplayOption } from "../../hooks/useDisplayOption";
import { SettingsSection } from "./SettingsSection";

/**
 * How grading and the overview are operated on this device: all tools open or one tool button,
 * what a tap on a name in the overview opens first, and whether the help button shows.
 */
export function ControlSettings() {
  const [gradeButton, setGradeButton] = useDisplayOption("gradeButton");
  const [studentCard, setStudentCard] = useDisplayOption("studentCard");
  const [helpButton, setHelpButton] = useDisplayOption("helpButton");

  return (
    <SettingsSection
      help="Bedienung von Sitzplan, Übersicht und Hilfe auf diesem Gerät."
      title="Bedienung"
      hint="Gilt nur für dieses Gerät. Auf dem Smartphone ist das Werkzeug immer ein einzelner Knopf."
    >
      <FormControlLabel
        label="Bewerten mit einem Werkzeug-Knopf (halten, gleiten, loslassen)"
        control={
          <Switch
            checked={gradeButton}
            onChange={(event) => setGradeButton(event.target.checked)}
          />
        }
      />
      <FormControlLabel
        label="Übersicht: Tipp auf einen Namen öffnet zuerst die Karte (sonst nur die Einträge in der Tabelle)"
        control={
          <Switch
            checked={studentCard}
            onChange={(event) => setStudentCard(event.target.checked)}
          />
        }
      />
      <FormControlLabel
        label="Hilfe-Knopf oben rechts zeigen (ausgeblendet bleibt mehr Platz)"
        control={
          <Switch
            checked={helpButton}
            onChange={(event) => setHelpButton(event.target.checked)}
          />
        }
      />
    </SettingsSection>
  );
}

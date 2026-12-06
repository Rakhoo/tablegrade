import { FormControlLabel, Switch } from "@mui/material";
import { useSettings } from "../../hooks/useSettings";
import { SettingsSection } from "./SettingsSection";
import { useSaveSettings } from "./useSaveSettings";

/** Export format of the overview tables. */
export function DataSettings() {
  const { exportColors, exportValues, exportNoPhotos, exportNoTraits } =
    useSettings();
  const save = useSaveSettings();

  return (
    <SettingsSection
      title="Export"
      help="Wie die Übersichtstabellen als PDF exportiert werden."
      hint="Gilt für alle PDF-Exporte der Übersichtstabellen."
    >
      <FormControlLabel
        label="PDF-Export in Farbe"
        control={
          <Switch
            checked={exportColors}
            onChange={(event) => save({ exportColors: event.target.checked })}
          />
        }
      />
      <FormControlLabel
        label="PDF-Export mit Zahlenwerten statt Symbolen"
        control={
          <Switch
            checked={exportValues}
            onChange={(event) => save({ exportValues: event.target.checked })}
          />
        }
      />
      <FormControlLabel
        label="Bilder der Schüler exportieren"
        control={
          <Switch
            // Stored negated, as the option was once "never export pictures"
            checked={!exportNoPhotos}
            onChange={(event) =>
              save({ exportNoPhotos: !event.target.checked })
            }
          />
        }
      />
      <FormControlLabel
        label="Eigenschaften der Schüler exportieren"
        control={
          <Switch
            checked={!exportNoTraits}
            onChange={(event) =>
              save({ exportNoTraits: !event.target.checked })
            }
          />
        }
      />
    </SettingsSection>
  );
}

import { FormControlLabel, Switch } from "@mui/material";
import { useSettings } from "../../hooks/useSettings";
import { SettingsSection } from "./SettingsSection";
import { useSaveSettings } from "./useSaveSettings";

/** How the stamps look: tilted or straight, with a worn or a clean edge. */
export function StampSettings() {
  const { stampTilt, stampEdge } = useSettings();
  const save = useSaveSettings();

  return (
    <SettingsSection
      help="Wie Noten, Eigenschaften und andere Stempel aussehen."
      title="Stempel"
      hint="Geneigt: Noten neigen sich nach ihrem Wert, Eigenschaften nach ihrem Platz. Der Stempelrand ist leicht unruhig wie bei einem echten Stempel. Der PDF-Export zeigt die Stempel immer gerade."
    >
      <FormControlLabel
        label="Stempel geneigt"
        control={
          <Switch
            checked={stampTilt}
            onChange={(event) => save({ stampTilt: event.target.checked })}
          />
        }
      />
      <FormControlLabel
        label="Stempelrand"
        control={
          <Switch
            checked={stampEdge}
            onChange={(event) => save({ stampEdge: event.target.checked })}
          />
        }
      />
    </SettingsSection>
  );
}

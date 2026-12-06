import { Button } from "@mui/material";
import { useState } from "react";
import { useSettings } from "../../hooks/useSettings";
import { formatMark } from "../../lib/grades";
import { getVisibleGrades } from "../../lib/settings";
import { GradeSymbolDialog } from "./GradeSymbolDialog";
import { SettingsSection } from "./SettingsSection";
import {
  AbsentSymbolSelect,
  GradeSymbolSelect,
  NotGradedSymbolSelect,
} from "./SymbolSelects";

/**
 * The symbols of the grades the grading bar offers, of "nb" when offered, and of "excused";
 * all grades and "nb" are switched on and off in a dialog.
 */
export function GradeSymbolSettings() {
  const settings = useSettings();
  const [configuring, setConfiguring] = useState(false);

  return (
    <SettingsSection
      help="Symbol jeder angebotenen mündlichen Note, von „nb“ (nicht bewertet) und von abwesend. „Angebotene Noten wählen“ legt fest, was die Bewertungsleiste anbietet."
      title="Bewertungssymbole"
      hint="Nicht angebotene Noten fehlen in der Bewertungsleiste, bleiben aber bei vorhandenen Einträgen sichtbar."
    >
      <div className="grid grid-cols-2 gap-x-6 gap-y-2 portrait:grid-cols-1">
        {getVisibleGrades(settings).map((value) => (
          <div key={value} className="flex items-center gap-2">
            <span className="w-7 font-semibold">{formatMark(value)}</span>
            <GradeSymbolSelect value={value} />
          </div>
        ))}
      </div>
      <div className="flex flex-wrap gap-3">
        <AbsentSymbolSelect />
        {settings.notGraded && <NotGradedSymbolSelect />}
      </div>
      <Button
        variant="outlined"
        className="self-start"
        onClick={() => setConfiguring(true)}
        data-help="Alle Noten und „nb“: welche die Bewertungsleiste anbietet, mit ihren Symbolen."
      >
        Angebotene Noten wählen
      </Button>
      {configuring && (
        <GradeSymbolDialog onClose={() => setConfiguring(false)} />
      )}
    </SettingsSection>
  );
}

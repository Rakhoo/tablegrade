import {
  Alert,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Switch,
} from "@mui/material";
import { useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { useSettings } from "../../hooks/useSettings";
import { formatMark, GRADE_VALUES } from "../../lib/grades";
import { getVisibleGrades } from "../../lib/settings";
import { GradeSymbolSelect, NotGradedSymbolSelect } from "./SymbolSelects";
import { useSaveSettings } from "./useSaveSettings";

type GradeSymbolDialogProps = {
  onClose: () => void;
};

/**
 * All grades with their symbols and whether the grading bar offers them, and "nb". Switching
 * "nb" on first explains what it is for. Mount it only while open.
 */
export function GradeSymbolDialog({ onClose }: GradeSymbolDialogProps) {
  const settings = useSettings();
  const save = useSaveSettings();
  const { gradeSymbols, notGraded } = settings;
  const visibleCount = getVisibleGrades(settings).length;
  const [confirmNotGraded, setConfirmNotGraded] = useState(false);

  /** Offers a grade in the grading bar or not. */
  const setVisible = (value: number, visible: boolean) =>
    save({
      gradeSymbols: {
        ...gradeSymbols,
        [value]: { ...gradeSymbols[value], visible },
      },
    });

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Noten und nb wählen</DialogTitle>
      <DialogContent className="flex flex-col gap-4">
        <div className="grid grid-cols-2 gap-x-6 gap-y-2 pt-1 portrait:grid-cols-1">
          {GRADE_VALUES.map((value) => {
            const { visible } = gradeSymbols[value];
            return (
              <div key={value} className="flex items-center gap-2">
                <span className="w-7 font-semibold">{formatMark(value)}</span>
                <GradeSymbolSelect value={value} />
                <Switch
                  aria-label={`${formatMark(value)} anbieten`}
                  checked={visible}
                  // At least one grade has to stay available
                  disabled={visible && visibleCount == 1}
                  onChange={(event) => setVisible(value, event.target.checked)}
                />
              </div>
            );
          })}
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-3">
          <FormControlLabel
            label="„nb“ anbieten (nicht bewertet)"
            control={
              <Switch
                checked={notGraded}
                onChange={(event) =>
                  event.target.checked
                    ? setConfirmNotGraded(true)
                    : save({ notGraded: false })
                }
              />
            }
          />
          <p className="text-sm text-muted">
            „nb“ gibt es für mündliche Noten, Klausuren und Projekte. Es hakt
            den Schüler ab und zählt in der Gesamtnote wie abwesend.
          </p>
          {notGraded && <NotGradedSymbolSelect />}
        </div>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Fertig</Button>
      </DialogActions>
      <ConfirmDialog
        open={confirmNotGraded}
        title="„nb“ einschalten?"
        confirmLabel="Einschalten"
        confirmColor="primary"
        onClose={() => setConfirmNotGraded(false)}
        onConfirm={() => {
          setConfirmNotGraded(false);
          save({ notGraded: true });
        }}
      >
        <p>
          „nb“ steht für „nicht bewertet“: Ein Schüler bekommt in einer Stunde,
          einer Klausur oder einem Projekt keine Note, und das mit Absicht. Für
          ihn ist der Eintrag damit erledigt. In der Gesamtnote zählt „nb“ wie
          „abwesend“.
        </p>
        <Alert severity="warning" className="mt-3">
          Fehlt eine Note nur noch, bitte kein „nb“ setzen. Das Feld bleibt dann
          leer, bis die Note feststeht. Sie lässt sich später eintragen oder in
          einer Nachklausur oder Projektverlängerung vergeben.
        </Alert>
      </ConfirmDialog>
    </Dialog>
  );
}

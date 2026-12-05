import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  MenuItem,
  TextField,
} from "@mui/material";
import { useState } from "react";
import { formatSchoolYear } from "../../lib/formatters";
import { getDefaultSecondHalfStart } from "../../lib/schoolYear";

/** A school year with the first day of its second half (`YYYY-MM-DD`). */
export type SchoolYearValue = { year: number; secondHalfStart: string };

type SchoolYearDialogProps = {
  /** The year to edit; without one the dialog adds a year. */
  edited?: SchoolYearValue;
  /** Years that can be added, newest first; only used when adding. */
  freeYears: number[];
  /** Year chosen first when adding: the current school year, or the next one not in use. */
  defaultYear: number;
  onSave: (value: SchoolYearValue) => void;
  onClose: () => void;
};

/** The earliest of `years` (newest first) from `start` on; the newest if all lie before it. */
const getFirstYearFrom = (start: number, years: number[]) =>
  years.filter((year) => year >= start).at(-1) ?? years[0];

/** The second half starts between January and March of the year after the start. */
const isInRange = (year: number, date: string) =>
  date >= `${year + 1}-01-01` && date <= `${year + 1}-03-31`;

/**
 * Adds a school year or changes the start of its second half; both are set before saving, as
 * a later change can move entries out of their lessons. Mount it only while open.
 */
export function SchoolYearDialog({
  edited,
  freeYears,
  defaultYear,
  onSave,
  onClose,
}: SchoolYearDialogProps) {
  const [year, setYear] = useState(
    () => edited?.year ?? getFirstYearFrom(defaultYear, freeYears),
  );
  const [secondHalfStart, setSecondHalfStart] = useState(
    edited?.secondHalfStart ?? getDefaultSecondHalfStart(year),
  );
  // A date the user did not touch moves along with the chosen year
  const [dateTouched, setDateTouched] = useState(!!edited);
  const valid = isInRange(year, secondHalfStart);

  return (
    <Dialog open onClose={onClose} fullWidth maxWidth="xs">
      <DialogTitle>
        {edited
          ? `Schuljahr ${formatSchoolYear(edited.year)}`
          : "Schuljahr hinzufügen"}
      </DialogTitle>
      <DialogContent className="flex flex-col gap-4">
        {!edited && (
          <TextField
            select
            label="Schuljahr"
            value={year}
            margin="dense"
            onChange={(event) => {
              const next = Number(event.target.value);
              setYear(next);
              if (!dateTouched)
                setSecondHalfStart(getDefaultSecondHalfStart(next));
            }}
          >
            {freeYears.map((option) => (
              <MenuItem key={option} value={option}>
                {formatSchoolYear(option)}
              </MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          type="date"
          label="Beginn 2. Halbjahr"
          value={secondHalfStart}
          margin="dense"
          error={!valid}
          helperText={
            valid
              ? undefined
              : "Das 2. Halbjahr beginnt zwischen Januar und März."
          }
          onChange={(event) => {
            setDateTouched(true);
            setSecondHalfStart(event.target.value);
          }}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { min: `${year + 1}-01-01`, max: `${year + 1}-03-31` },
          }}
        />
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Abbrechen</Button>
        <Button
          variant="contained"
          disabled={!valid}
          onClick={() => onSave({ year, secondHalfStart })}
        >
          {edited ? "Speichern" : "Hinzufügen"}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

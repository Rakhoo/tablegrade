import { MenuItem, TextField } from "@mui/material";
import type { ReactNode } from "react";
import {
  AbsentBadge,
  GradeBadge,
  NotGradedBadge,
} from "../../components/GradeBadge";
import { useSettings } from "../../hooks/useSettings";
import {
  ABSENT_SYMBOLS,
  getSymbolsForGrade,
  GRADE_SYMBOLS,
  NOT_GRADED_SYMBOLS,
  type AbsentSymbol,
  type GradeSymbol,
  type NotGradedSymbol,
} from "../../lib/gradeSymbols";
import {
  ABSENT_COLOR,
  formatMark,
  getGradeColor,
  NOT_GRADED_COLOR,
} from "../../lib/grades";
import { useSaveSettings } from "./useSaveSettings";

/** Size of the symbols in the menus. */
const BADGE = 24;

type SymbolItemProps = { badge: ReactNode; label: string };

/** Menu entry with a symbol in front of its name. */
const SymbolItem = ({ badge, label }: SymbolItemProps) => (
  <span className="flex items-center gap-2">
    {badge}
    {label}
  </span>
);

type GradeSymbolSelectProps = {
  /** The grade whose symbol is chosen. */
  value: number;
};

/** Menu for the symbol of one oral grade, offering only symbols that fit it. */
export function GradeSymbolSelect({ value }: GradeSymbolSelectProps) {
  const { gradeSymbols, gradePalette } = useSettings();
  const save = useSaveSettings();
  return (
    <TextField
      select
      size="small"
      fullWidth
      aria-label={`Symbol für ${formatMark(value)}`}
      value={gradeSymbols[value].symbol}
      onChange={(event) =>
        save({
          gradeSymbols: {
            ...gradeSymbols,
            [value]: {
              ...gradeSymbols[value],
              symbol: event.target.value as GradeSymbol,
            },
          },
        })
      }
    >
      {getSymbolsForGrade(value).map((option) => (
        <MenuItem key={option} value={option}>
          <SymbolItem
            badge={
              <GradeBadge
                symbol={option}
                value={value}
                color={getGradeColor(value, gradePalette)}
                size={BADGE}
              />
            }
            label={GRADE_SYMBOLS[option].label}
          />
        </MenuItem>
      ))}
    </TextField>
  );
}

/** Menu for the symbol of "excused". */
export function AbsentSymbolSelect() {
  const { absentSymbol } = useSettings();
  const save = useSaveSettings();
  return (
    <TextField
      select
      size="small"
      label="Symbol für abwesend"
      value={absentSymbol}
      onChange={(event) =>
        save({ absentSymbol: event.target.value as AbsentSymbol })
      }
    >
      {(Object.keys(ABSENT_SYMBOLS) as AbsentSymbol[]).map((option) => (
        <MenuItem key={option} value={option}>
          <SymbolItem
            badge={
              <AbsentBadge symbol={option} color={ABSENT_COLOR} size={BADGE} />
            }
            label={ABSENT_SYMBOLS[option]}
          />
        </MenuItem>
      ))}
    </TextField>
  );
}

/** Menu for the symbol of "nb" set by hand. */
export function NotGradedSymbolSelect() {
  const { notGradedSymbol } = useSettings();
  const save = useSaveSettings();
  return (
    <TextField
      select
      size="small"
      label="Symbol für nb"
      value={notGradedSymbol}
      onChange={(event) =>
        save({ notGradedSymbol: event.target.value as NotGradedSymbol })
      }
    >
      {(Object.keys(NOT_GRADED_SYMBOLS) as NotGradedSymbol[]).map((option) => (
        <MenuItem key={option} value={option}>
          <SymbolItem
            badge={
              <NotGradedBadge
                symbol={option}
                color={NOT_GRADED_COLOR}
                size={BADGE}
              />
            }
            label={NOT_GRADED_SYMBOLS[option]}
          />
        </MenuItem>
      ))}
    </TextField>
  );
}

import { withCurrent } from "../../lib/colors";
import { Button, Chip, IconButton, TextField } from "@mui/material";
import { useState } from "react";
import { useRevalidator } from "react-router";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { CheckIcon, TrashIcon } from "../../components/icons";
import { countTraitUses, deleteTrait, saveTrait, type Trait } from "../../db";
import { SettingsSection } from "./SettingsSection";

/** Longest name, which still fits into lists and chips. */
const MAX_NAME_LENGTH = 12;
/** Most traits that fit as squares into the trait row of a seat. */
const MAX_TRAITS = 12;

/** Colors for the squares: distinct hues, dark enough for their white letters. */
const TRAIT_COLORS = [
  "#4f46e5",
  "#0284c7",
  "#0d9488",
  "#475569",
  "#db2777",
  "#9333ea",
  "#4d7c0f",
  "#b45309",
  "#dc2626",
  "#059669",
  "#ca8a04",
  "#1d4ed8",
  "#c2410c",
  "#92400e",
  "#0891b2",
  "#1e293b",
];

/** Usual traits, offered with one tap; each fits `MAX_NAME_LENGTH`. */
const SUGGESTED_TRAITS = [
  "Brille",
  "Hörgerät",
  "Vorne sitzen",
  "LRS",
  "Dyskalkulie",
  "DaZ",
  "Förderbedarf",
  "Allergie",
];

type TraitSettingsProps = { traits: Trait[] };

/** Student properties: free name and a color no other trait uses; usual ones as suggestions. */
export function TraitSettings({ traits }: TraitSettingsProps) {
  const { revalidate } = useRevalidator();
  const [newName, setNewName] = useState("");
  const [removing, setRemoving] = useState<{
    trait: Trait;
    uses: number;
  } | null>(null);

  const isTaken = (color: string, trait?: Trait) =>
    traits.some((other) => other.color == color && other.id != trait?.id);
  const suggestions = SUGGESTED_TRAITS.filter(
    (name) => !traits.some((trait) => trait.name == name),
  );

  const update = async (trait: Trait, changes: Partial<Trait>) => {
    await saveTrait({ ...trait, ...changes });
    revalidate();
  };

  /** Adds a trait with the first color no other trait has. */
  const add = async (name: string) => {
    const color = TRAIT_COLORS.find((option) => !isTaken(option));
    if (!color) return;
    await saveTrait({ name, color });
    revalidate();
  };

  const remove = async (trait: Trait) => {
    await deleteTrait(trait.id);
    revalidate();
  };

  return (
    <SettingsSection
      help="Eigenschaften, die Schülern zugewiesen werden können, mit ihren Farben."
      title="Schülereigenschaften"
      hint="Erscheinen als farbige Quadrate mit Anfangsbuchstaben im Sitzplan. Jede Farbe gibt es nur einmal."
    >
      {traits.map((trait) => (
        <div key={trait.id} className="flex flex-wrap items-center gap-2">
          <TextField
            size="small"
            key={trait.name}
            defaultValue={trait.name}
            aria-label="Name der Eigenschaft"
            className="w-40"
            slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH } }}
            onBlur={(event) => {
              const name = event.target.value.trim();
              if (name && name != trait.name) update(trait, { name });
            }}
          />
          <div className="flex flex-wrap gap-1">
            {withCurrent(TRAIT_COLORS, trait.color).map((color) => (
              <button
                key={color}
                type="button"
                aria-label={`Farbe ${color}`}
                aria-pressed={color == trait.color}
                disabled={isTaken(color, trait)}
                onClick={() => update(trait, { color })}
                className="flex h-6 w-6 items-center justify-center rounded-sm text-white disabled:opacity-20"
                style={{ background: color }}
              >
                {color == trait.color && (
                  <CheckIcon size={14} strokeWidth={3} />
                )}
              </button>
            ))}
          </div>
          <IconButton
            color="error"
            aria-label={`${trait.name} löschen`}
            className="ml-auto"
            onClick={async () => {
              const uses = await countTraitUses(trait.id);
              if (uses > 0) setRemoving({ trait, uses });
              else remove(trait);
            }}
          >
            <TrashIcon size={18} />
          </IconButton>
        </div>
      ))}

      {traits.length < MAX_TRAITS && (
        <div className="flex items-center gap-2">
          <TextField
            size="small"
            label="Neue Eigenschaft"
            value={newName}
            className="w-52"
            onChange={(event) => setNewName(event.target.value)}
            slotProps={{ htmlInput: { maxLength: MAX_NAME_LENGTH } }}
          />
          <Button
            variant="outlined"
            disabled={!newName.trim()}
            onClick={async () => {
              await add(newName.trim());
              setNewName("");
            }}
          >
            Hinzufügen
          </Button>
        </div>
      )}

      {traits.length < MAX_TRAITS && suggestions.length > 0 && (
        <div
          className="flex flex-wrap items-center gap-1.5"
          data-help="Übliche Eigenschaften; ein Tipp legt sie mit der nächsten freien Farbe an."
        >
          <span className="text-sm text-muted">Vorschläge:</span>
          {suggestions.map((name) => (
            <Chip
              key={name}
              label={name}
              variant="outlined"
              onClick={() => void add(name)}
            />
          ))}
        </div>
      )}

      {removing && (
        <ConfirmDialog
          open
          title={`„${removing.trait.name}“ löschen?`}
          onClose={() => setRemoving(null)}
          onConfirm={() => remove(removing.trait)}
        >
          {removing.uses} Schüler haben diese Eigenschaft und verlieren sie.
        </ConfirmDialog>
      )}
    </SettingsSection>
  );
}

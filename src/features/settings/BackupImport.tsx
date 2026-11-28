import { Button, Snackbar } from "@mui/material";
import { useRef, useState } from "react";
import { ConfirmDialog } from "../../components/ConfirmDialog";
import { UploadIcon } from "../../components/icons";
import { BackupError, importDatabase } from "../../db";
import { describeFile, isSqliteFile } from "../../services/backup";

/**
 * Imports a backup file into this device, e.g. the data of an old account. Offered only while
 * a new, empty account is set up: its first upload then takes the imported data, and no other
 * device holds data that the import could overwrite.
 */
export function BackupImport() {
  const [pendingImport, setPendingImport] = useState<File | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);

  /** Checks the picked file and asks before it replaces the data on this device. */
  const handleFile = async (input: HTMLInputElement) => {
    const picked = input.files?.[0];
    if (!picked) return;
    try {
      // Kept in memory: iOS may discard the picked file once the input is reset
      const file = new File([await picked.arrayBuffer()], picked.name);
      if (await isSqliteFile(file)) setPendingImport(file);
      else {
        setMessage(
          `Die Datei ist keine gültige Notenfeder-Sicherung (${await describeFile(file)}).`,
        );
      }
    } catch (error) {
      console.error(error);
      setMessage("Die Datei konnte nicht gelesen werden.");
    } finally {
      // Allow choosing the same file again
      input.value = "";
    }
  };

  return (
    <div
      className="flex flex-col gap-2 rounded-xl bg-brand-50 p-3"
      data-help="Übernimmt die Daten aus einer Sicherungsdatei, z. B. aus einem alten Konto. Das geht nur beim Einrichten eines neuen Kontos."
    >
      <p className="text-sm">
        Optional: Daten aus einer Sicherung übernehmen, z. B. aus einem alten
        Konto. Danach den Schlüssel erstellen.
      </p>
      <div>
        <Button
          variant="outlined"
          size="small"
          startIcon={<UploadIcon size={16} />}
          onClick={() => fileInput.current?.click()}
        >
          Sicherung einspielen
        </Button>
      </div>
      <input
        ref={fileInput}
        type="file"
        accept=".sqlite3,.sqlite,.db,application/x-sqlite3,application/octet-stream"
        hidden
        onChange={(event) => handleFile(event.target)}
      />
      <ConfirmDialog
        open={!!pendingImport}
        title="Sicherung einspielen?"
        confirmLabel="Daten ersetzen"
        onClose={() => setPendingImport(null)}
        onConfirm={async () => {
          try {
            await importDatabase(pendingImport!);
            window.location.reload();
          } catch (error) {
            console.error(error);
            setMessage(
              error instanceof BackupError
                ? error.message
                : "Der Import ist fehlgeschlagen.",
            );
          }
        }}
      >
        Alle Klassen, Schüler, Noten und Kommentare auf diesem Gerät werden
        durch den Inhalt von „{pendingImport?.name}“ ersetzt. Das neue Konto
        übernimmt sie beim ersten Abgleich.
      </ConfirmDialog>
      <Snackbar
        open={!!message}
        message={message}
        autoHideDuration={15000}
        onClose={() => setMessage(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </div>
  );
}

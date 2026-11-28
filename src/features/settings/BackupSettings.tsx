import { Button, Snackbar } from "@mui/material";
import { useState } from "react";
import { DownloadIcon, RefreshIcon } from "../../components/icons";
import { saveBackup } from "../../services/backup";
import { reloadApp } from "../../services/pwa";
import { SettingsSection } from "./SettingsSection";

/**
 * Export of the on-device database as a file and a manual reload for updates. Importing a
 * backup belongs to the setup of a new account (`BackupImport`), so it cannot overwrite the
 * data of an account that other devices use.
 */
export function BackupSettings() {
  const [message, setMessage] = useState<string | null>(null);

  const handleExport = async () => {
    try {
      if (await saveBackup()) setMessage("Die Sicherung wurde gespeichert.");
    } catch (error) {
      console.error(error);
      const { name, message: reason } = error as Error;
      setMessage(`Die Sicherung ist fehlgeschlagen (${name}: ${reason}).`);
    }
  };

  return (
    <SettingsSection
      title="Sicherung"
      hint="Eine Sicherung spielst du beim Einrichten eines neuen Kontos ein."
      help="Sicherung aller Daten als Datei, z. B. zum Umzug in ein neues Konto, und Neustart für Updates."
    >
      <div className="flex flex-wrap gap-2">
        <Button
          variant="contained"
          startIcon={<DownloadIcon size={18} />}
          onClick={handleExport}
        >
          Sicherung exportieren
        </Button>
      </div>
      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-3">
        <Button
          variant="outlined"
          startIcon={<RefreshIcon size={18} />}
          onClick={reloadApp}
        >
          Neu laden
        </Button>
        <span className="text-sm text-muted">
          App neu starten und Updates übernehmen
        </span>
      </div>

      <Snackbar
        open={!!message}
        message={message}
        autoHideDuration={15000}
        onClose={() => setMessage(null)}
        anchorOrigin={{ vertical: "bottom", horizontal: "center" }}
      />
    </SettingsSection>
  );
}

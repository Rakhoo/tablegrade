import { Alert, Button } from "@mui/material";
import { dismissImportNotice } from "../../sync";

/** Notice in the sync settings after a backup import stopped the sync of this device. */
export function SyncImportNotice() {
  return (
    <Alert
      severity="info"
      data-help="Beim Einspielen einer Sicherung stoppt die App den Abgleich, damit die alten Daten nicht die Daten auf den anderen Geräten überschreiben."
      action={
        <Button
          variant="contained"
          size="small"
          onClick={() => void dismissImportNotice()}
          data-help="Blendet den Hinweis zur eingespielten Sicherung aus."
        >
          Verstanden
        </Button>
      }
    >
      Sicherung eingespielt. Ein leeres Konto übernimmt sie beim Einrichten. Ein
      Konto mit Daten ersetzt sie erst nach Rückfrage.
    </Alert>
  );
}

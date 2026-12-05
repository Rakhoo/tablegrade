import { Alert } from "@mui/material";
import { SetupScreen } from "./SetupScreen";
import { SyncSettings } from "./SyncSettings";

type SyncLockScreenProps = {
  /** The device syncs, but its first sync or data upload is not finished yet. */
  firstSync: boolean;
};

/**
 * Shown instead of the app until the device synced once: an account with approval and a
 * recovery key is required, so the setup is the only thing to do. The first sync finishes
 * here too, so the app never opens with an empty calendar. Signing out or deleting the account
 * leads back here.
 */
export function SyncLockScreen({ firstSync }: SyncLockScreenProps) {
  return (
    <SetupScreen intro="Zum Schutz deiner Daten braucht die App ein Konto. Die Daten bleiben Ende-zu-Ende verschlüsselt.">
      {firstSync && (
        <Alert severity="info">
          Der erste Abgleich läuft. Danach öffnet sich die App.
        </Alert>
      )}
      <SyncSettings />
    </SetupScreen>
  );
}

import { Alert, Button } from "@mui/material";
import type { ReactNode } from "react";
import { LoadingFeather } from "../../components/brand/LoadingFeather";
import { RefreshIcon } from "../../components/icons";
import { SyncImportNotice } from "./SyncImportNotice";
import { useSyncStatus } from "../../hooks/useSyncStatus";
import { getSyncView, type SyncView } from "../../lib/syncView";
import { reloadApp } from "../../services/pwa";
import { SettingsSection } from "./SettingsSection";
import { SyncActive } from "./SyncActive";
import { SyncSetupWizard, type SetupView } from "./SyncSetupWizard";
import { SyncSignIn } from "./SyncSignIn";

/** Short line under the card title for each view. */
const HINTS: Record<SyncView, string> = {
  off: "Wird geladen …",
  setup: "Einrichtung: Schritt für Schritt bis zur Synchronisierung.",
  pending: "Einrichtung: Das Konto wartet auf Freischaltung.",
  createKey: "Einrichtung: Wiederherstellungsschlüssel sichern.",
  missingKey: "Einrichtung: Dieses Gerät braucht den Schlüssel zu den Daten.",
  replace: "Einrichtung: Vor dem ersten Abgleich zustimmen.",
  active: "Aktiv. Die Daten werden verschlüsselt abgeglichen.",
  expired: "Abgemeldet oder Anmeldung abgelaufen.",
  upgrade: "Pausiert. Diese App-Version ist zu alt.",
};

/** Views handled by the setup wizard instead of a view of their own. */
const SETUP_VIEWS: readonly SyncView[] = [
  "setup",
  "pending",
  "createKey",
  "missingKey",
  "replace",
];

/** Whether the view is a step of the setup. */
const isSetupView = (view: SyncView): view is SetupView =>
  SETUP_VIEWS.includes(view);

/**
 * Account and sync settings: the setup wizard until the device syncs, then the active sync with
 * its settings; also an expired sign-in and a needed update. Sync is required, so the app shows
 * this card on its own until the device syncs (`SyncLockScreen`).
 */
export function SyncSettings() {
  const status = useSyncStatus();
  const view = getSyncView(status);

  /** The views that are no setup step. */
  const content: Record<Exclude<SyncView, SetupView>, ReactNode> = {
    // Only while the sync service starts
    off: <LoadingFeather size={32} />,
    active: <SyncActive status={status} />,
    expired: (
      <>
        <Alert severity="warning">
          Die Anmeldung ist abgelaufen. Bitte neu anmelden, um die App weiter zu
          nutzen. Die Daten auf diesem Gerät bleiben erhalten.
        </Alert>
        <SyncSignIn />
      </>
    ),
    upgrade: <SyncUpgrade />,
  };
  return (
    <SettingsSection
      title="Konto und Synchronisierung"
      hint={HINTS[view]}
      help="Konto für den verschlüsselten Abgleich der Daten zwischen eigenen Geräten: einrichten, Gerät hinzufügen, Status."
    >
      {status.importNotice && <SyncImportNotice />}
      {isSetupView(view) ? <SyncSetupWizard view={view} /> : content[view]}
    </SettingsSection>
  );
}

/** Sync pauses until the app is updated; the app keeps working locally meanwhile. */
function SyncUpgrade() {
  return (
    <>
      <Alert severity="warning">
        Für den Abgleich braucht es eine neuere Version der App. Die App
        arbeitet auf diesem Gerät normal weiter.
      </Alert>
      <div>
        <Button
          variant="contained"
          startIcon={<RefreshIcon size={18} />}
          onClick={reloadApp}
          data-help="Lädt die App neu und holt dabei die neueste Version."
        >
          Neu laden
        </Button>
      </div>
    </>
  );
}

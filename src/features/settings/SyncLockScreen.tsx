import { Raven } from "../../components/brand/Raven";
import { LegalLinks } from "../../components/legal/LegalLinks";
import { SyncSettings } from "./SyncSettings";

/**
 * Shown instead of the app until the device syncs: an account with approval and a recovery key
 * is required, so the setup is the only thing to do. Signing out or deleting the account leads
 * back here.
 */
export function SyncLockScreen() {
  return (
    <main className="flex h-full flex-col items-center overflow-auto p-4">
      <div className="flex w-full max-w-2xl flex-col gap-4 py-6">
        <header className="flex items-center gap-3">
          <Raven className="h-12 w-12 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Notenfeder</h1>
            <p className="text-sm text-muted">
              Zum Schutz deiner Daten braucht die App ein Konto. Die Daten
              bleiben Ende-zu-Ende verschlüsselt.
            </p>
          </div>
        </header>
        <SyncSettings />
        <LegalLinks />
      </div>
    </main>
  );
}

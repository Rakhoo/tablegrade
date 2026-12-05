import type { ReactNode } from "react";
import { Raven } from "../../components/brand/Raven";
import { LegalLinks } from "../../components/legal/LegalLinks";

type SetupScreenProps = {
  /** Line below the app name: why the app is not open yet. */
  intro: string;
  children: ReactNode;
};

/** Page shown instead of the app while the first setup is not finished. */
export function SetupScreen({ intro, children }: SetupScreenProps) {
  return (
    <main className="flex h-full flex-col items-center overflow-auto p-4">
      <div className="flex w-full max-w-2xl flex-col gap-4 py-6">
        <header className="flex items-center gap-3">
          <Raven className="h-12 w-12 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Notenfeder</h1>
            <p className="text-sm text-muted">{intro}</p>
          </div>
        </header>
        {children}
        <LegalLinks />
      </div>
    </main>
  );
}

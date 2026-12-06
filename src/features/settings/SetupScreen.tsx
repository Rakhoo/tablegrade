import type { ReactNode, Ref } from "react";
import { AppMark } from "../../components/brand/AppMark";
import { LegalLinks } from "../../components/legal/LegalLinks";

type SetupScreenProps = {
  /** Line below the app name: why the app is not open yet. */
  intro: string;
  children: ReactNode;
  /** Kept visible at the bottom while the page scrolls, e.g. the button to go on. */
  footer?: ReactNode;
  /** The scrolling page, e.g. to show a new step from its top. */
  ref?: Ref<HTMLElement>;
};

/** Page shown instead of the app while the first setup is not finished. */
export function SetupScreen({
  intro,
  children,
  footer,
  ref,
}: SetupScreenProps) {
  return (
    <main
      ref={ref}
      className="flex h-full flex-col items-center overflow-auto p-4"
    >
      <div className="flex w-full max-w-2xl flex-col gap-4 py-6">
        <header className="flex items-center gap-3">
          <AppMark className="h-12 w-12 shrink-0" />
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Notenfeder</h1>
            <p className="text-sm text-muted">{intro}</p>
          </div>
        </header>
        {children}
        <LegalLinks />
      </div>
      {footer && (
        <div className="sticky bottom-0 z-20 flex w-full max-w-2xl flex-wrap justify-end gap-2 bg-canvas/90 py-3 backdrop-blur">
          {footer}
        </div>
      )}
    </main>
  );
}
